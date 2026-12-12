import React, { useRef, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  GLOBAL_FAVORITES,
  APP_CONTEXTUAL_SECTIONS,
  SidebarItemDef,
} from '../../data/sidebar';
import { useSidebarStore } from '../../store/useSidebarStore';
import { useWindowStore } from '../../store/useWindowStore';
import { SidebarSection } from './SidebarSection';
import { SidebarItem } from './SidebarItem';
import { useWindowContext } from './WindowContext';

interface SidebarProps {
  appId: string;
  onNavigate?: (target: string) => void;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  appId,
  onNavigate,
  className = '',
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const sidebarNavRef = useRef<HTMLElement>(null);
  const isResizingRef = useRef(false);

  const {
    sidebarWidths,
    isCollapsed,
    isOverlayOpen,
    collapsedSections,
    activeContextualItem,
    setWidth,
    resetWidth,
    setOverlayOpen,
    toggleSection,
    isSectionCollapsed,
    setActiveContextual,
    setActiveLocationModal,
    pushHistory,
    addRecentVisit,
  } = useSidebarStore();

  const { windows, openWindow, minimizeAll, updateWindowApp } = useWindowStore();
  const windowContext = useWindowContext();

  // Width calculation
  const currentAppWidth = sidebarWidths[appId] || 240;
  const effectiveWidth = isCollapsed ? 64 : currentAppWidth;

