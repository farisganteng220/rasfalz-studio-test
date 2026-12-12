import React, { useState, useEffect } from 'react';
import {
  PanelLeft,
  Search,
  Share2,
  Check,
} from 'lucide-react';
import { WindowControls } from './WindowControls';
import { NavHistoryButtons } from './NavHistoryButtons';
import { useWindowContext } from './WindowContext';
import { useSidebarStore } from '../../store/useSidebarStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useWindowStore } from '../../store/useWindowStore';
import { APPS } from '../../data/apps';

interface SidebarToolbarProps {
  appId: string;
  onNavigate?: (target: string) => void;
  className?: string;
}

export const SidebarToolbar: React.FC<SidebarToolbarProps> = ({
  appId,
  onNavigate,
  className = '',
}) => {
  const windowCtx = useWindowContext();
  const { windowControlsPosition } = useSettingsStore();
  const { toggleSearch } = useWindowStore();
  const {
    isCollapsed,
    toggleCollapsed,
    searchQuery,
    setSearchQuery,
    activeContextualItem,
  } = useSidebarStore();

  const [copiedShare, setCopiedShare] = useState(false);

  // Determine current page title
  const appDef = APPS.find((a) => a.id === appId);
  const activeItemId = activeContextualItem[appId];
  const activeTitle = appDef?.name || appId.charAt(0).toUpperCase() + appId.slice(1);

  // Global keyboard shortcut: Cmd/Ctrl + Alt + S for sidebar collapse
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        toggleCollapsed();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggleSearch(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleCollapsed, toggleSearch]);

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const shareUrl = `${window.location.origin}/${appId}`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(shareUrl);
      }
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const handleHeaderMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input') || target.closest('[data-no-drag]')) {
      return;
    }
    if (windowCtx?.onDragStart) {
      windowCtx.onDragStart(e);
    }
  };

  const handleHeaderDoubleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input') || target.closest('[data-no-drag]')) {
      return;
    }
    if (windowCtx?.onHeaderDoubleClick) {
      windowCtx.onHeaderDoubleClick(e);
    }
  };

  const isLeftControls = windowControlsPosition !== 'right';

  return (
    <header
      onMouseDown={handleHeaderMouseDown}
      onDoubleClick={handleHeaderDoubleClick}
      className={`h-12 px-3.5 sm:px-4.5 flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] bg-transparent select-none shrink-0 transition-colors z-20 ${
        windowCtx?.windowInstance?.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
      } ${className}`}
    >
      {/* LEFT SECTION: Window Controls, Sidebar Toggle, Back/Forward, Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Traffic Light Window Controls (Left Position) */}
        {isLeftControls && <WindowControls appId={appId} />}

        {/* Sidebar Collapse Toggle Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleCollapsed();
          }}
          data-no-drag="true"
          className={`w-7 h-7 rounded-[10px] flex items-center justify-center ${
            isCollapsed
              ? 'bg-black/10 dark:bg-white/15 text-neutral-900 dark:text-white'
              : 'text-neutral-500 dark:text-neutral-400 hover:bg-black/5 dark:hover:bg-white/10 hover:text-neutral-900 dark:hover:text-white'
          }`}
          title="Toggle Sidebar (Ctrl+Alt+S)"
          aria-label="Toggle Sidebar"
          aria-expanded={!isCollapsed}
        >
          <PanelLeft size={16} strokeWidth={1.8} />
        </button>

        {/* Nav History Back / Forward Buttons */}
        <NavHistoryButtons appId={appId} onNavigate={onNavigate} />

        {/* Current Window Title (Recents-style Semibold 17px) */}
        <h1 className="text-[17px] font-semibold tracking-tight text-neutral-900 dark:text-[#F2F2F2] truncate ml-1 font-sans">
          {activeTitle}
        </h1>
      </div>

      {/* RIGHT SECTION: Search Pill, View Mode Toggle, Share Button, Right Window Controls */}
      <div className="flex items-center gap-2 shrink-0" data-no-drag="true">
        {/* Search Field Pill */}
        <div className="relative hidden sm:flex items-center">
          <button
            onClick={() => toggleSearch(true)}
            className="h-7 px-2.5 rounded-full bg-black/[0.05] dark:bg-white/[0.07] border border-black/[0.08] dark:border-white/[0.08] text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-black/[0.08] dark:hover:bg-white/[0.12] transition-all flex items-center gap-2 text-xs font-normal"
            title="Global Search (Ctrl+K)"
          >
            <Search size={13} strokeWidth={2} />
            <span className="hidden md:inline text-[12px]">Search</span>
            <kbd className="hidden lg:inline text-[10px] font-mono opacity-50 px-1 py-0.2 rounded bg-black/10 dark:bg-white/10">
              ⌘K
            </kbd>
          </button>
        </div>


        {/* Share Button */}
        <button
          onClick={handleShare}
          className="w-7 h-7 rounded-[10px] text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center"
          title="Share link"
          aria-label="Share link"
        >
          {copiedShare ? (
            <Check size={14} className="text-emerald-500" strokeWidth={2.5} />
          ) : (
            <Share2 size={14} strokeWidth={1.8} />
          )}
        </button>

        {/* Right Window Controls (Windows style placement) */}
        {!isLeftControls && <WindowControls appId={appId} className="ml-2" />}
      </div>
    </header>
  );
};
