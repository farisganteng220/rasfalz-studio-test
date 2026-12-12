import React from 'react';
import { ChevronRight } from 'lucide-react';

interface SidebarSectionProps {
  id: string;
  title: string;
  isCollapsedSection: boolean;
  onToggle: () => void;
  isRailCollapsed: boolean;
  children: React.ReactNode;
}

export const SidebarSection: React.FC<SidebarSectionProps> = ({
  id,
  title,
  isCollapsedSection,
  onToggle,
  isRailCollapsed,
  children,
}) => {
  if (isRailCollapsed) {
    return (
      <div className="py-2 border-b border-black/[0.04] dark:border-white/[0.06] last:border-b-0 space-y-1">
        {children}
      </div>
    );
  }

  return (
    <div className="pt-3 pb-1 border-b border-transparent last:border-b-0" role="group" aria-labelledby={`section-title-${id}`}>
      {/* Section Header Button with Hover Chevron */}
      <button
        onClick={onToggle}
        id={`section-title-${id}`}
        aria-expanded={!isCollapsedSection}
        className="w-full flex items-center justify-between pl-4 pr-2 py-1 text-left group cursor-pointer focus:outline-none select-none"
      >
        <span className="text-[13px] font-medium text-[#8E8E93] group-hover:text-neutral-700 dark:group-hover:text-neutral-300">
          {title}
        </span>

        <span
          className={`text-[#8E8E93] p-0.5 rounded opacity-0 group-hover:opacity-100 ${
            !isCollapsedSection ? 'rotate-90' : 'rotate-0'
          }`}
          aria-hidden="true"
        >
          <ChevronRight size={13} strokeWidth={2.2} />
        </span>
      </button>

      {/* Collapsible Content without Animation */}
      {!isCollapsedSection && (
        <div className="overflow-hidden space-y-0.5 mt-1">
          {children}
        </div>
      )}
    </div>
  );
};
