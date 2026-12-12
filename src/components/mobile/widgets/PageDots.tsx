import React from 'react';
import { motion } from 'framer-motion';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export interface PageDotsProps {
  currentPage: number;
  total?: number;
  onSelectPage: (page: number) => void;
  className?: string;
}

export const PageDots: React.FC<PageDotsProps> = ({
  currentPage,
  total = 2,
  onSelectPage,
  className = '',
}) => {
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  return (
    <div
      role="tablist"
      aria-label="Halaman Beranda"
      className={`flex items-center justify-center gap-2.5 py-1 select-none ${className}`.trim()}
    >
      {Array.from({ length: total }).map((_, idx) => {
        const isActive = currentPage === idx;
        return (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`Halaman ${idx + 1}`}
            onClick={() => {
              playHapticClick?.();
              onSelectPage(idx);
            }}
            className="p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] rounded-full"
          >
            <motion.div
              animate={{
                scale: isActive ? 1.25 : 1,
                opacity: isActive ? 1 : 0.45,
              }}
              transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              className={`w-2 h-2 rounded-full transition-colors ${
                isActive
                  ? isDark
                    ? 'bg-[#F2F2F2]'
                    : 'bg-[#111111]'
                  : isDark
                  ? 'bg-neutral-600'
                  : 'bg-[#A09A97]'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};

export default PageDots;
