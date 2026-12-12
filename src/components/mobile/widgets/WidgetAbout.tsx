import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User, ArrowUpRight } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export interface WidgetAboutProps {
  className?: string;
  onClick?: () => void;
}

export const WidgetAbout: React.FC<WidgetAboutProps> = ({ className = '', onClick }) => {
  const navigate = useNavigate();
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const handleClick = () => {
    playHapticClick?.();
    if (onClick) {
      onClick();
    } else {
      navigate('/profile');
    }
  };

  const avatarUrl =
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80';

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      onClick={handleClick}
      aria-label="Tentang Saya: Rasfalz, Lead UI/UX Engineer. Ketuk untuk membuka profil lengkap."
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
          <User size={13} className="text-[#D71920]" strokeWidth={2} />
          <span>ABOUT ME</span>
        </span>
        <ArrowUpRight
          size={15}
          className="text-neutral-400 group-hover:text-[#D71920] transition-colors"
        />
      </div>

      <div className="flex items-center gap-3 my-auto">
        <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-[#D71920] shadow-sm">
          <img
            src={avatarUrl}
            alt="Rasfalz"
            className="w-full h-full object-cover grayscale contrast-125"
          />
        </div>
        <div className="truncate">
          <h4 className="text-sm font-bold tracking-tight truncate font-sans">
            Rasfalz
          </h4>
          <p
            className={`text-[11px] font-mono truncate ${
              isDark ? 'text-neutral-400' : 'text-neutral-500'
            }`}
          >
            Lead UI/UX Engineer
          </p>
        </div>
      </div>

      <div className="w-full flex items-center justify-between text-[10px] font-mono">
        <span className={isDark ? 'text-neutral-400' : 'text-neutral-500'}>
          STUDIO ATELIER
        </span>
        <span className="text-[#D71920] font-bold">BIO →</span>
      </div>
    </motion.button>
  );
};

export default WidgetAbout;
