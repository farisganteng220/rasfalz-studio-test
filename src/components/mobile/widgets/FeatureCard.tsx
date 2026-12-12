import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export const FeatureCard: React.FC = () => {
  const navigate = useNavigate();
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const handleClick = () => {
    playHapticClick();
    navigate('/profile');
  };

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={handleClick}
      aria-label="Profile and About Rasfalz Studio. Currently open to work. Tap to view profile."
      className={`col-span-2 row-span-2 w-full h-full rounded-[15px] p-3.5 flex flex-col items-center justify-between select-none relative overflow-hidden transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white group ${
        isDark
          ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/5'
          : 'bg-[#F7F0EE] text-[#141414] border border-black/[0.04]'
      }`}
      style={{
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
      }}
    >
      {/* Top subtle brand badge */}
      <div className="w-full flex items-center justify-between">
        <span
          className={`text-[10px] font-mono tracking-widest uppercase font-semibold ${
            isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
          }`}
        >
          RASFALZ // OS
        </span>
        <span className="w-2 h-2 rounded-full bg-[#D9141E]" />
      </div>

      {/* Center: Stylized geometric product/brand avatar visual */}
      <div className="relative w-20 h-20 flex items-center justify-center my-auto">
        {/* Soft glowing ambient circle */}
        <div
          className={`absolute inset-0 rounded-full blur-md opacity-25 ${
            isDark ? 'bg-red-500' : 'bg-red-400'
          }`}
        />
        {/* Modern 3D isometric wireframe / badge */}
        <div className="relative w-16 h-16 rounded-[15px] bg-gradient-to-br from-neutral-900 to-neutral-700 dark:from-neutral-800 dark:to-neutral-900 border border-white/20 p-2 shadow-lg flex flex-col items-center justify-center transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105">
          <svg viewBox="0 0 40 40" fill="none" className="w-9 h-9">
            <path
              d="M20 4L34 12V28L20 36L6 28V12L20 4Z"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M20 4V36M6 12L34 28M34 12L6 28"
              stroke="#D9141E"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
            <circle cx="20" cy="20" r="3" fill="#FFFFFF" />
          </svg>
        </div>
      </div>

      {/* Bottom: "Open to work" status badge */}
      <div
        className={`w-full py-1.5 px-2.5 rounded-full flex items-center justify-center gap-1.5 border transition-colors ${
          isDark
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : 'bg-emerald-50 border-emerald-200 text-emerald-700'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[10px] font-semibold tracking-wide uppercase">
          OPEN TO WORK
        </span>
      </div>
    </motion.button>
  );
};
