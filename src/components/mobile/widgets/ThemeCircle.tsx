import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useSettingsStore, applySettingsToDOM } from '../../../store/useSettingsStore';
import { useDeviceStore } from '../../../store/useDeviceStore';

export const ThemeCircle: React.FC = () => {
  const settings = useSettingsStore();
  const { theme, setTheme } = settings;
  const { playHapticClick } = useDeviceStore();
  const isDark = theme === 'dark';

  const handleToggle = () => {
    playHapticClick();
    const nextTheme = isDark ? 'light' : 'dark';
    setTheme(nextTheme);
    applySettingsToDOM({ ...settings, theme: nextTheme });
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={handleToggle}
      role="switch"
      aria-checked={isDark}
      aria-label={`Theme toggle, current theme is ${theme}. Tap to switch to ${
        isDark ? 'light' : 'dark'
      } mode.`}
      className={`col-span-1 row-span-1 w-full h-full aspect-square rounded-full flex flex-col items-center justify-center select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
        isDark
          ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/10'
          : 'bg-[#F7F0EE] text-[#141414] border border-black/10'
      }`}
      style={{
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
      }}
    >
      <div className="flex items-center justify-center">
        {isDark ? (
          <Moon size={18} className="text-amber-300 stroke-[2.2]" />
        ) : (
          <Sun size={19} className="text-[#141414] stroke-[2.2]" />
        )}
      </div>
      <span
        className={`text-[8px] font-medium tracking-widest uppercase mt-0.5 ${
          isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
        }`}
      >
        {isDark ? 'DARK' : 'LIGHT'}
      </span>
    </motion.button>
  );
};
