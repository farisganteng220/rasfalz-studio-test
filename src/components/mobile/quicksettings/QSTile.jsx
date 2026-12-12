import React from 'react';
import { motion } from 'framer-motion';

/**
 * Reusable Nothing OS Quick Settings Pill Tile (64px height, full rounded)
 */
export const QSTile = ({
  icon,
  title,
  subtitle,
  active = false,
  onClick,
  ariaLabel,
  ariaPressed,
  className = '',
  disabled = false,
}) => {
  const handleClick = (e) => {
    if (disabled) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(10); } catch (_) {}
    }
    onClick?.(e);
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.15 }}
      onClick={handleClick}
      disabled={disabled}
      role="button"
      aria-label={ariaLabel || `${title}: ${subtitle}`}
      aria-pressed={ariaPressed !== undefined ? ariaPressed : active}
      className={`h-[64px] rounded-full px-5 flex items-center gap-3.5 select-none text-left cursor-pointer transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#E31B23] outline-none ${
        active
          ? 'bg-[#1C1C1E] text-white dark:bg-[#5A5A5E] dark:text-white shadow-sm'
          : 'bg-[#E5E5EA] text-[#1C1C1E] hover:bg-[#DCDCE0] dark:bg-[#2C2C2E] dark:text-white/90 dark:hover:bg-[#343438]'
      } ${className}`}
    >
      {/* Tile Icon (22-24px) */}
      <div
        className={`w-6 h-6 flex items-center justify-center shrink-0 transition-colors duration-200 ${
          active ? 'text-white' : 'text-[#767977] dark:text-[#9A9A9F]'
        }`}
      >
        {icon}
      </div>

      {/* Tile Labels */}
      <div className="flex flex-col min-w-0 flex-1 leading-tight">
        <span className={`text-[13px] font-medium tracking-tight truncate ${
          active ? 'text-white' : 'text-[#121312] dark:text-white'
        }`}>
          {title}
        </span>
        <span
          className={`text-[11px] font-sans truncate transition-colors duration-200 ${
            active ? 'text-white/80' : 'text-[#767977] dark:text-[#9A9A9F]'
          }`}
        >
          {subtitle}
        </span>
      </div>
    </motion.button>
  );
};

export default QSTile;
