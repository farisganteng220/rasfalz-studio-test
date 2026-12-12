import React from 'react';
import { motion } from 'framer-motion';
import { useDeviceStore } from '../../store/useDeviceStore';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  id?: string;
  disabled?: boolean;
  variant?: 'red' | 'white' | 'monochrome';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Nothing OS Industrial Precision Switch Component
 * Designed specifically for mobile & desktop touch ergonomics (minimum 44x44px touch target).
 * Features tactile Nothing Red / Stark White states, smooth spring physics, micro-dot indicators,
 * and built-in haptic audio/vibration feedback.
 */
export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label = 'Toggle switch',
  id,
  disabled = false,
  variant = 'red',
  size = 'md',
  className = '',
}) => {
  const { playHapticClick } = useDeviceStore();

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (disabled) return;

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(10);
      } catch (_) {}
    }
    playHapticClick?.();
    onChange(!checked);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      if (disabled) return;
      playHapticClick?.();
      onChange(!checked);
    }
  };

  // Dimensions based on size
  const sizeStyles = {
    sm: {
      track: 'w-10 h-6',
      thumb: 'w-4 h-4',
      travel: 16, // 40px - 16px - 4px padding = 20px
    },
    md: {
      track: 'w-[50px] h-[28px]',
      thumb: 'w-[22px] h-[22px]',
      travel: 22, // 50px - 22px - 6px padding = 22px
    },
    lg: {
      track: 'w-[58px] h-[32px]',
      thumb: 'w-[24px] h-[24px]',
      travel: 26,
    },
  }[size];

  // Active track styling based on variant
  const getActiveTrackBg = () => {
    if (!checked) {
      return 'bg-[#1C1D20] border-white/15 text-neutral-500 shadow-inner';
    }
    switch (variant) {
      case 'white':
        return 'bg-white border-white text-black shadow-[0_0_14px_rgba(255,255,255,0.4)]';
      case 'monochrome':
        return 'bg-neutral-200 border-neutral-100 text-black shadow-sm';
      case 'red':
      default:
        return 'bg-[#D71920] border-[#E5202A] text-white shadow-[0_0_14px_rgba(215,25,32,0.45)]';
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      id={id}
      disabled={disabled}
      onClick={handleToggle}
      onKeyDown={handleKeyDown}
      className={`group relative inline-flex items-center justify-center shrink-0 cursor-pointer select-none rounded-full p-2 outline-none touch-manipulation transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-[#D71920] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0C] ${
        disabled ? 'opacity-40 cursor-not-allowed' : 'active:scale-95'
      } ${className}`.trim()}
      style={{
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {/* Outer Pill Track (Nothing OS Industrial Bezel) */}
      <div
        className={`relative flex items-center rounded-full border transition-all duration-200 p-[3px] ${
          sizeStyles.track
        } ${getActiveTrackBg()}`}
      >
        {/* Subtle Nothing OS Matrix Dot Track Background */}
        <div className="absolute inset-0 flex items-center justify-between px-2.5 pointer-events-none opacity-40">
          <span
            className={`w-1 h-1 rounded-full transition-colors ${
              checked ? 'bg-white/40' : 'bg-neutral-600'
            }`}
          />
          <span
            className={`w-1 h-1 rounded-full transition-colors ${
              checked ? 'bg-white/80' : 'bg-neutral-700'
            }`}
          />
        </div>

        {/* Sliding Thumb Knob with Spring Physics */}
        <motion.div
          animate={{
            x: checked ? sizeStyles.travel : 0,
          }}
          transition={{
            type: 'spring',
            stiffness: 550,
            damping: 32,
            mass: 0.8,
          }}
          className={`relative z-10 flex items-center justify-center rounded-full bg-white shadow-md ${
            sizeStyles.thumb
          }`}
        >
          {/* Micro Dot Status Glyph in Center of Knob */}
          {variant === 'red' && checked ? (
            <span className="w-1.5 h-1.5 rounded-full bg-[#D71920]" />
          ) : checked ? (
            <span className="w-1.5 h-1.5 rounded-full bg-black" />
          ) : (
            <span className="w-1.5 h-1.5 rounded-full bg-[#8A8A8F]" />
          )}
        </motion.div>
      </div>
    </button>
  );
};

export default Switch;
