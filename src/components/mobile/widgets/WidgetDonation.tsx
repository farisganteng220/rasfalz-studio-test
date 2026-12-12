import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowUpRight } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export interface WidgetDonationProps {
  className?: string;
  onClick?: () => void;
}

export const WidgetDonation: React.FC<WidgetDonationProps> = ({ className = '', onClick }) => {
  const navigate = useNavigate();
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const handleClick = () => {
    playHapticClick?.();
    if (onClick) {
      onClick();
    } else {
      navigate('/donation');
    }
  };

  const currentGoal = 72; // 72%

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      onClick={handleClick}
      aria-label="Donasi Studio: Progres donasi 72 persen. Ketuk untuk mendukung karya independen."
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
          <Heart size={13} className="text-[#D71920]" strokeWidth={2} />
          <span>SUPPORT</span>
        </span>
        <ArrowUpRight
          size={15}
          className="text-neutral-400 group-hover:text-[#D71920] transition-colors"
        />
      </div>

      <div className="my-auto">
        <div
          className="font-bold text-[clamp(28px,7vw,36px)] leading-none text-[#D71920] tabular-nums"
          style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}
        >
          {currentGoal}%
        </div>
        <p
          className={`text-[11px] font-sans font-medium tracking-tight mt-1 ${
            isDark ? 'text-neutral-300' : 'text-neutral-700'
          }`}
        >
          Community Server Fund
        </p>
      </div>

      {/* Red Progress Bar on Track */}
      <div className="w-full space-y-1.5">
        <div
          className={`w-full h-2 rounded-full overflow-hidden ${
            isDark ? 'bg-[#2A2A2A]' : 'bg-[#D9D2CF]'
          }`}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${currentGoal}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full bg-[#D71920]"
          />
        </div>
        <div className="flex justify-between items-center text-[9px] font-mono opacity-60">
          <span>TARGET 100%</span>
          <span>$720 / $1000</span>
        </div>
      </div>
    </motion.button>
  );
};

export default WidgetDonation;
