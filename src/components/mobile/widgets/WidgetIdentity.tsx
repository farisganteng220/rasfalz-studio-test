import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Palette, ArrowUpRight } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export interface WidgetIdentityProps {
  className?: string;
  onClick?: () => void;
}

export const WidgetIdentity: React.FC<WidgetIdentityProps> = ({ className = '', onClick }) => {
  const navigate = useNavigate();
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const handleClick = () => {
    playHapticClick?.();
    if (onClick) {
      onClick();
    } else {
      navigate('/identity');
    }
  };

  const swatches = [
    { name: 'Red', hex: '#D71920', bg: 'bg-[#D71920]' },
    { name: 'Cream', hex: '#F7F0EE', bg: 'bg-[#F7F0EE]' },
    { name: 'Dark', hex: '#111111', bg: 'bg-[#111111]' },
    { name: 'Gray', hex: '#B9B9B6', bg: 'bg-[#B9B9B6]' },
  ];

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      onClick={handleClick}
      aria-label="Identitas Visual Studio: Palet 4 warna Nothing OS. Ketuk untuk panduan desain."
      className={`col-span-2 row-span-2 w-full h-full aspect-square rounded-[15px] p-4 flex flex-col justify-between text-left select-none relative overflow-hidden transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] group ${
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
      <div className="flex items-center justify-between w-full">
        <span
          className={`text-[10px] font-sans font-medium tracking-widest uppercase flex items-center gap-1.5 ${
            isDark ? 'text-neutral-400' : 'text-neutral-500'
          }`}
        >
          <Palette size={13} className="text-[#D71920]" strokeWidth={2} />
          <span>IDENTITY</span>
        </span>
        <ArrowUpRight
          size={15}
          className="text-neutral-400 group-hover:text-[#D71920] transition-colors"
        />
      </div>

      {/* 4 Color Palette Circles */}
      <div className="grid grid-cols-4 gap-2 my-auto w-full items-center justify-center">
        {swatches.map((s) => (
          <div key={s.hex} className="flex flex-col items-center gap-1">
            <div
              className={`w-9 h-9 rounded-full border border-black/15 dark:border-white/20 shadow-sm ${s.bg}`}
              title={`${s.name} (${s.hex})`}
            />
            <span className="text-[8px] font-mono leading-none opacity-60">
              {s.name}
            </span>
          </div>
        ))}
      </div>

      <div className="w-full flex items-center justify-between text-[10px] font-mono">
        <span className={isDark ? 'text-neutral-400' : 'text-neutral-500'}>PALETTE V2</span>
        <span className="text-[#D71920] font-bold">SPECS →</span>
      </div>
    </motion.button>
  );
};

export default WidgetIdentity;
