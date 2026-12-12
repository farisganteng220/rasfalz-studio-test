import React from 'react';
import { motion } from 'framer-motion';

export interface DesktopHomeAppIconProps {
  id: string;
  name: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  onClick: () => void;
  className?: string;
}

/**
 * DesktopHomeAppIcon
 * Desktop home screen app icon component:
 * - Minimalist outline design
 * - Light Mode: Black outline icon (text-neutral-900 / text-black)
 * - Dark Mode: White outline icon (dark:text-white)
 * - Frosted glass backdrop with subtle outline border
 */
export const DesktopHomeAppIcon: React.FC<DesktopHomeAppIconProps> = ({
  id,
  name,
  icon: Icon,
  onClick,
  className = '',
}) => {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`flex flex-col items-center text-center gap-1.5 p-2 rounded-[15px] hover:bg-black/5 dark:hover:bg-white/10 transition-colors group cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] select-none ${className}`.trim()}
      title={name}
      aria-label={name}
    >
      {/* Icon Frame: Outline Glass Container */}
      <div className="w-12 h-12 rounded-full sm:rounded-[15px] bg-white/70 dark:bg-black/50 backdrop-blur-xl border border-black/10 dark:border-white/10 group-hover:border-black/30 dark:group-hover:border-white/30 flex items-center justify-center shadow-sm transition-all duration-200 group-hover:scale-105">
        {/* Outline Vector Glyph: Black in light mode, White in dark mode */}
        <Icon
          size={22}
          strokeWidth={1.8}
          className="text-neutral-900 dark:text-white transition-colors duration-200"
        />
      </div>

      {/* Label */}
      <span className="text-[11px] font-medium text-neutral-800 dark:text-neutral-200 group-hover:text-black dark:group-hover:text-white transition-colors leading-tight max-w-[80px] truncate">
        {name}
      </span>
    </motion.button>
  );
};

export default DesktopHomeAppIcon;
