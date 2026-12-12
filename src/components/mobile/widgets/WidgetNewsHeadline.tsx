import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Newspaper, ArrowUpRight } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export interface WidgetNewsHeadlineProps {
  className?: string;
  onClick?: () => void;
}

export const WidgetNewsHeadline: React.FC<WidgetNewsHeadlineProps> = ({ className = '', onClick }) => {
  const navigate = useNavigate();
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const handleClick = () => {
    playHapticClick?.();
    if (onClick) {
      onClick();
    } else {
      navigate('/news');
    }
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      onClick={handleClick}
      aria-label="Berita Terbaru: DISPATCH: NOTHING OS V2.5 REDESIGN NOTES. Ketuk untuk membaca artikel."
      className={`col-span-4 row-span-1 w-full rounded-full px-5 py-2.5 flex items-center justify-between select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] ${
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
      <div className="flex items-center gap-2.5 truncate pr-2">
        <Newspaper size={16} className="text-[#D71920] shrink-0" strokeWidth={2} />
        <span
          className="font-bold text-xs sm:text-sm tracking-wide truncate"
          style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}
        >
          DISPATCH: NOTHING OS V2.5 REDESIGN
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#D71920]/10 text-[#D71920] font-bold">
          NEW
        </span>
        <ArrowUpRight size={15} className="text-neutral-400" />
      </div>
    </motion.button>
  );
};

export default WidgetNewsHeadline;
