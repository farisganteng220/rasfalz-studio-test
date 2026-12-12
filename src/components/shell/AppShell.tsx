import React, { useEffect } from 'react';
import { useBreakpoint } from '../../utils/useBreakpoint';
import { Sidebar } from './Sidebar';
import { SidebarToolbar } from './SidebarToolbar';
import { LocationModals } from './LocationModals';
import { useSidebarStore } from '../../store/useSidebarStore';
import { APPS } from '../../data/apps';

export interface AppShellProps {
  appId: string;
  children: React.ReactNode;
  onNavigate?: (target: string) => void;
  className?: string;
}

export const AppShell: React.FC<AppShellProps> = ({
  appId,
  children,
  onNavigate,
  className = '',
}) => {
  const isDesktop = useBreakpoint('md');
  const { toggleCollapsed } = useSidebarStore();

  // Find app accent color for CSS variable --sidebar-active
  const appDef = APPS.find((a) => a.id === appId);
  const accentColor = appDef?.accentColor || '#3B82F6';

  // Auto-collapse when window width < 640px or on resize
  useEffect(() => {
    if (!isDesktop) return;

    const handleResize = () => {
      if (window.innerWidth < 640) {
        toggleCollapsed(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isDesktop, toggleCollapsed]);

  // SMARTPHONE RULE (< 768px):
  // Return plain children directly with NO extra DOM, NO sidebar, and NO layout shift.
  if (!isDesktop) {
    return <>{children}</>;
  }

  return (
    <div
      style={
        {
          '--sidebar-active': accentColor,
        } as React.CSSProperties
      }
      className={`app-finder-shell w-full h-full flex flex-col bg-[#F6F6F8] dark:bg-[#161618] text-neutral-900 dark:text-[#F2F2F2] overflow-hidden select-text relative transition-colors duration-200 rounded-[15px] ${className}`}
    >
      {/* 1. Finder-style Window Chrome Toolbar */}
      <SidebarToolbar appId={appId} onNavigate={onNavigate} />

      {/* 2. Main Window Body: [ Sidebar | Inset Content Pane ] */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {/* Finder Sidebar (Inset 8px, 16px radius, Frosted glass) */}
        <Sidebar appId={appId} onNavigate={onNavigate} />

        {/* Inset App Content Area (#FFFFFF light / #1C1C1E dark, 18px radius, internal scroll) */}
        <main
          role="main"
          className="flex-1 min-w-0 h-full p-2 overflow-hidden flex flex-col relative transition-colors duration-200"
        >
          <div className="w-full h-full flex-1 min-h-0 min-w-0 rounded-[15px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_3px_rgba(0,0,0,0.06)] overflow-y-auto overflow-x-hidden relative flex flex-col">
            {children}
          </div>
        </main>
      </div>

      {/* 3. Global Location Action Modals (Recents, Shared, Cloud Drive, Contact / AirDrop) */}
      <LocationModals />
    </div>
  );
};
