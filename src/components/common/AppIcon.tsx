import React from 'react';

export interface AppIconProps {
  icon: React.ReactNode;
  title: string;
  size?: 'sm' | 'md' | 'lg';
  isActive?: boolean;
  onClick?: () => void;
  showTooltip?: boolean;
  className?: string;
}

export const AppIcon: React.FC<AppIconProps> = ({
  icon,
  title,
  size = 'md',
  isActive = false,
  onClick,
  showTooltip = true,
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-10 h-10 rounded-[14px]',
    md: 'w-12 h-12 md:w-14 md:h-14 rounded-[15px] md:rounded-[15px]',
    lg: 'w-16 h-16 rounded-[15px]',
  };

  return (
    <div className={`relative group flex flex-col items-center ${className}`.trim()}>
      {/* Floating Tooltip Desktop */}
      {showTooltip && (
        <div className="absolute -top-10 scale-95 opacity-0 group-hover:scale-100 group-hover:opacity-100 pointer-events-none transition-all duration-150 z-50">
          <div className="px-2.5 py-1 bg-neutral-900/90 backdrop-blur-md border border-white/10 rounded-[10px] shadow-xl text-[10px] font-mono uppercase tracking-wider text-neutral-200 whitespace-nowrap">
            {title}
          </div>
        </div>
      )}

      {/* macOS Squircle Container */}
      <button
        onClick={onClick}
        aria-label={title}
        className={`
          ${sizeClasses[size]}
          relative flex items-center justify-center
          bg-gradient-to-b from-neutral-800/90 to-neutral-900/95
          border border-white/10 group-hover:border-white/25
          shadow-lg shadow-black/40
          transition-all duration-200 ease-out
          group-hover:scale-110 group-hover:-translate-y-1 group-active:scale-95
          overflow-hidden cursor-pointer outline-none
        `}
      >
        {/* Ambient Top Light Reflex */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

        {/* Outline Vector Glyph (Stroke 1.5px) */}
        <div className="text-neutral-300 group-hover:text-white transition-colors duration-200 [&>svg]:w-5 [&>svg]:h-5 md:[&>svg]:w-6 md:[&>svg]:h-6 [&>svg]:stroke-[1.5]">
          {icon}
        </div>
      </button>

      {/* Active App Indicator Dot */}
      {isActive && (
        <div className="absolute -bottom-2 w-1.5 h-1.5 rounded-full bg-white/90 shadow-[0_0_8px_rgba(255,255,255,0.8)] pointer-events-none" />
      )}
    </div>
  );
};

export default AppIcon;
