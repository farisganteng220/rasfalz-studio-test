import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Newspaper, ArrowUpRight } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export const NewsHeadlineCard: React.FC = () => {
  const navigate = useNavigate();
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const handleClick = () => {
    playHapticClick();
    navigate('/news');
  };

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={handleClick}
      aria-label="Latest Journal: Nothing OS Design System: Crafting Tactile Digital Interfaces. Tap to read."
      className={`col-span-2 row-span-2 w-full h-full rounded-[15px] p-4 flex flex-col justify-between text-left select-none relative overflow-hidden transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white group ${
        isDark
          ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/5'
          : 'bg-[#F7F0EE] text-[#141414] border border-black/[0.04]'
      }`}
      style={{
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
      }}
    >
      <div className="flex items-center justify-between w-full">
        <span
          className={`text-[10px] font-mono tracking-widest uppercase font-semibold flex items-center gap-1.5 ${
            isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
          }`}
        >
          <Newspaper size={12} className="text-[#D9141E]" />
          <span>JOURNAL // ESSAYS</span>
        </span>
        <ArrowUpRight
          size={14}
          className="text-neutral-400 group-hover:text-[#D9141E] transition-colors"
        />
      </div>

      <div className="my-auto">
        <h4 className="text-sm font-semibold tracking-tight leading-snug line-clamp-2">
          Nothing OS Design System: Crafting Tactile Digital Interfaces
        </h4>
        <p
          className={`text-[10px] font-mono mt-1 ${
            isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
          }`}
        >
          BY RASFALZ • 4 MIN READ
        </p>
      </div>

      <div className="w-full flex items-center justify-between">
        <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#D9141E]/10 text-[#D9141E] font-bold">
          NEW ISSUE
        </span>
        <span
          className={`text-[10px] font-mono ${
            isDark ? 'text-neutral-500' : 'text-neutral-400'
          }`}
        >
          OCT 2026
        </span>
      </div>
    </motion.button>
  );
};
