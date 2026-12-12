import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Palette, ArrowUpRight } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export const IdentitySwatchCard: React.FC = () => {
  const navigate = useNavigate();
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const handleClick = () => {
    playHapticClick();
    navigate('/identity');
  };

  const swatches = [
    { name: 'Red', hex: '#D9141E', bg: 'bg-[#D9141E]' },
    { name: 'Cream', hex: '#F7F0EE', bg: 'bg-[#F7F0EE]' },
    { name: 'Black', hex: '#141414', bg: 'bg-[#141414]' },
    { name: 'Paper', hex: '#B9B9B7', bg: 'bg-[#B9B9B7]' },
  ];

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={handleClick}
      aria-label="Studio Brand Identity color palette. Tap to view specs."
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
          <Palette size={12} className="text-[#D9141E]" />
          <span>BRAND // PALETTE</span>
        </span>
        <ArrowUpRight
          size={14}
          className="text-neutral-400 group-hover:text-[#D9141E] transition-colors"
        />
      </div>

      {/* Swatches Grid */}
      <div className="grid grid-cols-4 gap-1.5 my-auto w-full">
        {swatches.map((swatch) => (
          <div key={swatch.hex} className="flex flex-col items-center gap-1">
            <div
              className={`w-full aspect-square rounded-xl shadow-inner border border-black/10 ${swatch.bg}`}
            />
            <span
              className={`text-[8px] font-mono leading-none ${
                isDark ? 'text-neutral-400' : 'text-neutral-600'
              }`}
            >
              {swatch.hex}
            </span>
          </div>
        ))}
      </div>

      <div className="w-full flex items-center justify-between text-[10px] font-mono">
        <span className={isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'}>
          SYSTEM V2.0
        </span>
        <span className="text-[#D9141E] font-bold">VIEW SPECS →</span>
      </div>
    </motion.button>
  );
};
