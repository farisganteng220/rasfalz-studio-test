import React from 'react';
import { motion } from 'framer-motion';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export const HiLoCircle: React.FC = () => {
  const { setWeatherSheetOpen, playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const handleClick = () => {
    playHapticClick();
    setWeatherSheetOpen(true);
  };

  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      onClick={handleClick}
      aria-label="High 37 degrees, Low 17 degrees. Tap for weather forecast."
      className={`col-span-1 row-span-1 w-full h-full aspect-square rounded-full flex flex-col items-center justify-center select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
        isDark
          ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/5'
          : 'bg-[#F7F0EE] text-[#141414] border border-black/[0.04]'
      }`}
      style={{
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
      }}
    >
      <div className="flex flex-col items-center leading-tight">
        <div className="flex items-center gap-0.5 text-[#D9141E] font-dot text-xs font-bold">
          <span>↑</span>
          <span style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}>37°</span>
        </div>
        <div
          className={`flex items-center gap-0.5 font-dot text-xs font-bold ${
            isDark ? 'text-neutral-400' : 'text-neutral-600'
          }`}
        >
          <span>↓</span>
          <span style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}>17°</span>
        </div>
      </div>
      <span
        className={`text-[8px] font-medium tracking-widest uppercase mt-0.5 ${
          isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
        }`}
      >
        HI/LO
      </span>
    </motion.button>
  );
};
