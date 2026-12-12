import React from 'react';
import { motion } from 'framer-motion';
import { Users, Activity, TrendingUp } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export const StatsCard: React.FC = () => {
  const { setStatsSheetOpen, playHapticClick, networkSpeed } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const handleClick = () => {
    playHapticClick();
    setStatsSheetOpen(true);
  };

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={handleClick}
      aria-label="Visitor Statistics. Tap to view detailed telemetry."
      className={`col-span-2 row-span-2 w-full h-full rounded-[15px] p-4 flex flex-col justify-between text-left select-none relative overflow-hidden transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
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
          <Users size={12} className="text-[#D9141E]" />
          <span>VISITORS</span>
        </span>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
      </div>

      <div className="my-auto">
        <div
          className="font-dot text-[clamp(28px,7vw,36px)] font-bold tracking-tight text-[#D9141E] leading-none"
          style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}
        >
          1,428
        </div>
        <p
          className={`text-[11px] font-medium tracking-tight mt-1 ${
            isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
          }`}
        >
          Active Sessions Today
        </p>
      </div>

      <div
        className={`w-full pt-2 border-t flex items-center justify-between text-[10px] font-mono ${
          isDark ? 'border-white/10 text-neutral-400' : 'border-black/10 text-neutral-500'
        }`}
      >
        <span>SPEED</span>
        <span className="text-white bg-black/80 px-2 py-0.5 rounded-full dark:bg-white dark:text-black">
          {networkSpeed}
        </span>
      </div>
    </motion.button>
  );
};
