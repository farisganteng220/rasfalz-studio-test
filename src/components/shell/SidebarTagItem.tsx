import React from 'react';
import { Check } from 'lucide-react';
import { TagDef } from '../../data/sidebar';

interface SidebarTagItemProps {
  tag: TagDef;
  isActive: boolean;
  isCollapsed: boolean;
  onToggle: () => void;
}

export const SidebarTagItem: React.FC<SidebarTagItemProps> = ({
  tag,
  isActive,
  isCollapsed,
  onToggle,
}) => {
  return (
    <button
      onClick={onToggle}
      role="checkbox"
      aria-checked={isActive}
      className={`relative w-full h-9 rounded-[10px] flex items-center select-none text-left group focus-visible:ring-2 focus-visible:ring-[var(--sidebar-active)] focus-visible:outline-none ${
        isCollapsed ? 'justify-center px-0' : 'px-3 gap-3'
      } ${
        isActive
          ? 'bg-black/[0.05] dark:bg-white/[0.08]'
          : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
      }`}
      title={isCollapsed ? `Tag: ${tag.label} (${isActive ? 'Active' : 'Inactive'})` : undefined}
    >
      {/* Colored Dot Indicator */}
      <span className="relative flex items-center justify-center shrink-0">
        <span
          className="w-2.5 h-2.5 rounded-full"
          style={{
            backgroundColor: tag.color,
            boxShadow: isActive ? `0 0 8px ${tag.color}80` : undefined,
          }}
        />
        {isActive && (
          <span
            className="absolute inset-[-3px] rounded-full border border-current opacity-60"
            style={{ color: tag.color }}
          />
        )}
      </span>

      {/* Label and Check indicator */}
      {!isCollapsed && (
        <div className="flex-1 flex items-center justify-between min-w-0">
          <span
            className={`text-[15px] font-normal tracking-[-0.01em] truncate transition-colors ${
              isActive
                ? 'font-medium text-neutral-950 dark:text-white'
                : 'text-neutral-700 dark:text-[#E0E0E0] group-hover:text-black dark:group-hover:text-white'
            }`}
          >
            {tag.label}
          </span>

          {isActive && (
            <span
              className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0 ml-1.5"
              style={{ backgroundColor: tag.color }}
            >
              <Check size={10} strokeWidth={3} />
            </span>
          )}
        </div>
      )}

      {/* Tooltip for Collapsed Rail Mode */}
      {isCollapsed && (
        <div className="fixed left-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50 bg-white dark:bg-[#1C1D21] text-neutral-900 dark:text-white text-xs px-2.5 py-1.5 rounded-[10px] shadow-lg border border-black/10 dark:border-white/10 whitespace-nowrap hidden md:block">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color }} />
            <span>{tag.label}</span>
            {isActive && <span className="text-accent font-bold">✓</span>}
          </div>
        </div>
      )}
    </button>
  );
};
