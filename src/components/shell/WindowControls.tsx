import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useWindowContext } from './WindowContext';
import { useWindowStore } from '../../store/useWindowStore';
import { useTranslation } from '../../i18n';

interface WindowControlsProps {
  appId?: string;
  className?: string;
}

export const WindowControls: React.FC<WindowControlsProps> = ({ appId, className = '' }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const windowCtx = useWindowContext();
  const { windows, closeWindow, minimizeWindow, toggleMaximizeWindow } = useWindowStore();

  // Resolve target window instance: from context or matched appId
  const targetWindow = windowCtx?.windowInstance || (appId ? windows.find((w) => w.appId === appId) : undefined);

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (windowCtx?.close) {
      windowCtx.close();
    } else if (targetWindow) {
      closeWindow(targetWindow.id);
      const currentPath = location.pathname.replace(/^\/+|\/+$/g, '');
      if (currentPath === targetWindow.appId || (currentPath === 'about' && targetWindow.appId === 'profile')) {
        navigate('/', { replace: true });
      }
    }
  };

  const handleMinimize = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (windowCtx?.minimize) {
      windowCtx.minimize();
    } else if (targetWindow) {
      minimizeWindow(targetWindow.id);
    }
  };

  const handleMaximize = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (windowCtx?.toggleMaximize) {
      windowCtx.toggleMaximize();
    } else if (targetWindow) {
      toggleMaximizeWindow(targetWindow.id);
    }
  };

  return (
    <div
      className={`group flex items-center gap-2 select-none shrink-0 ${className}`}
      data-no-drag="true"
      role="group"
      aria-label={t('window.drag')}
    >
      {/* 1. Red Dot (Close Window) */}
      <button
        onClick={handleClose}
        className="w-3 h-3 rounded-full bg-[#FF5F57] border border-[#E0443E]/70 flex items-center justify-center transition-transform active:scale-90 hover:brightness-105 cursor-pointer relative focus:outline-none"
        title={t('window.close')}
        aria-label={t('window.close')}
      >
        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[9px] font-bold text-[#4D0000] leading-none select-none">
          ×
        </span>
      </button>

      {/* 2. Yellow Dot (Minimize Window) */}
      <button
        onClick={handleMinimize}
        className="w-3 h-3 rounded-full bg-[#FEBC2E] border border-[#D89E24]/70 flex items-center justify-center transition-transform active:scale-90 hover:brightness-105 cursor-pointer relative focus:outline-none"
        title={t('window.minimize')}
        aria-label={t('window.minimize')}
      >
        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[8px] font-bold text-[#543500] leading-none select-none -translate-y-[0.5px]">
          −
        </span>
      </button>

      {/* 3. Green Dot (Maximize / Restore Window) */}
      <button
        onClick={handleMaximize}
        className="w-3 h-3 rounded-full bg-[#28C840] border border-[#1AAB29]/70 flex items-center justify-center transition-transform active:scale-90 hover:brightness-105 cursor-pointer relative focus:outline-none"
        title={targetWindow?.isMaximized ? t('window.restore') : t('window.maximize')}
        aria-label={targetWindow?.isMaximized ? t('window.restore') : t('window.maximize')}
      >
        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[7px] font-bold text-[#003D00] leading-none select-none">
          +
        </span>
      </button>
    </div>
  );
};
