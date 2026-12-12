import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wifi,
  WifiOff,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  X,
  Play,
  Pause,
  Battery,
  BatteryCharging,
  SlidersHorizontal,
  Music2,
} from 'lucide-react';
import { useWindowStore } from '../store/useWindowStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAudioStore } from '../store/useAudioStore';
import { useDeviceStore } from '../store/useDeviceStore';
import { useTranslation } from '../i18n';
import { LanguageToggle } from './common/LanguageToggle';

/**
 * Quick Settings (Desktop/Tablet)
 * Gaya minimalis: satu jenis permukaan, satu aksen merah, ikon tenang.
 * Semua fungsi lama dipertahankan.
 */
export const QuickSettings: React.FC = () => {
  const { t } = useTranslation();
  const {
    isQuickSettingsOpen,
    toggleQuickSettings,
    openWindow,
  } = useWindowStore();
  const { theme, setTheme } = useSettingsStore();
  const { volume, setVolume, isMuted, toggleMute, currentTrack, isPlaying, togglePlay } = useAudioStore();
  const { isWifiOn, toggleWifi, batteryLevel, isBatteryCharging, isOnline, networkType } = useDeviceStore();

  if (!isQuickSettingsOpen) return null;

  const wifiActive = isOnline && isWifiOn;
  const wifiStatus = !isOnline
    ? t('common.offline')
    : isWifiOn
      ? (networkType === 'ethernet' ? t('status_bar.wifi_ethernet') : t('quick_settings.wifi_status_on'))
      : t('quick_settings.wifi_status_off');

  const surface = 'bg-neutral-100 dark:bg-white/[0.05] border border-black/[0.04] dark:border-white/[0.05]';
  const slider = 'flex-1 h-3 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-runnable-track]:h-[3px] [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-black/[0.12] dark:[&::-webkit-slider-runnable-track]:bg-white/[0.15] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:-mt-[4.5px] [&::-webkit-slider-thumb]:bg-[#121312] dark:[&::-webkit-slider-thumb]:bg-[#EEF1EE] [&::-moz-range-track]:h-[3px] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-black/[0.12] dark:[&::-moz-range-track]:bg-white/[0.15] [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#121312] dark:[&::-moz-range-thumb]:bg-[#EEF1EE]';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 pointer-events-auto">
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-[2px] transition-opacity"
          onClick={() => toggleQuickSettings(false)}
        />

        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className="fixed top-10 right-4 sm:right-6 z-50 w-[352px] max-w-[calc(100vw-32px)] rounded-[20px] bg-white/95 dark:bg-[#111312]/95 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.08] shadow-[0_18px_50px_rgba(0,0,0,0.14)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.65)] text-[#121312] dark:text-[#EEF1EE] p-3.5 select-none flex flex-col gap-2.5 font-sans overflow-hidden transition-colors duration-200"
          role="dialog"
          aria-modal="true"
          aria-label={t('quick_settings.title')}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-0.5 pb-1">
            <span className="text-[13px] font-semibold tracking-tight">
              {t('quick_settings.title')}
            </span>
            <button
              onClick={() => toggleQuickSettings(false)}
              className="w-7 h-7 rounded-full text-[#121312]/45 dark:text-[#EEF1EE]/45 hover:text-[#121312] dark:hover:text-[#EEF1EE] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors focus:outline-none cursor-pointer"
              aria-label={t('quick_settings.close_btn')}
            >
              <X size={15} strokeWidth={2} />
            </button>
          </div>

          {/* Wi-Fi */}
          <button
            onClick={toggleWifi}
            aria-pressed={wifiActive}
            className={`w-full p-3 rounded-[14px] ${surface} flex items-center justify-between gap-3 text-left transition-colors hover:bg-neutral-200/70 dark:hover:bg-white/[0.08] focus:outline-none cursor-pointer`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <div className={`w-8 h-8 rounded-[10px] flex items-center justify-center flex-shrink-0 bg-black/[0.06] dark:bg-white/[0.08] ${
                wifiActive ? 'text-[#121312] dark:text-[#EEF1EE]' : 'text-[#121312]/40 dark:text-[#EEF1EE]/40'
              }`}>
                {wifiActive ? <Wifi size={15} strokeWidth={2} /> : <WifiOff size={15} strokeWidth={2} />}
              </div>
              <div className="truncate">
                <span className="text-[12px] font-medium block leading-tight truncate">
                  {t('quick_settings.wifi_title')}
                </span>
                <span className="text-[10.5px] text-[#121312]/45 dark:text-[#EEF1EE]/45 block truncate leading-tight mt-0.5">
                  {wifiStatus}
                </span>
              </div>
            </div>

            {/* Switch */}
            <span className={`w-[34px] h-[20px] rounded-full p-[2px] flex items-center flex-shrink-0 transition-colors ${
              wifiActive ? 'bg-[#121312] dark:bg-[#EEF1EE] justify-end' : 'bg-black/[0.12] dark:bg-white/[0.15] justify-start'
            }`}>
              <span className="w-4 h-4 rounded-full bg-white dark:bg-[#2A2C2B] block" />
            </span>
          </button>

          {/* Theme & Settings */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-2.5 rounded-[14px] ${surface} flex items-center gap-2.5 text-left transition-colors hover:bg-neutral-200/70 dark:hover:bg-white/[0.08] focus:outline-none cursor-pointer`}
              title={t('quick_settings.theme_title')}
            >
              <div className="w-7 h-7 rounded-[9px] bg-black/[0.06] dark:bg-white/[0.08] flex items-center justify-center flex-shrink-0">
                {theme === 'dark' ? <Moon size={14} strokeWidth={2} /> : <Sun size={14} strokeWidth={2} />}
              </div>
              <span className="text-[12px] font-medium truncate">
                {theme === 'dark' ? t('quick_settings.theme_dark') : t('quick_settings.theme_light')}
              </span>
            </button>

            <button
              onClick={() => {
                openWindow('accessibility', t('apps.accessibility.name'));
                toggleQuickSettings(false);
              }}
              className={`p-2.5 rounded-[14px] ${surface} flex items-center gap-2.5 text-left transition-colors hover:bg-neutral-200/70 dark:hover:bg-white/[0.08] focus:outline-none cursor-pointer`}
              title={t('quick_settings.settings_title')}
            >
              <div className="w-7 h-7 rounded-[9px] bg-black/[0.06] dark:bg-white/[0.08] flex items-center justify-center flex-shrink-0">
                <SlidersHorizontal size={14} strokeWidth={2} />
              </div>
              <span className="text-[12px] font-medium truncate">
                {t('quick_settings.settings_title')}
              </span>
            </button>
          </div>

          {/* Volume */}
          <div className={`p-3 rounded-[14px] ${surface}`}>
            <div className="flex items-center gap-2.5">
              <button
                onClick={toggleMute}
                className="text-[#121312]/45 dark:text-[#EEF1EE]/45 hover:text-[#121312] dark:hover:text-[#EEF1EE] transition-colors focus:outline-none flex-shrink-0 cursor-pointer"
                title={t('quick_settings.mute_unmute')}
                aria-label={t('quick_settings.mute_unmute')}
              >
                {!isMuted && volume > 0 ? (
                  <Volume2 size={14} strokeWidth={2} />
                ) : (
                  <VolumeX size={14} strokeWidth={2} />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className={slider}
                aria-label={t('quick_settings.sound_title')}
              />
              <span className="text-[10px] font-mono text-[#121312]/45 dark:text-[#EEF1EE]/45 w-7 text-right">
                {Math.round((isMuted ? 0 : volume) * 100)}%
              </span>
            </div>
          </div>

          {/* Media */}
          <div className={`p-2.5 rounded-[14px] ${surface} flex items-center justify-between gap-3`}>
            <div className="flex items-center gap-2.5 truncate">
              <div className="w-8 h-8 rounded-[10px] bg-black/[0.06] dark:bg-white/[0.08] flex items-center justify-center flex-shrink-0">
                {isPlaying ? (
                  <div className="flex items-end gap-[2px] h-3">
                    <span className="w-[2px] h-2 rounded-full bg-[#FF2D2D] animate-pulse" />
                    <span className="w-[2px] h-3 rounded-full bg-[#121312] dark:bg-[#EEF1EE] animate-pulse" />
                    <span className="w-[2px] h-1.5 rounded-full bg-[#FF2D2D] animate-pulse" />
                  </div>
                ) : (
                  <Music2 size={14} strokeWidth={2} className="text-[#121312]/45 dark:text-[#EEF1EE]/45" />
                )}
              </div>
              <div className="truncate">
                <span className="text-[11.5px] font-medium block truncate leading-tight">
                  {currentTrack ? currentTrack.title : 'Blood On Me'}
                </span>
                <span className="text-[10px] text-[#121312]/45 dark:text-[#EEF1EE]/45 block truncate leading-tight mt-0.5">
                  {currentTrack ? currentTrack.artist : 'Sampha - Process'}
                </span>
              </div>
            </div>

            <button
              onClick={togglePlay}
              className="w-8 h-8 rounded-full bg-[#121312] text-white dark:bg-[#EEF1EE] dark:text-[#121312] hover:opacity-90 flex items-center justify-center flex-shrink-0 transition-transform active:scale-90"
              title={isPlaying ? t('quick_settings.pause') : t('quick_settings.play')}
              aria-label={isPlaying ? t('quick_settings.pause') : t('quick_settings.play')}
            >
              {isPlaying ? <Pause size={13} strokeWidth={2.2} /> : <Play size={13} strokeWidth={2.2} className="ml-0.5" />}
            </button>
          </div>

          {/* Language */}
          <div className={`p-2.5 pl-3 rounded-[14px] ${surface} flex items-center justify-between gap-3`}>
            <div className="flex flex-col">
              <span className="text-[11.5px] font-medium leading-tight">
                {t('quick_settings.language_title')}
              </span>
              <span className="text-[10px] text-[#121312]/45 dark:text-[#EEF1EE]/45 mt-0.5">
                {t('quick_settings.language_desc')}
              </span>
            </div>
            <LanguageToggle size="sm" />
          </div>

          {/* Battery */}
          <div className="flex items-center gap-1.5 px-0.5 pt-0.5 text-[10.5px] text-[#121312]/45 dark:text-[#EEF1EE]/45" title={t('quick_settings.battery_status', { level: batteryLevel })}>
            {isBatteryCharging ? (
              <BatteryCharging size={13} strokeWidth={2} />
            ) : (
              <Battery size={13} strokeWidth={2} />
            )}
            <span>
              {batteryLevel}% • {isBatteryCharging ? t('quick_settings.charging') : (batteryLevel <= 20 ? t('quick_settings.low_battery') : t('quick_settings.discharging'))}
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default QuickSettings;
