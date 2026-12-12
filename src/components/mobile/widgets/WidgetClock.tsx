import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export interface WidgetClockProps {
  className?: string;
  onClick?: () => void;
}

export const WidgetClock: React.FC<WidgetClockProps> = ({ className = '', onClick }) => {
  const { setWorldClockSheetOpen, playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const [time, setTime] = useState(() => {
    const d = new Date();
    return {
      hours: d.getHours().toString().padStart(2, '0'),
      minutes: d.getMinutes().toString().padStart(2, '0'),
    };
  });

  const [blink, setBlink] = useState(true);

  // 1-second pulse for blinking colon & accurate time update
  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setTime({
        hours: d.getHours().toString().padStart(2, '0'),
        minutes: d.getMinutes().toString().padStart(2, '0'),
      });
      setBlink((prev) => !prev);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleClick = () => {
    playHapticClick?.();
    if (onClick) {
      onClick();
    } else {
      setWorldClockSheetOpen(true);
    }
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      onClick={handleClick}
      aria-label={`Jam digital: ${time.hours}:${time.minutes}. Ketuk untuk membuka jam dunia.`}
      className={`col-span-2 row-span-1 w-full h-full rounded-full px-5 py-2.5 flex items-center justify-between select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] ${
        isDark
          ? 'bg-[#1C1C1C]/96 text-[#F2F2F2] border border-white/5'
          : 'bg-[#F7F0EE]/96 text-[#111111] border border-black/[0.04]'
      } ${className}`.trim()}
      style={{
        boxShadow: isDark
          ? '0 2px 8px rgba(0, 0, 0, 0.35)'
          : '0 2px 8px rgba(0, 0, 0, 0.08)',
      }}
    >
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#D71920]" aria-hidden="true" />
        <span
          className={`text-[11px] font-mono tracking-widest uppercase font-semibold ${
            isDark ? 'text-neutral-400' : 'text-neutral-500'
          }`}
        >
          LOCAL
        </span>
      </div>

      {/* Dot-matrix Digital Time with 1s Blinking Colon */}
      <div
        className="text-[clamp(19px,4.8vw,23px)] font-bold tracking-wider flex items-center tabular-nums select-none"
        style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}
      >
        <span>{time.hours}</span>
        <span
          className={`mx-0.5 transition-opacity duration-200 ${
            blink ? 'opacity-100 text-[#D71920]' : 'opacity-20 text-neutral-400'
          }`}
        >
          :
        </span>
        <span>{time.minutes}</span>
      </div>
    </motion.button>
  );
};

export default WidgetClock;
