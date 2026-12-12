import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export const DateCard: React.FC = () => {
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
    playHapticClick();
    setCalendarSheetOpen(true);
  };

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={handleClick}
      aria-label={`Current date ${dateInfo.dayName} ${dateInfo.dayNumber}. Tap to open calendar.`}
      className={`col-span-2 row-span-2 w-full h-full rounded-[15px] p-4 flex flex-col justify-between text-left relative overflow-hidden select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
        isDark
          ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/5'
          : 'bg-[#F7F0EE] text-[#141414] border border-black/[0.04]'
      }`}
      style={{
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
      }}
    >
      {/* Top row: live day label in red small-caps serif at top-right */}
      <div className="w-full flex items-center justify-between">
        <span
          className={`text-[11px] font-medium tracking-wider uppercase ${
            isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
          }`}
        >
          {dateInfo.monthName}
        </span>
        <span className="font-serif text-[#D9141E] font-bold text-sm tracking-widest uppercase">
          {dateInfo.dayName}
        </span>
      </div>

      {/* Center-left: Huge high-contrast serif day number */}
      <div className="flex-1 flex items-center">
        <span
          className="font-serif font-normal leading-none tracking-tight select-none text-[clamp(64px,16vw,96px)]"
          style={{
            fontFamily: '"DM Serif Display", "Playfair Display", Georgia, serif',
          }}
        >
          {dateInfo.dayNumber}
        </span>
      </div>

      {/* Bottom indicator hint */}
      <div className="flex items-center gap-1.5 opacity-60">
        <span className="w-1.5 h-1.5 rounded-full bg-[#D9141E]" />
        <span
          className={`text-[10px] font-medium tracking-wide ${
            isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
          }`}
        >
          AVAILABLE TODAY
        </span>
      </div>
    </motion.button>
  );
};
