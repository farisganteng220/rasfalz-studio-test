import React, { useState } from 'react';
import { Info, Settings, Power, RotateCw, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LanguageToggle } from '../../common/LanguageToggle';
import { useTranslation } from '../../../i18n';

export const QSFooter = ({ onOpenSettings, onClosePanel }) => {
  const { t } = useTranslation();
  const [showActiveApps, setShowActiveApps] = useState(false);
  const [showPowerMenu, setShowPowerMenu] = useState(false);

  const handleRestart = () => {
    setShowPowerMenu(false);
    onClosePanel?.();
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return (
    <div className="w-full flex flex-col gap-3 select-none pt-2">
      {/* Footer Main Row */}
      <div className="w-full flex items-center justify-between">
        {/* Left: Active App Pill */}
        <button
          type="button"
          onClick={() => setShowActiveApps(true)}
          className="px-3.5 py-1.5 rounded-full border border-black/10 dark:border-white/15 bg-black/5 dark:bg-[#2C2C2E]/60 text-[#121312] dark:text-white flex items-center gap-2 text-xs font-sans hover:bg-black/10 dark:hover:bg-[#2C2C2E] active:scale-95 transition-all cursor-pointer"
          aria-label={t('quick_settings.active_app_count')}
        >
          <Info size={14} className="text-neutral-500 dark:text-neutral-400" />
          <span className="text-[11px] font-medium tracking-tight">{t('quick_settings.active_app_count')}</span>
        </button>

        {/* Right: Round Action Buttons (Language, Settings & Power) */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <LanguageToggle size="sm" />

          {/* Settings Button */}
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t('quick_settings.open_settings')}
            className="w-[42px] h-[42px] rounded-full bg-[#E5E5EA] text-[#121312] dark:bg-[#2C2C2E] dark:text-white flex items-center justify-center hover:bg-[#DCDCE0] dark:hover:bg-[#38383C] active:scale-95 transition-all cursor-pointer shadow-sm"
          >
            <Settings size={19} className="text-neutral-700 dark:text-neutral-200" />
          </button>

          {/* Power Button */}
          <button
            type="button"
            onClick={() => setShowPowerMenu(true)}
            aria-label={t('quick_settings.power_menu')}
            className="w-[42px] h-[42px] rounded-full bg-[#E5E5EA] text-[#E31B23] dark:bg-[#2C2C2E] flex items-center justify-center hover:bg-[#DCDCE0] dark:hover:bg-[#38383C] active:scale-95 transition-all cursor-pointer shadow-sm"
          >
            <Power size={19} className="text-[#E31B23]" />
          </button>
        </div>
      </div>

      {/* Thin Home Gesture Indicator Bar (~120px) */}
      <div className="w-full flex justify-center py-1">
        <div className="w-[120px] h-1 bg-black/40 dark:bg-white/70 rounded-full" />
      </div>

      {/* Modal: Active Apps Dialog */}
      <AnimatePresence>
        {showActiveApps && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowActiveApps(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-xs bg-white dark:bg-[#1C1C1E] text-neutral-900 dark:text-white rounded-[15px] p-5 border border-black/10 dark:border-white/10 shadow-2xl flex flex-col gap-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-black/10 dark:border-white/10">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                  {t('quick_settings.active_apps_title')}
                </span>
                <button
                  onClick={() => setShowActiveApps(false)}
                  className="w-6 h-6 rounded-full bg-neutral-100 dark:bg-[#2C2C2E] flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-[15px] bg-neutral-100 dark:bg-[#2C2C2E]">
                <div className="w-8 h-8 rounded-full bg-neutral-300 dark:bg-[#5A5A5E] flex items-center justify-center text-neutral-800 dark:text-white font-mono font-bold text-xs">
                  RS
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-white">Rasfalz Studio OS</span>
                  <span className="text-[10px] text-emerald-400 font-mono">{t('quick_settings.active_apps_running')}</span>
                </div>
              </div>

              <button
                onClick={() => setShowActiveApps(false)}
                className="w-full py-2.5 rounded-full bg-neutral-100 dark:bg-[#2C2C2E] text-neutral-800 dark:text-white text-xs font-medium hover:bg-neutral-200 dark:hover:bg-[#38383C] transition-colors"
              >
                {t('common.done')}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Power Dialog */}
      <AnimatePresence>
        {showPowerMenu && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPowerMenu(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative z-10 w-full max-w-xs bg-white dark:bg-[#1C1C1E] text-neutral-900 dark:text-white rounded-[15px] p-5 border border-black/10 dark:border-white/10 shadow-2xl flex flex-col gap-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-black/10 dark:border-white/10">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#E31B23]">
                  {t('quick_settings.power_menu_title')}
                </span>
                <button
                  onClick={() => setShowPowerMenu(false)}
                  className="w-6 h-6 rounded-full bg-neutral-100 dark:bg-[#2C2C2E] flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                >
                  <X size={14} />
                </button>
              </div>

              <p className="text-xs text-neutral-500 dark:text-[#9A9A9F]">
                {t('quick_settings.power_menu_desc')}
              </p>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  onClick={handleRestart}
                  className="w-full py-3 px-4 rounded-[15px] bg-neutral-100 dark:bg-[#2C2C2E] hover:bg-neutral-200 dark:hover:bg-[#38383C] text-xs font-medium text-neutral-800 dark:text-white flex items-center justify-center gap-2 active:scale-98 transition-all"
                >
                  <RotateCw size={15} className="text-neutral-700 dark:text-white" />
                  <span>{t('quick_settings.power_restart_ui')}</span>
                </button>

                <button
                  onClick={() => {
                    setShowPowerMenu(false);
                    onClosePanel?.();
                  }}
                  className="w-full py-3 px-4 rounded-[15px] bg-neutral-900 dark:bg-white text-white dark:text-[#111111] font-semibold text-xs flex items-center justify-center active:scale-98 transition-all"
                >
                  {t('quick_settings.power_close_qs')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QSFooter;
