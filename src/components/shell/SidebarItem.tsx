import React from 'react';
import * as Icons from 'lucide-react';

interface SidebarItemProps {
  id: string;
  label: string;
  iconName: string;
  isActive: boolean;
  isCollapsed: boolean;
  onClick: () => void;
  badge?: string;
  accentColor?: string;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({
  label,
  iconName,
  isActive,
  isCollapsed,
  onClick,
  badge,
  accentColor,
}) => {
  // Resolve Lucide outline icon dynamically with fallback
  const IconComponent =
    ((Icons as unknown) as Record<
      string,
      React.ComponentType<{ size?: number; strokeWidth?: number; className?: string; style?: React.CSSProperties }>
    >)[iconName] || Icons.Circle;

  return (
    <button
      onClick={onClick}
      role="link"
      aria-current={isActive ? 'page' : undefined}
      className={`relative w-full h-9 rounded-[10px] flex items-center select-none text-left group focus-visible:ring-2 focus-visible:ring-[var(--sidebar-active)] focus-visible:outline-none ${
        isCollapsed ? 'justify-center px-0' : 'px-3 gap-3'
      }`}
      title={isCollapsed ? label : undefined}
    >
      {/* Static Active Highlight Pill without animation */}
      {isActive && (
        <div
          className="absolute inset-0 rounded-[10px] bg-black/[0.07] dark:bg-white/[0.12] z-0 shadow-sm"
        />
      )}

      {/* Hover background at 50% intensity (when not active) */}
      {!isActive && (
        <div className="absolute inset-0 rounded-[10px] bg-transparent group-hover:bg-black/[0.035] dark:group-hover:bg-white/[0.06] z-0" />
      )}

      {/* Icon (20px, outline style, stroke 1.6, neutral or accent when active) */}
      <span
        className={`relative z-10 flex items-center justify-center shrink-0 ${
          isActive
            ? 'text-[var(--sidebar-active)]'
            : 'text-[#5B5B60] dark:text-[#D1D1D6] group-hover:text-neutral-900 dark:group-hover:text-white'
        }`}
        style={isActive && accentColor ? { color: accentColor } : undefined}
      >
        <IconComponent size={20} strokeWidth={1.6} />
      </span>

      {/* Label (15px regular font) */}
      {!isCollapsed && (
        <div className="relative z-10 flex-1 flex items-center justify-between min-w-0">
          <span
            className={`text-[15px] font-normal tracking-[-0.01em] truncate ${
              isActive
                ? 'font-medium text-[var(--sidebar-active)]'
                : 'text-neutral-800 dark:text-[#F2F2F2] group-hover:text-black dark:group-hover:text-white'
            }`}
            style={isActive && accentColor ? { color: accentColor } : undefined}
          >
            {label}
          </span>

          {badge && (
            <span
              className={`ml-1.5 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold shrink-0 flex items-center justify-center min-w-[18px] transition-colors ${
                badge === 'YT Music'
                  ? 'bg-[#FF0000]/15 text-[#FF4444] border border-[#FF0000]/30 shadow-xs'
                  : 'bg-black/5 dark:bg-white/[0.08] border border-black/10 dark:border-white/10 text-neutral-600 dark:text-neutral-300 group-hover:dark:text-white'
              }`}
            >
              {badge === 'YT Music' && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF0000] animate-pulse" />
              )}
              {badge}
            </span>
          )}
        </div>
      )}

      {/* Floating Tooltip in collapsed icon rail mode */}
      {isCollapsed && (
        <div className="fixed left-20 pointer-events-none opacity-0 group-hover:opacity-100 z-50 bg-white dark:bg-[#1C1D21] text-neutral-900 dark:text-white text-xs px-2.5 py-1.5 rounded-[10px] shadow-lg border border-black/10 dark:border-white/10 whitespace-nowrap hidden md:block">
          {label}
        </div>
      )}
    </button>
  );
};
