import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export interface WidgetDateProps {
  className?: string;
  onClick?: () => void;
}

export const WidgetDate: React.FC<WidgetDateProps> = ({ className = '', onClick }) => {
  const { setCalendarSheetOpen, playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const [dateInfo, setDateInfo] = useState(() => {
    const now = new Date();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return {
      dayName: dayNames[now.getDay()],
      dayNumber: now.getDate().toString(),
      monthName: now.toLocaleString('en-US', { month: 'short' }),
    };
  });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      setDateInfo({
        dayName: dayNames[now.getDay()],
        dayNumber: now.getDate().toString(),
        monthName: now.toLocaleString('en-US', { month: 'short' }),
      });
    };
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleClick = () => {
    playHapticClick?.();
    if (onClick) {
      onClick();
    } else {
      setCalendarSheetOpen(true);
    }
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      onClick={handleClick}
      aria-label={`Kalender: ${dateInfo.dayName}, tanggal ${dateInfo.dayNumber} ${dateInfo.monthName}. Ketuk untuk membuka agenda.`}
      className={`col-span-2 row-span-2 w-full h-full aspect-square rounded-[15px] p-4 flex flex-col justify-between text-left relative overflow-hidden select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] ${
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
      {/* Top Header Row: Month (left) and Day Name in Red Serif (right) */}
      <div className="w-full flex items-center justify-between">
        <span
          className={`text-[11px] font-sans font-medium tracking-widest uppercase ${
            isDark ? 'text-neutral-400' : 'text-neutral-500'
          }`}
        >
          {dateInfo.monthName}
        </span>
        <span
          className="text-[#D71920] font-bold text-sm tracking-wider uppercase font-serif"
          style={{ fontFamily: '"DM Serif Display", "Playfair Display", Georgia, serif' }}
        >
          {dateInfo.dayName}
        </span>
      </div>

      {/* Center-Bottom: Large Day Number in Black Serif */}
      <div className="flex-1 flex items-center justify-start py-1">
        <span
          className="font-serif font-normal leading-none tracking-tight select-none text-[clamp(60px,15vw,88px)]"
          style={{
            fontFamily: '"DM Serif Display", "Playfair Display", Georgia, serif',
          }}
        >
          {dateInfo.dayNumber}
        </span>
      </div>

      {/* Bottom Status Indicator */}
      <div className="flex items-center gap-1.5 opacity-80">
        <span className="w-1.5 h-1.5 rounded-full bg-[#D71920]" aria-hidden="true" />
        <span
          className={`text-[10px] font-sans font-medium tracking-wide uppercase ${
            isDark ? 'text-neutral-400' : 'text-neutral-500'
          }`}
        >
          SCHEDULE
        </span>
      </div>
    </motion.button>
  );
};

export default WidgetDate;
