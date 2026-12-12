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

  const surface = 'bg-neutral-100 dark:bg-white/[0.05] border border-black/[0.04] dark:border-white/[0.06]';

  return (
    <div className="w-full flex flex-col gap-2 select-none pt-1">
      {/* Footer Main Row */}
      <div className="w-full flex items-center justify-between gap-2">
        {/* Left: Active App Pill */}
        <button
          type="button"
          onClick={() => setShowActiveApps(true)}
          className={`h-9 px-3 rounded-full ${surface} flex items-center gap-1.5 text-[#121312] dark:text-[#EEF1EE] hover:bg-neutral-200/70 dark:hover:bg-white/[0.08] active:scale-95 transition-all cursor-pointer`}
          aria-label={t('quick_settings.active_app_count')}
        >
          <Info size={13} className="text-[#121312]/45 dark:text-[#EEF1EE]/45" />
          <span className="text-[11px] font-medium tracking-tight">{t('quick_settings.active_app_count')}</span>
        </button>

        {/* Right: Language, Settings & Power */}
        <div className="flex items-center gap-2">
          <LanguageToggle size="sm" />

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t('quick_settings.open_settings')}
            className={`w-9 h-9 rounded-full ${surface} text-[#121312]/60 dark:text-[#EEF1EE]/60 flex items-center justify-center hover:bg-neutral-200/70 dark:hover:bg-white/[0.08] active:scale-95 transition-all cursor-pointer`}
          >
            <Settings size={16} strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => setShowPowerMenu(true)}
            aria-label={t('quick_settings.power_menu')}
            className={`w-9 h-9 rounded-full ${surface} text-[#E5202A] flex items-center justify-center hover:bg-neutral-200/70 dark:hover:bg-white/[0.08] active:scale-95 transition-all cursor-pointer`}
          >
            <Power size={16} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Home gesture indicator */}
      <div className="w-full flex justify-center py-1">
        <div className="w-[112px] h-1 rounded-full bg-black/25 dark:bg-white/60" />
      </div>

      {/* Modal: Active Apps */}
      <AnimatePresence>
        {showActiveApps && (
          <div className="app-viewport z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowActiveApps(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              className="relative z-10 w-full max-w-xs bg-white dark:bg-[#181A19] text-[#121312] dark:text-[#EEF1EE] rounded-[18px] p-4 border border-black/[0.06] dark:border-white/[0.08] shadow-2xl flex flex-col gap-3"
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-black/[0.06] dark:border-white/[0.08]">
                <span className="text-[11px] font-medium tracking-tight text-[#121312]/60 dark:text-[#EEF1EE]/60">
                  {t('quick_settings.active_apps_title')}
                </span>
                <button
                  onClick={() => setShowActiveApps(false)}
                  className="w-7 h-7 rounded-full bg-black/[0.05] dark:bg-white/[0.07] flex items-center justify-center text-[#121312]/50 dark:text-[#EEF1EE]/50 hover:text-[#121312] dark:hover:text-[#EEF1EE] cursor-pointer"
                >
                  <X size={13} />
                </button>
              </div>

              <div className={`flex items-center gap-3 p-3 rounded-[14px] ${surface}`}>
                <div className="w-8 h-8 rounded-[10px] bg-black/[0.06] dark:bg-white/[0.08] flex items-center justify-center font-mono font-bold text-[10px] text-[#121312] dark:text-[#EEF1EE]">
                  RS
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[12px] font-medium truncate">Rasfalz Studio OS</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400">{t('quick_settings.active_apps_running')}</span>
                </div>
              </div>

              <button
                onClick={() => setShowActiveApps(false)}
                className="w-full py-2.5 rounded-[12px] bg-[#121312] text-white dark:bg-[#EEF1EE] dark:text-[#121312] text-[12px] font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                {t('common.done')}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Power */}
      <AnimatePresence>
        {showPowerMenu && (
          <div className="app-viewport z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPowerMenu(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              className="relative z-10 w-full max-w-xs bg-white dark:bg-[#181A19] text-[#121312] dark:text-[#EEF1EE] rounded-[18px] p-4 border border-black/[0.06] dark:border-white/[0.08] shadow-2xl flex flex-col gap-3"
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-black/[0.06] dark:border-white/[0.08]">
                <span className="text-[11px] font-medium tracking-tight text-[#121312]/60 dark:text-[#EEF1EE]/60">
                  {t('quick_settings.power_menu_title')}
                </span>
                <button
                  onClick={() => setShowPowerMenu(false)}
                  className="w-7 h-7 rounded-full bg-black/[0.05] dark:bg-white/[0.07] flex items-center justify-center text-[#121312]/50 dark:text-[#EEF1EE]/50 hover:text-[#121312] dark:hover:text-[#EEF1EE] cursor-pointer"
                >
                  <X size={13} />
                </button>
              </div>

              <p className="text-[11px] text-[#121312]/45 dark:text-[#EEF1EE]/45 leading-relaxed">
                {t('quick_settings.power_menu_desc')}
              </p>

              <div className="flex flex-col gap-2">
                <button
                  onClick={handleRestart}
                  className={`w-full py-2.5 px-3 rounded-[12px] ${surface} text-[12px] font-medium flex items-center justify-center gap-2 hover:bg-neutral-200/70 dark:hover:bg-white/[0.08] active:scale-[0.98] transition-all cursor-pointer`}
                >
                  <RotateCw size={14} strokeWidth={2} />
                  <span>{t('quick_settings.power_restart_ui')}</span>
                </button>

                <button
                  onClick={() => {
                    setShowPowerMenu(false);
                    onClosePanel?.();
                  }}
                  className="w-full py-2.5 px-3 rounded-[12px] bg-[#121312] dark:bg-[#EEF1EE] text-white dark:text-[#121312] text-[12px] font-medium flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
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
