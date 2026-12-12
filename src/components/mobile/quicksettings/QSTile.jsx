import React from 'react';
import { motion } from 'framer-motion';

/**
 * Reusable mobile Quick Settings tile.
 * Flat surface, 64px height, small icon chip.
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
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15 }}
      onClick={handleClick}
      disabled={disabled}
      role="button"
      aria-label={ariaLabel || `${title}: ${subtitle}`}
      aria-pressed={ariaPressed !== undefined ? ariaPressed : active}
      className={`h-[64px] rounded-[16px] px-3.5 flex items-center gap-3 select-none text-left cursor-pointer border transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#121312] dark:focus-visible:ring-[#EEF1EE] outline-none ${
        active
          ? 'bg-neutral-200/80 border-black/[0.05] dark:bg-white/[0.12] dark:border-white/[0.08]'
          : 'bg-neutral-100 border-black/[0.04] dark:bg-white/[0.05] dark:border-white/[0.06] hover:bg-neutral-200/70 dark:hover:bg-white/[0.08]'
      } ${className}`}
    >
      {/* Icon chip */}
      <div
        className={`w-[30px] h-[30px] rounded-[10px] flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
          active
            ? 'bg-[#121312] text-white dark:bg-[#EEF1EE] dark:text-[#121312]'
            : 'bg-black/[0.05] text-[#121312]/45 dark:bg-white/[0.07] dark:text-[#EEF1EE]/45'
        }`}
      >
        {icon}
      </div>

      {/* Labels */}
      <div className="flex flex-col min-w-0 flex-1 leading-tight">
        <span className="text-[12.5px] font-medium tracking-tight truncate text-[#121312] dark:text-[#EEF1EE]">
          {title}
        </span>
        <span className="text-[10.5px] font-sans truncate mt-0.5 text-[#121312]/45 dark:text-[#EEF1EE]/45">
          {subtitle}
        </span>
      </div>
    </motion.button>
  );
};

export default QSTile;
