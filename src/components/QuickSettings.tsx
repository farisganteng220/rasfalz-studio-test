import React, { useState } from 'react';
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
} from 'lucide-react';
import { useWindowStore } from '../store/useWindowStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAudioStore } from '../store/useAudioStore';
import { useDeviceStore } from '../store/useDeviceStore';
import { useTranslation } from '../i18n';
import { LanguageToggle } from './common/LanguageToggle';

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

  const [brightness, setBrightness] = useState(90);

  if (!isQuickSettingsOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 pointer-events-auto">
        {/* Transparent backdrop to click and close without obscuring workspace */}
        <div
          className="fixed inset-0 bg-black/25 backdrop-blur-[2px] transition-opacity"
          onClick={() => toggleQuickSettings(false)}
        />

        {/* Anchored Control Center Panel (Top-Right, Desktop/Tablet Optimized) */}
        <motion.div
          initial={{ opacity: 0, y: -14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -14, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          className="fixed top-10 right-4 sm:right-6 z-50 w-[380px] max-w-[calc(100vw-32px)] rounded-[15px] bg-white/95 dark:bg-[#121315]/95 backdrop-blur-2xl border border-black/10 dark:border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.15)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)] text-[#121312] dark:text-white p-4 select-none flex flex-col gap-3 font-sans overflow-hidden transition-colors duration-200"
          role="dialog"
          aria-modal="true"
          aria-label={t('quick_settings.title')}
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between pb-2 border-b border-black/10 dark:border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-xs font-bold tracking-wider text-[#121312] dark:text-white uppercase">
                {t('quick_settings.title')}
              </span>
              <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400 tracking-tight">
                {t('quick_settings.version')}
              </span>
            </div>

            <button
              onClick={() => toggleQuickSettings(false)}
              className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/15 text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white flex items-center justify-center transition-colors focus:outline-none cursor-pointer"
              aria-label={t('quick_settings.close_btn')}
            >
              <X size={14} />
            </button>
          </div>

          {/* Primary Connectivity: Wi-Fi Network Card */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={toggleWifi}
            className={`w-full p-3 rounded-[15px] flex items-center justify-between transition-all text-left shadow-sm border focus:outline-none ${
              isOnline && isWifiOn
                ? 'bg-[#121312] text-white dark:bg-white dark:text-black border-transparent shadow-md'
                : 'bg-neutral-100 text-neutral-500 dark:bg-[#1E1F23] dark:text-neutral-400 border-black/5 dark:border-white/5 hover:bg-neutral-200 dark:hover:bg-white/10'
            }`}
          >
            <div className="flex items-center gap-3 truncate">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isOnline && isWifiOn
                    ? 'bg-white text-black dark:bg-black dark:text-white'
                    : 'bg-black/10 text-neutral-700 dark:bg-white/10 dark:text-neutral-300'
                }`}
              >
                {isOnline && isWifiOn ? <Wifi size={17} /> : <WifiOff size={17} />}
              </div>
              <div className="truncate">
                <span className="text-xs font-bold block leading-tight truncate">
                  {t('quick_settings.wifi_title')}
                </span>
                <span className="text-[11px] opacity-80 truncate block font-mono">
                  {!isOnline ? t('common.offline') : isWifiOn ? (networkType === 'ethernet' ? t('status_bar.wifi_ethernet') : t('quick_settings.wifi_status_on')) : t('quick_settings.wifi_status_off')}
                </span>
              </div>
            </div>

            <div className="pr-1">
              <span
                className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider uppercase ${
                  isOnline && isWifiOn
                    ? 'bg-white/20 text-white dark:bg-black/10 dark:text-black'
                    : 'bg-black/10 text-neutral-600 dark:bg-white/10 dark:text-neutral-400'
                }`}
              >
                {!isOnline ? t('common.offline').toUpperCase() : isWifiOn ? t('quick_settings.wifi_active') : t('quick_settings.wifi_off')}
              </span>
            </div>
          </motion.button>

          {/* Secondary Quick Actions: Theme & System Settings (2-Column Grid) */}
          <div className="grid grid-cols-2 gap-2">
            {/* Theme Toggle (Dark / Light) */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-2.5 rounded-[15px] flex items-center gap-2.5 transition-all text-left border focus:outline-none cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#1E1F23] text-white border-white/10 hover:bg-white/10'
                  : 'bg-neutral-100 text-neutral-900 border-black/10 shadow-sm hover:bg-neutral-200'
              }`}
              title={t('quick_settings.theme_title')}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  theme === 'dark' ? 'bg-white/10 text-white' : 'bg-black text-white'
                }`}
              >
                {theme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
              </div>
              <div className="truncate">
                <span className="text-xs font-bold block leading-tight truncate">
                  {theme === 'dark' ? t('quick_settings.theme_dark') : t('quick_settings.theme_light')}
                </span>
                <span className="text-[10px] opacity-75 truncate block font-mono">
                  {t('quick_settings.theme_desc')}
                </span>
              </div>
            </motion.button>

            {/* System Preferences / Settings */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                openWindow('accessibility', t('apps.accessibility.name'));
                toggleQuickSettings(false);
              }}
              className="p-2.5 rounded-[15px] bg-neutral-100 dark:bg-[#1E1F23] hover:bg-neutral-200 dark:hover:bg-white/10 text-neutral-900 dark:text-neutral-200 border border-black/5 dark:border-white/5 flex items-center gap-2.5 transition-all text-left focus:outline-none cursor-pointer"
              title={t('quick_settings.settings_title')}
            >
              <div className="w-8 h-8 rounded-full bg-violet-500/20 text-violet-600 dark:text-violet-300 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
                <SlidersHorizontal size={15} />
              </div>
              <div className="truncate">
                <span className="text-xs font-bold block leading-tight truncate">
                  {t('quick_settings.settings_title')}
                </span>
                <span className="text-[10px] opacity-75 truncate block font-mono text-neutral-500 dark:text-neutral-400">
                  {t('quick_settings.settings_desc')}
                </span>
              </div>
            </motion.button>
          </div>

          {/* Language Switcher Bar */}
          <div className="p-2.5 rounded-[15px] bg-neutral-100 dark:bg-[#1C1D21] border border-black/5 dark:border-white/5 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-bold leading-tight text-neutral-900 dark:text-white">
                {t('quick_settings.language_title')}
              </span>
              <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400">
                {t('quick_settings.language_desc')}
              </span>
            </div>
            <LanguageToggle size="sm" />
          </div>

          {/* Precision Sliders: Display Brightness & Audio Volume */}
          <div className="space-y-2.5 p-3 rounded-[15px] bg-neutral-100 dark:bg-[#1C1D21] border border-black/5 dark:border-white/5">
            {/* Display Brightness Slider */}
            <div className="flex items-center gap-2.5">
              <Sun size={14} className="text-neutral-500 dark:text-neutral-400 flex-shrink-0" />
              <input
                type="range"
                min="20"
                max="100"
                value={brightness}
                onChange={(e) => setBrightness(parseInt(e.target.value))}
                className="flex-1 accent-[#E31B23] h-1.5 bg-black/15 dark:bg-white/15 rounded-[10px] cursor-pointer"
                aria-label={t('quick_settings.brightness_title')}
              />
              <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 w-7 text-right">
                {brightness}%
              </span>
            </div>

            {/* Audio Volume Slider */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={toggleMute}
                className="text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors focus:outline-none"
                title={t('quick_settings.mute_unmute')}
                aria-label={t('quick_settings.mute_unmute')}
              >
                {!isMuted && volume > 0 ? (
                  <Volume2 size={14} />
                ) : (
                  <VolumeX size={14} className="text-red-500" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="flex-1 accent-[#E31B23] h-1.5 bg-black/15 dark:bg-white/15 rounded-[10px] cursor-pointer"
                aria-label={t('quick_settings.sound_title')}
              />
              <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 w-7 text-right">
                {Math.round((isMuted ? 0 : volume) * 100)}%
              </span>
            </div>
          </div>

          {/* Media Player Compact Card */}
          <div className="p-2.5 rounded-[15px] bg-neutral-100 dark:bg-[#1C1D21] border border-black/5 dark:border-white/5 flex items-center justify-between gap-3 text-[#121312] dark:text-white">
            <div className="flex items-center gap-2.5 truncate">
              <div className="w-8 h-8 rounded-[10px] bg-black/10 dark:bg-white/10 flex items-center justify-center text-current flex-shrink-0">
                {isPlaying ? (
                  <div className="flex items-end gap-0.5 h-3">
                    <span className="w-0.5 h-2.5 bg-red-500 animate-pulse" />
                    <span className="w-0.5 h-3 bg-current animate-bounce" />
                    <span className="w-0.5 h-1.5 bg-red-500 animate-pulse" />
                  </div>
                ) : (
                  <Volume2 size={14} className="text-neutral-500 dark:text-neutral-400" />
                )}
              </div>
              <div className="truncate">
                <span className="text-xs font-bold text-[#121312] dark:text-white block truncate leading-tight">
                  {currentTrack ? currentTrack.title : 'Blood On Me'}
                </span>
                <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 block truncate leading-tight">
                  {currentTrack ? currentTrack.artist : 'Sampha - Process'}
                </span>
              </div>
            </div>

            <button
              onClick={togglePlay}
              className="w-8 h-8 rounded-full bg-[#121312] text-white dark:bg-white dark:text-black hover:opacity-90 flex items-center justify-center flex-shrink-0 transition-transform active:scale-90 shadow-sm"
              title={isPlaying ? t('quick_settings.pause') : t('quick_settings.play')}
              aria-label={isPlaying ? t('quick_settings.pause') : t('quick_settings.play')}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} className="ml-0.5" />}
            </button>
          </div>

          {/* Bottom Telemetry & Power Actions */}
          <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
            {/* Battery Status */}
            <div className="flex items-center gap-1.5" title={t('quick_settings.battery_status', { level: batteryLevel })}>
              {isBatteryCharging ? (
                <BatteryCharging size={14} className="text-emerald-500" />
              ) : (
                <Battery size={14} className={batteryLevel <= 20 ? 'text-amber-500' : 'text-emerald-500'} />
              )}
              <span>{batteryLevel}% • {isBatteryCharging ? t('quick_settings.charging') : (batteryLevel <= 20 ? t('quick_settings.low_battery') : t('quick_settings.discharging'))}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default QuickSettings;
