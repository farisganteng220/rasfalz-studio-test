import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, RotateCcw } from 'lucide-react';
import { useDeviceStore, MOBILE_DEFAULT_WALLPAPER } from '../../store/useDeviceStore';
import { useTranslation } from '../../i18n';
import { WallpaperPattern } from './home/WallpaperPattern';
import { getMobileWallpapers } from './home/MobileWallpaper';

/**
 * MobileWallpaperSheet
 * Lembar ganti wallpaper beranda smartphone: ringkas, minimalis, tanpa teks berlebih.
 */
export const MobileWallpaperSheet = () => {
  const { t } = useTranslation();
  const {
    isWallpaperSheetOpen,
    setWallpaperSheetOpen,
    wallpaper,
    setWallpaper,
    resetWallpaper,
    playHapticClick,
  } = useDeviceStore();

  const wallpapers = getMobileWallpapers();
  const isDefault = wallpaper === MOBILE_DEFAULT_WALLPAPER;
  const currentName = isDefault
    ? t('wallpaper_switcher.default')
    : wallpapers.find((w) => w.id === wallpaper)?.name || wallpaper;

  const close = () => {
    playHapticClick?.();
    setWallpaperSheetOpen(false);
  };

  const select = (id) => {
    playHapticClick?.();
    if (id === MOBILE_DEFAULT_WALLPAPER) resetWallpaper();
    else setWallpaper(id);
  };

  return (
    <AnimatePresence>
      {isWallpaperSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('wallpaper_switcher.title')}
          className="absolute inset-0 z-[60] flex items-end justify-center"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={close}
            className="absolute inset-0 bg-black/45 backdrop-blur-[8px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="relative z-10 w-full rounded-t-[22px] bg-[#F7F7F8] dark:bg-[#111312] text-[#121312] dark:text-[#EEF1EE] px-4 pt-2.5 pb-[max(env(safe-area-inset-bottom,0px),16px)] shadow-[0_-18px_50px_rgba(0,0,0,0.25)] flex flex-col gap-3 font-sans select-none transition-colors duration-200"
          >
            <div className="w-8 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto" />

            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-semibold tracking-tight">
                {t('wallpaper_switcher.title')}
                <span className="ml-1.5 font-normal text-[#121312]/40 dark:text-[#EEF1EE]/40">
                  {currentName}
                </span>
              </span>
              <button
                type="button"
                onClick={close}
                aria-label={t('common.close')}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#121312]/50 dark:text-[#EEF1EE]/50 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            {/* Default */}
            <button
              type="button"
              onClick={() => select(MOBILE_DEFAULT_WALLPAPER)}
              aria-pressed={isDefault}
              aria-label={t('wallpaper_switcher.default')}
              className={`w-full h-11 rounded-full px-2 pr-3 flex items-center gap-2.5 border transition-colors ${
                isDefault
                  ? 'border-transparent bg-[#121312] text-white dark:bg-[#EEF1EE] dark:text-[#121312]'
                  : 'border-black/[0.06] dark:border-white/[0.08] bg-black/[0.02] dark:bg-white/[0.03]'
              }`}
            >
              <span className="w-7 h-7 rounded-full overflow-hidden relative shrink-0 border border-black/10 dark:border-white/10 bg-[#F4F4F6] dark:bg-[#000000]">
                <WallpaperPattern opacity={0.5} />
              </span>
              <span className="flex items-center gap-1.5 text-[12px] font-medium tracking-tight flex-1 text-left">
                <RotateCcw size={11} />
                {t('wallpaper_switcher.default')}
              </span>
              {isDefault && <Check size={13} strokeWidth={2.5} />}
            </button>

            {/* Galeri */}
            <div className="grid grid-cols-4 gap-2">
              {wallpapers.map((item) => {
                const active = item.id === wallpaper;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => select(item.id)}
                    aria-pressed={active}
                    aria-label={item.name}
                    title={item.name}
                    className={`aspect-square rounded-[12px] overflow-hidden relative bg-neutral-200 dark:bg-neutral-900 transition-all duration-150 active:scale-95 ${
                      active
                        ? 'ring-2 ring-[#121312] dark:ring-[#EEF1EE]'
                        : 'border border-black/[0.06] dark:border-white/[0.08]'
                    }`}
                  >
                    <img
                      src={item.thumbnail || item.url}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center"
                    />
                    {active && (
                      <span className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-[#121312]/90 text-white dark:bg-[#EEF1EE]/95 dark:text-[#121312] flex items-center justify-center">
                        <Check size={8} strokeWidth={3.5} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default MobileWallpaperSheet;
