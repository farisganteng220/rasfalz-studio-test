import React from 'react';
import { motion } from 'framer-motion';
import { LayoutGrid, Layers, MessageSquare, Sliders } from 'lucide-react';
import { useDeviceStore } from '../../store/useDeviceStore';
import { useTranslation } from '../../i18n';

export interface MobileDockProps {
  onOpenApp?: (appId: string) => void;
  onOpenDrawer?: () => void;
  className?: string;
}

export const MobileDock: React.FC<MobileDockProps> = ({
  onOpenApp,
  onOpenDrawer,
  className = '',
}) => {
  const { t } = useTranslation();
  const { setDrawerOpen, playHapticClick } = useDeviceStore();

  const handleOpenLauncher = () => {
    playHapticClick?.();
    if (onOpenDrawer) {
      onOpenDrawer();
    } else {
      setDrawerOpen(true);
    }
  };

  const handleTriggerApp = (appId: string) => {
    playHapticClick?.();
    onOpenApp?.(appId);
  };

  return (
    <div
      className={`w-full flex flex-col items-center select-none ${className}`.trim()}
      role="navigation"
      aria-label={t('dock.nav_label')}
    >
      {/* Floating 4-Icon Dock: h-16 w-full bg-neutral-950/80 backdrop-blur-2xl border border-white/10 rounded-[15px] px-4 flex items-center justify-around shadow-2xl shadow-black */}
      <div className="h-16 w-full bg-white/80 dark:bg-neutral-950/80 backdrop-blur-2xl border border-black/10 dark:border-white/10 rounded-[15px] px-4 flex items-center justify-around shadow-2xl shadow-black/10 dark:shadow-black">
        {/* 1. Launcher / Drawer */}
        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={handleOpenLauncher}
          className="min-w-[48px] min-h-[48px] w-12 h-12 rounded-[15px] flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white active:bg-black/10 dark:active:bg-white/10 transition-colors cursor-pointer outline-none"
          title={t('dock.launcher_title')}
          aria-label={t('dock.open_drawer_hint')}
        >
          <LayoutGrid size={22} strokeWidth={1.75} />
        </motion.button>

        {/* 2. Selected Works (Layers) */}
        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={() => handleTriggerApp('portfolio')}
          className="min-w-[48px] min-h-[48px] w-12 h-12 rounded-[15px] flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white active:bg-black/10 dark:active:bg-white/10 transition-colors cursor-pointer outline-none"
          title={t('dock.app_portfolio')}
          aria-label={t('dock.open_app', { name: t('dock.app_portfolio') })}
        >
          <Layers size={22} strokeWidth={1.75} />
        </motion.button>

        {/* 3. Community Hub (MessageSquare) */}
        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={() => handleTriggerApp('community')}
          className="min-w-[48px] min-h-[48px] w-12 h-12 rounded-[15px] flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white active:bg-black/10 dark:active:bg-white/10 transition-colors cursor-pointer outline-none"
          title={t('dock.app_community')}
          aria-label={t('dock.open_app', { name: t('dock.app_community') })}
        >
          <MessageSquare size={22} strokeWidth={1.75} />
        </motion.button>

        {/* 4. Preferences / Settings (Sliders) */}
        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={() => handleTriggerApp('settings')}
          className="min-w-[48px] min-h-[48px] w-12 h-12 rounded-[15px] flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white active:bg-black/10 dark:active:bg-white/10 transition-colors cursor-pointer outline-none"
          title={t('dock.app_settings')}
          aria-label={t('dock.open_app', { name: t('dock.app_settings') })}
        >
          <Sliders size={22} strokeWidth={1.75} />
        </motion.button>
      </div>

      {/* iOS Home Indicator Bar */}
      <div className="pt-2 flex justify-center">
        <div className="w-[120px] h-1 rounded-full bg-neutral-300 dark:bg-neutral-800" />
      </div>
    </div>
  );
};

export default MobileDock;
