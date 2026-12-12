import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowUpRight } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export interface WidgetShopProps {
  className?: string;
  onClick?: () => void;
}

export const WidgetShop: React.FC<WidgetShopProps> = ({ className = '', onClick }) => {
  const navigate = useNavigate();
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const handleClick = () => {
    playHapticClick?.();
    if (onClick) {
      onClick();
    } else {
      navigate('/shop');
    }
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      onClick={handleClick}
      aria-label="Toko Studio: Aset Nothing OS Widget Kit V2. Ketuk untuk membuka toko."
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
          <ShoppingBag size={13} className="text-[#D71920]" strokeWidth={2} />
          <span>SHOP</span>
        </span>
        <ArrowUpRight
          size={15}
          className="text-neutral-400 group-hover:text-[#D71920] transition-colors"
        />
      </div>

      <div className="my-auto">
        <span className="text-[10px] font-mono uppercase text-[#D71920] font-bold tracking-wider">
          FEATURED ITEM
        </span>
        <h4 className="text-sm font-semibold tracking-tight mt-0.5 line-clamp-2">
          Nothing OS Icon & Widget Kit
        </h4>
        <p
          className={`text-[11px] font-mono mt-1 ${
            isDark ? 'text-neutral-400' : 'text-neutral-500'
          }`}
        >
          $18.00 USD
        </p>
      </div>

      <div className="w-full flex items-center justify-between text-[10px] font-mono">
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
          INSTANT DL
        </span>
        <span className="text-[#D71920] font-bold">EXPLORE →</span>
      </div>
    </motion.button>
  );
};

export default WidgetShop;
