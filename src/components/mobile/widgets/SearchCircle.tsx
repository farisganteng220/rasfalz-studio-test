import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export const SearchCircle: React.FC = () => {
  const { setDrawerOpen, playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const [cursorVisible, setCursorVisible] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setCursorVisible((v) => !v);
    }, 650);
    return () => clearInterval(timer);
  }, []);

  const handleClick = () => {
    playHapticClick();
    // Open Drawer which has the instant search pill focused
    setDrawerOpen(true);
  };

  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      onClick={handleClick}
      aria-label="Quick Search. Tap to search apps and portfolio."
      className={`col-span-1 row-span-1 w-full h-full aspect-square rounded-full flex flex-col items-center justify-center select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
        isDark
          ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/5'
          : 'bg-[#F7F0EE] text-[#141414] border border-black/[0.04]'
      }`}
      style={{
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
      }}
    >
      <div className="flex items-center text-lg font-serif font-medium tracking-tight">
        <span className="font-serif">a</span>
        <span
          className={`text-[#D9141E] font-mono text-base font-bold ml-0.5 transition-opacity duration-150 ${
            cursorVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          |
        </span>
      </div>
      <span
        className={`text-[8px] font-medium tracking-widest uppercase mt-0.5 ${
          isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
        }`}
      >
        SEARCH
      </span>
    </motion.button>
  );
};
