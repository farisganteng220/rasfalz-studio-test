import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Minus, X, ChevronDown, Maximize2, Minimize2, ArrowLeft } from 'lucide-react';
import { WindowInstance } from '../types';
import { useWindowStore } from '../store/useWindowStore';
import { APPS } from '../data/apps';
import { AppIcon } from './Icon';
import { WindowContext } from './shell/WindowContext';
import { useTranslation } from '../i18n';

interface WindowFrameProps {
  windowInstance: WindowInstance;
  children: React.ReactNode;
}

type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export const WindowFrame: React.FC<WindowFrameProps> = ({ windowInstance, children }) => {
  const { t } = useTranslation();
  const {
    activeWindowId,
    focusWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    snapWindow,
    updatePosition,
    updateSize,
  } = useWindowStore();

  const app = APPS.find((a) => a.id === windowInstance.appId);
  const isFocused = activeWindowId === windowInstance.id;
  const displayTitle = app ? t(`apps.${app.id}.name`) : windowInstance.title;

  // Responsive screen detection that updates on resize
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const handleScreenResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener('resize', handleScreenResize);
    return () => window.removeEventListener('resize', handleScreenResize);
  }, []);

  const isMobile = windowWidth < 768;
  const navigate = useNavigate();
  const location = useLocation();

  const handleClose = useCallback(() => {
    closeWindow(windowInstance.id);
    const currentPath = location.pathname.replace(/^\/+|\/+$/g, '');
    if (currentPath === windowInstance.appId || (currentPath === 'about' && windowInstance.appId === 'profile')) {
      navigate('/', { replace: true });
    }
  }, [closeWindow, windowInstance.id, windowInstance.appId, location.pathname, navigate]);

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [snapPreview, setSnapPreview] = useState<'full' | 'left' | 'right' | null>(null);

  // Keyboard accessibility: Escape closes window if active
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFocused) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocused, handleClose]);

  // Window Drag Handler (Header) with Mouse & Touch support
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (windowInstance.isMaximized || isMobile) return;

    // Do not initiate drag if user interacted with a button or control
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('[data-no-drag]')) return;

    focusWindow(windowInstance.id);
    setIsDragging(true);

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const startX = windowInstance.position.x;
    const startY = windowInstance.position.y;
    const currentW = windowInstance.size.width;

    let detectedSnap: 'full' | 'left' | 'right' | null = null;

    const handleMove = (currX: number, currY: number) => {
      const dx = currX - clientX;
      const dy = currY - clientY;

      // Window Snap & Edge Boundary Detection
      // Top edge <= 42px -> Maximize / Full screen preview
      // Left edge <= 24px -> Left 50% split preview
      // Right edge >= innerWidth - 24px -> Right 50% split preview
      if (currY <= 44) {
        detectedSnap = 'full';
      } else if (currX <= 28) {
        detectedSnap = 'left';
      } else if (currX >= window.innerWidth - 28) {
        detectedSnap = 'right';
      } else {
        detectedSnap = null;
      }
      setSnapPreview(detectedSnap);

      // Keep at least 120px of the header reachable within the viewport
      const minX = -(currentW - 120);
      const maxX = window.innerWidth - 120;
      const minY = 32; // Below top status bar
      const maxY = window.innerHeight - 48;

      const clampedX = Math.max(minX, Math.min(maxX, startX + dx));
      const clampedY = Math.max(minY, Math.min(maxY, startY + dy));

      updatePosition(windowInstance.id, {
        x: Math.round(clampedX),
        y: Math.round(clampedY),
      });
    };

    const onMouseMove = (ev: MouseEvent) => {
      handleMove(ev.clientX, ev.clientY);
    };

    const onTouchMove = (ev: TouchEvent) => {
      if (ev.touches.length > 0) {
        handleMove(ev.touches[0].clientX, ev.touches[0].clientY);
      }
    };

    const onEnd = () => {
      setIsDragging(false);
      setSnapPreview(null);

      // If user released while docked/snapped to edge, trigger snap
      if (detectedSnap) {
        snapWindow(windowInstance.id, detectedSnap);
      }

      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
      document.body.style.userSelect = '';
    };

    document.body.style.userSelect = 'none';
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
  };

  // 8-Direction Interactive Resize Handler with Mouse & Touch support
  const handleResizeStart = (
    direction: ResizeDirection,
    e: React.MouseEvent | React.TouchEvent
  ) => {
    if (windowInstance.isMaximized || isMobile) return;
    e.stopPropagation();
    focusWindow(windowInstance.id);
    setIsResizing(true);

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const startX = windowInstance.position.x;
    const startY = windowInstance.position.y;
    const startWidth = windowInstance.size.width;
    const startHeight = windowInstance.size.height;

    const minWidth = Math.min(680, window.innerWidth - 32);
    const minHeight = Math.min(480, window.innerHeight - 80);
    const maxWidth = window.innerWidth;
    const maxHeight = window.innerHeight - 32;

    const handleMove = (currX: number, currY: number) => {
      const dx = currX - clientX;
      const dy = currY - clientY;

      let newWidth = startWidth;
      let newHeight = startHeight;
      let newX = startX;
      let newY = startY;

      // Horizontal Resize
      if (direction.includes('e')) {
        // Dragging east: right border moves
        newWidth = Math.min(maxWidth - startX, Math.max(minWidth, startWidth + dx));
      } else if (direction.includes('w')) {
        // Dragging west: left border moves, right border remains anchored
        const proposedW = startWidth - dx;
        const clampedW = Math.min(startX + startWidth, Math.max(minWidth, proposedW));
        newWidth = clampedW;
        newX = startX + (startWidth - clampedW);
        if (newX < 0) {
          newWidth += newX;
          newX = 0;
        }
      }

      // Vertical Resize
      if (direction.includes('s')) {
        // Dragging south: bottom border moves
        newHeight = Math.min(maxHeight - (startY - 32), Math.max(minHeight, startHeight + dy));
      } else if (direction.includes('n')) {
        // Dragging north: top border moves, bottom border remains anchored
        const proposedH = startHeight - dy;
        const clampedH = Math.min(startY + startHeight - 32, Math.max(minHeight, proposedH));
        newHeight = clampedH;
        newY = startY + (startHeight - clampedH);
        if (newY < 32) {
          newHeight += (newY - 32);
          newY = 32;
        }
      }

      updateSize(windowInstance.id, {
        width: Math.round(newWidth),
        height: Math.round(newHeight),
      });

      if (newX !== startX || newY !== startY) {
        updatePosition(windowInstance.id, {
          x: Math.round(newX),
          y: Math.round(newY),
        });
      }
    };

    const onMouseMove = (ev: MouseEvent) => {
      handleMove(ev.clientX, ev.clientY);
    };

    const onTouchMove = (ev: TouchEvent) => {
      if (ev.touches.length > 0) {
        handleMove(ev.touches[0].clientX, ev.touches[0].clientY);
      }
    };

    const onEnd = () => {
      setIsResizing(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
      document.body.style.userSelect = '';
    };

    document.body.style.userSelect = 'none';
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
  };

  // Double click title bar toggles maximize/restore
  const handleHeaderDoubleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.closest('button') && !isMobile) {
      toggleMaximizeWindow(windowInstance.id);
    }
  };

  if (windowInstance.isMinimized) {
    return null;
  }

  // Positioning & Precision Styling (Spacious Window & Full Maximize to Workarea)
  const style: React.CSSProperties = isMobile
    ? {
        position: 'fixed',
        top: 32,
        left: 0,
        right: 0,
        bottom: 56,
        width: '100vw',
        height: 'calc(100dvh - 88px)',
        zIndex: windowInstance.zIndex,
      }
    : windowInstance.isMaximized
    ? {
        position: 'fixed',
        top: 34,
        left: 0,
        right: 0,
        bottom: 64,
        width: '100vw',
        height: 'calc(100vh - 98px)',
        zIndex: windowInstance.zIndex,
      }
    : {
        position: 'fixed',
        left: `${windowInstance.position.x}px`,
        top: `${Math.max(34, windowInstance.position.y)}px`,
        width: `${windowInstance.size.width}px`,
        height: `${windowInstance.size.height}px`,
        maxWidth: '100vw',
        maxHeight: 'calc(100vh - 98px)',
        zIndex: windowInstance.zIndex,
      };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
      style={style}
      onClick={() => focusWindow(windowInstance.id)}
      className={`flex flex-col bg-white dark:bg-[#1C1D21] text-neutral-900 dark:text-white overflow-hidden transition-all select-text relative ${
        isMobile || windowInstance.isMaximized
          ? 'rounded-none shadow-none ring-0 border-0'
          : 'rounded-[15px] border border-black/10 dark:border-white/15 ' +
            (isFocused
              ? 'shadow-2xl ring-1 ring-black/10 dark:ring-white/20'
              : 'shadow-xl ring-1 ring-black/5 dark:ring-white/10 opacity-95')
      }`}
      role="dialog"
      aria-labelledby={`window-title-${windowInstance.id}`}
      aria-modal="false"
    >
      {/* 8-Direction Resize Perimeter Handles (Desktop & Tablet Floating Window) */}
      {!isMobile && !windowInstance.isMaximized && (
        <>
          {/* North (Top) Handle */}
          <div
            onMouseDown={(e) => handleResizeStart('n', e)}
            onTouchStart={(e) => handleResizeStart('n', e)}
            className="absolute top-0 left-3 right-3 h-2 cursor-ns-resize z-30 select-none group"
            title="Ubah ukuran tinggi (atas)"
          >
            <div className="w-full h-[2px] mx-auto opacity-0 group-hover:opacity-100 bg-accent/60 transition-opacity" />
          </div>

          {/* South (Bottom) Handle */}
          <div
            onMouseDown={(e) => handleResizeStart('s', e)}
            onTouchStart={(e) => handleResizeStart('s', e)}
            className="absolute bottom-0 left-3 right-3 h-2 cursor-ns-resize z-30 select-none group"
            title="Ubah ukuran tinggi (bawah)"
          >
            <div className="w-full h-[2px] mx-auto opacity-0 group-hover:opacity-100 bg-accent/60 transition-opacity" />
          </div>

          {/* West (Left) Handle */}
          <div
            onMouseDown={(e) => handleResizeStart('w', e)}
            onTouchStart={(e) => handleResizeStart('w', e)}
            className="absolute top-3 bottom-3 left-0 w-2 cursor-ew-resize z-30 select-none group"
            title="Ubah ukuran lebar (kiri)"
          >
            <div className="h-full w-[2px] opacity-0 group-hover:opacity-100 bg-accent/60 transition-opacity" />
          </div>

          {/* East (Right) Handle */}
          <div
            onMouseDown={(e) => handleResizeStart('e', e)}
            onTouchStart={(e) => handleResizeStart('e', e)}
            className="absolute top-3 bottom-3 right-0 w-2 cursor-ew-resize z-30 select-none group"
            title="Ubah ukuran lebar (kanan)"
          >
            <div className="h-full w-[2px] opacity-0 group-hover:opacity-100 bg-accent/60 transition-opacity" />
          </div>

          {/* North-West (Top-Left) Handle */}
          <div
            onMouseDown={(e) => handleResizeStart('nw', e)}
            onTouchStart={(e) => handleResizeStart('nw', e)}
            className="absolute top-0 left-0 w-4 h-4 cursor-nwse-resize z-40 select-none"
            title="Ubah ukuran sudut kiri atas"
          />

          {/* North-East (Top-Right) Handle */}
          <div
            onMouseDown={(e) => handleResizeStart('ne', e)}
            onTouchStart={(e) => handleResizeStart('ne', e)}
            className="absolute top-0 right-0 w-4 h-4 cursor-nesw-resize z-40 select-none"
            title="Ubah ukuran sudut kanan atas"
          />

          {/* South-West (Bottom-Left) Handle */}
          <div
            onMouseDown={(e) => handleResizeStart('sw', e)}
            onTouchStart={(e) => handleResizeStart('sw', e)}
            className="absolute bottom-0 left-0 w-4 h-4 cursor-nesw-resize z-40 select-none"
            title="Ubah ukuran sudut kiri bawah"
          />

          {/* South-East (Bottom-Right) Handle with Tactile Visual Grip Icon */}
          <div
            onMouseDown={(e) => handleResizeStart('se', e)}
            onTouchStart={(e) => handleResizeStart('se', e)}
            className="absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize z-40 select-none flex items-end justify-end p-1 text-white/35 hover:text-accent transition-colors group"
            title="Tarik untuk memperbesar atau memperkecil window"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              className="pointer-events-none group-hover:scale-110 transition-transform"
            >
              <circle cx="8.5" cy="8.5" r="1.1" fill="currentColor" />
              <circle cx="8.5" cy="4.5" r="1.1" fill="currentColor" />
              <circle cx="4.5" cy="8.5" r="1.1" fill="currentColor" />
              <circle cx="8.5" cy="0.5" r="1.1" fill="currentColor" />
              <circle cx="4.5" cy="4.5" r="1.1" fill="currentColor" />
              <circle cx="0.5" cy="8.5" r="1.1" fill="currentColor" />
            </svg>
          </div>
        </>
      )}

      {/* Title Bar / Header (Rendered on mobile fallback) */}
      {isMobile && (
        <header
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
          onDoubleClick={handleHeaderDoubleClick}
          className={`h-11 sm:h-12 px-3 sm:px-4 flex items-center justify-between border-b select-none transition-colors shrink-0 ${
            isFocused
              ? 'bg-neutral-100 dark:bg-[#25262B] border-black/10 dark:border-white/15 text-neutral-900 dark:text-white'
              : 'bg-neutral-50 dark:bg-[#1E1F23] border-black/5 dark:border-white/5 text-neutral-600 dark:text-neutral-400'
          }`}
        >
          {/* Left: App Icon + Title */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => closeWindow(windowInstance.id)}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 active:bg-black/10 dark:active:bg-white/20 text-neutral-700 dark:text-neutral-200 transition-colors mr-0.5"
              aria-label={t('common.home')}
            >
              <ArrowLeft size={18} />
            </button>

            {app && (
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center shadow-sm shrink-0"
                style={{ backgroundColor: `${app.accentColor || '#C9B8FF'}22` }}
              >
                <AppIcon
                  name={app.iconName}
                  size={14}
                  style={{ color: app.accentColor || '#C9B8FF' }}
                />
              </div>
            )}

            <h1
              id={`window-title-${windowInstance.id}`}
              className="text-xs sm:text-sm font-semibold tracking-wide truncate max-w-[170px] sm:max-w-[320px] text-neutral-900 dark:text-white"
            >
              {displayTitle}
            </h1>
          </div>

          {/* Right: Close Window */}
          <div className="flex items-center gap-1 shrink-0" data-no-drag="true">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleClose();
              }}
              className="w-8 h-8 rounded-full hover:bg-rose-500/15 active:bg-rose-500/25 hover:text-rose-500 flex items-center justify-center text-neutral-500 dark:text-neutral-400 transition-colors ml-0.5"
              title={t('window.close')}
              aria-label={t('window.close')}
            >
              <X size={16} />
            </button>
          </div>
        </header>
      )}

      {/* Window Body Container */}
      <main className="os-window-body flex-1 min-h-0 min-w-0 overflow-hidden bg-neutral-50 dark:bg-[#18191C]/95 text-neutral-900 dark:text-neutral-100 flex flex-col relative select-text transition-colors">
        <WindowContext.Provider
          value={{
            windowInstance,
            isFocused,
            onDragStart: handleDragStart,
            onHeaderDoubleClick: handleHeaderDoubleClick,
            close: handleClose,
            minimize: () => minimizeWindow(windowInstance.id),
            toggleMaximize: () => toggleMaximizeWindow(windowInstance.id),
            snap: (side) => snapWindow(windowInstance.id, side),
          }}
        >
          {children}
        </WindowContext.Provider>
      </main>

      {/* Snap Preview Ghost Overlay when dragged near edges */}
      {snapPreview && !isMobile && (
        <div
          className={`fixed pointer-events-none z-50 border-2 border-[#E8212B] bg-[#E8212B]/10 backdrop-blur-[2px] transition-all duration-200 animate-pulse ${
            snapPreview === 'full'
              ? 'top-[34px] left-0 right-0 bottom-16 rounded-none'
              : snapPreview === 'left'
              ? 'top-[34px] left-0 bottom-16 w-1/2 rounded-none'
              : 'top-[34px] right-0 bottom-16 w-1/2 rounded-none'
          }`}
        />
      )}
    </motion.div>
  );
};