  // Track active contextual item or sync from URL hash
  const contextualConfig = APP_CONTEXTUAL_SECTIONS[appId] || {
    title: appId.charAt(0).toUpperCase() + appId.slice(1),
    items: [],
  };

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && contextualConfig.items.length > 0) {
      const matched = contextualConfig.items.find(
        (it) => it.hash === hash || it.id === hash
      );
      if (matched) {
        setActiveContextual(appId, matched.id);
        return;
      }
    }
    if (contextualConfig.items.length > 0 && !activeContextualItem[appId]) {
      setActiveContextual(appId, contextualConfig.items[0].id);
    }
  }, [location.hash, appId]);

  // Handle Resize Dragging
  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    isResizingRef.current = true;

    const startX = e.clientX;
    const startWidth = currentAppWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isResizingRef.current) return;
      const deltaX = moveEvent.clientX - startX;
      const newWidth = Math.min(320, Math.max(180, startWidth + deltaX));
      setWidth(appId, newWidth);
    };

    const handleMouseUp = () => {
      isResizingRef.current = false;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleResizeDoubleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    resetWidth(appId);
  };

  // Navigation handlers
  const handleItemClick = (item: SidebarItemDef) => {
    // If it's a contextual item
    if (item.type === 'contextual' || item.hash) {
      setActiveContextual(appId, item.id);
      if (item.hash) {
        navigate(`${location.pathname}#${item.hash}`, { replace: true });
        pushHistory(appId, `#${item.hash}`);
      }
      if (onNavigate) onNavigate(item.hash || item.id);
      if (isOverlayOpen) setOverlayOpen(false);
      return;
    }

    // If it's an action item
    if (item.type === 'action') {
      if (item.id === 'recents') {
        setActiveLocationModal('recents');
      } else if (item.id === 'shared') {
        setActiveLocationModal('shared');
      } else if (item.id === 'cloud-drive') {
        setActiveLocationModal('cloud-drive');
      } else if (item.id === 'contact-airdrop') {
        setActiveLocationModal('contact-airdrop');
      } else if (item.id === 'home') {
        minimizeAll();
        navigate('/');
      } else if (item.id === 'portfolio-hd') {
        openWindow('portfolio');
        navigate('/portfolio#archive');
      }
      if (isOverlayOpen) setOverlayOpen(false);
      return;
    }

    // If it's an app item
    if (item.route) {
      const targetAppId = item.id;
      addRecentVisit(targetAppId, item.label);
      pushHistory(appId, item.route);
      navigate(item.route);

      const existingWindow = windows.find((w) => w.appId === targetAppId);
      if (existingWindow && existingWindow.id !== windowContext?.windowInstance?.id) {
        openWindow(targetAppId);
      } else if (windowContext?.windowInstance) {
        updateWindowApp(windowContext.windowInstance.id, targetAppId);
      } else {
        openWindow(targetAppId);
      }

      if (onNavigate) onNavigate(item.route);
      if (isOverlayOpen) setOverlayOpen(false);
    }
  };

  // Keyboard Navigation: Arrow up/down, Enter, Home/End
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!sidebarNavRef.current) return;
      const focusable = Array.from(
        sidebarNavRef.current.querySelectorAll<HTMLButtonElement>(
          'button:not([disabled])'
        )
      );
      const currentIndex = focusable.indexOf(document.activeElement as HTMLButtonElement);

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIndex = currentIndex < focusable.length - 1 ? currentIndex + 1 : 0;
        focusable[nextIndex]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : focusable.length - 1;
        focusable[prevIndex]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        focusable[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        focusable[focusable.length - 1]?.focus();
      } else if (e.key === 'Escape' && isOverlayOpen) {
        e.preventDefault();
        setOverlayOpen(false);
      }
    },
    [isOverlayOpen, setOverlayOpen]
  );

  return (
    <>
      {/* Tablet Scrim backdrop when overlay drawer is open */}
      {isOverlayOpen && (
        <div
          onClick={() => setOverlayOpen(false)}
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-30 md:block lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Shell Panel (Inset 8px, 16px radius, Frosted Glass) */}
      <nav
        ref={sidebarNavRef}
        role="navigation"
        aria-label="App sidebar"
        onKeyDown={handleKeyDown}
        style={{
          width: effectiveWidth,
        }}
        className={`relative my-2 ml-2 mb-2 rounded-[15px] shrink-0 flex flex-col select-none z-30 overflow-hidden ${
          isOverlayOpen
            ? 'fixed left-2 top-12 bottom-2 shadow-2xl z-40'
            : 'relative'
        } ${className}`}
      >
        {/* Glassmorphism Frosted Background */}
        <div className="absolute inset-0 bg-[rgba(246,246,248,0.78)] dark:bg-[rgba(38,38,42,0.80)] backdrop-blur-[30px] saturate-[1.6] border border-white/60 dark:border-white/[0.08] rounded-[15px] shadow-[0_1px_3px_rgba(0,0,0,0.08)] pointer-events-none" />

        {/* Scrollable Items Container */}
        <div className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-2 scrollbar-none">
          {/* 1. Contextual Section (Current App sections) */}
          {contextualConfig.items.length > 0 && (
            <SidebarSection
              id={`contextual-${appId}`}
              title={contextualConfig.title}
              isCollapsedSection={isSectionCollapsed(`contextual-${appId}`)}
              onToggle={() => toggleSection(`contextual-${appId}`)}
              isRailCollapsed={isCollapsed}
            >
              {contextualConfig.items.map((item) => {
                const isActive = activeContextualItem[appId] === item.id;
                return (
                  <SidebarItem
                    key={item.id}
                    id={item.id}
                    label={item.label}
                    iconName={item.iconName}
                    isActive={isActive}
                    isCollapsed={isCollapsed}
                    badge={item.badge}
                    onClick={() => handleItemClick({ ...item, type: 'contextual' })}
                  />
                );
              })}
            </SidebarSection>
          )}

          {/* 2. Favorites Section */}
          <SidebarSection
            id="favorites"
            title="Favorites"
            isCollapsedSection={isSectionCollapsed('favorites')}
            onToggle={() => toggleSection('favorites')}
            isRailCollapsed={isCollapsed}
          >
            {GLOBAL_FAVORITES.map((item) => {
              const isActive = item.id === appId;
              return (
                <SidebarItem
                  key={item.id}
                  id={item.id}
                  label={item.label}
                  iconName={item.iconName}
                  isActive={isActive}
                  isCollapsed={isCollapsed}
                  onClick={() => handleItemClick(item)}
                />
              );
            })}
          </SidebarSection>
        </div>

        {/* Resizer Handle on Right Edge (hidden when collapsed to rail) */}
        {!isCollapsed && (
          <div
            onMouseDown={handleResizeStart}
            onDoubleClick={handleResizeDoubleClick}
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize sidebar width"
            className="absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-blue-500/30 active:bg-blue-500/50 transition-colors z-20 group"
            title="Drag to resize (180px - 320px), double-click to reset"
          >
            <div className="absolute top-1/2 -translate-y-1/2 right-0.5 w-0.5 h-6 rounded-full bg-neutral-400/40 group-hover:bg-blue-500 transition-colors" />
          </div>
        )}
      </nav>
    </>
  );
};
