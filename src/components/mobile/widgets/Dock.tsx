import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { HeartHandshake, Share2, PlayCircle, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';
import { useTranslation } from '../../../i18n';

export interface DockProps {
  onSearchClick?: () => void;
  className?: string;
}

export const Dock: React.FC<DockProps> = ({ onSearchClick, className = '' }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { playHapticClick, setDrawerOpen } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const dockItems = useMemo(() => [
    {
      id: 'donation',
      name: t('dock.app_donation'),
      icon: HeartHandshake,
      action: () => navigate('/donation'),
    },
    {
      id: 'social',
      name: t('dock.app_social'),
      icon: Share2,
      action: () => navigate('/social'),
    },
    {
      id: 'music',
      name: t('dock.app_music'),
      icon: PlayCircle,
      action: () => navigate('/music'),
    },
    {
      id: 'search',
      name: t('dock.app_search'),
      icon: Search,
      action: () => {
        if (onSearchClick) onSearchClick();
        else setDrawerOpen(true);
      },
    },
  ], [navigate, onSearchClick, setDrawerOpen, t]);

  return (
    <nav
      aria-label={t('dock.nav_label')}
      className={`w-full flex flex-col items-center select-none pt-1 pb-[env(safe-area-inset-bottom,12px)] ${className}`.trim()}
    >
      {/* 4 Cream Circles Container */}
      <div className="w-full max-w-[400px] px-5 flex items-center justify-between">
        {dockItems.map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              onClick={() => {
                playHapticClick?.();
                item.action();
              }}
              aria-label={item.name}
              className={`w-14 h-14 min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] ${
                isDark
                  ? 'bg-[#1C1C1C]/96 text-[#F2F2F2] border border-white/5'
                  : 'bg-[#F7F0EE]/96 text-[#111111] border border-black/[0.04]'
              }`}
              style={{
                boxShadow: isDark
                  ? '0 2px 8px rgba(0, 0, 0, 0.35)'
                  : '0 2px 8px rgba(0, 0, 0, 0.08)',
              }}
            >
              <Icon size={22} strokeWidth={1.75} />
            </motion.button>
          );
        })}
      </div>

      {/* Thin Gesture Bar Pill at Bottom */}
      <div className="pt-2.5 flex justify-center w-full" aria-hidden="true">
        <div
          className={`w-28 h-1 rounded-full transition-colors ${
            isDark ? 'bg-neutral-600' : 'bg-neutral-400'
          }`}
        />
      </div>
    </nav>
  );
};

export default Dock;
