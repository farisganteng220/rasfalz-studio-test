import React from 'react';
import { motion } from 'framer-motion';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export const TempCircle: React.FC = () => {
  const { weatherTemp, setWeatherSheetOpen, playHapticClick } = useDeviceStore();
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
      aria-label={`Current temperature ${weatherTemp}°C. Tap for weather details.`}
      className={`col-span-1 row-span-1 w-full h-full aspect-square rounded-full flex flex-col items-center justify-center select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
        isDark
          ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/5'
          : 'bg-[#F7F0EE] text-[#141414] border border-black/[0.04]'
      }`}
      style={{
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
      }}
    >
      <span
        className="font-dot text-[clamp(20px,5vw,26px)] font-bold leading-none tracking-tighter"
        style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}
      >
        {weatherTemp || 36}°
      </span>
      <span
        className={`text-[9px] font-medium tracking-widest uppercase mt-0.5 ${
          isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
        }`}
      >
        NOW
      </span>
    </motion.button>
  );
};
