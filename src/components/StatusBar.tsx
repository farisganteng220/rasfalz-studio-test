import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Battery, BatteryCharging, Cast, Bell, Sliders, Moon, Sun, Zap } from 'lucide-react';
import { useWindowStore } from '../store/useWindowStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useDeviceStore } from '../store/useDeviceStore';
import { WallpaperTrigger } from './WallpaperSwitcher';
import { LanguageToggle } from './common/LanguageToggle';
import { useTranslation } from '../i18n';

export const StatusBar: React.FC = () => {
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');
  const {
    toggleNotificationShade,
    toggleQuickSettings,
    isQuickSettingsOpen,
    isNotificationShadeOpen,
  } = useWindowStore();
  const { theme, setTheme } = useSettingsStore();
  const { t, formatDate, language } = useTranslation();
  const {
    batteryLevel,
    isBatteryCharging,
    isOnline,
    isWifiOn,
    networkType,
  } = useDeviceStore();

  const handleToggleNotifications = () => {
    if (isQuickSettingsOpen) toggleQuickSettings(false);
    toggleNotificationShade();
  };

  const handleToggleQuickSettings = () => {
    if (isNotificationShadeOpen) toggleNotificationShade(false);
    toggleQuickSettings();
  };

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
      );
      setDateStr(
        formatDate(now, { weekday: 'short', day: 'numeric', month: 'short' })
      );
    };

    const now = new Date();
    updateTime();

    const msUntilNextMinute =
      (60 - now.getSeconds()) * 1000 - now.getMilliseconds();

    timeoutId = setTimeout(() => {
      updateTime();
      intervalId = setInterval(updateTime, 60000);
    }, msUntilNextMinute);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [formatDate, language]);

  const toggleTheme = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 h-8 z-40 px-4 flex items-center justify-between text-xs text-neutral-800 dark:text-neutral-300 font-medium select-none bg-white/70 dark:bg-black/15 backdrop-blur-md border-b border-black/5 dark:border-white/5 transition-colors duration-300"
      role="banner"
      aria-label={t('status_bar.system_status_bar')}
    >
      {/* Left: Live Time & Date */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => toggleQuickSettings()}
          className="flex items-center gap-2 text-neutral-900 dark:text-white transition-colors py-1 px-1.5 rounded-[10px] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          title={t('status_bar.quick_settings')}
          aria-label={t('status_bar.quick_settings')}
        >
          <span className="font-semibold tracking-wide text-neutral-900 dark:text-white">{timeStr || '12:00'}</span>
          <span className="text-neutral-500 dark:text-neutral-400 hidden sm:inline">{dateStr}</span>
        </button>
      </div>

      {/* Center: System Title subtle chip on desktop */}
      <div className="hidden md:flex items-center gap-3 text-[11px] text-neutral-600 dark:text-neutral-400/80 font-mono tracking-wider">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          <span>{t('status_bar.system_title')}</span>
        </div>
      </div>

      {/* Right: Quick Indicators & Toggles */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 text-neutral-700 dark:text-neutral-300">
        {/* Language Switcher Pill */}
        <LanguageToggle size="sm" />

        <WallpaperTrigger />

        <button
          onClick={toggleTheme}
          className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white cursor-pointer"
          title={theme === 'dark' ? t('status_bar.switch_to_light') : t('status_bar.switch_to_dark')}
          aria-label={theme === 'dark' ? t('status_bar.switch_to_light') : t('status_bar.switch_to_dark')}
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>

        <button
          onClick={handleToggleNotifications}
          className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors relative text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white cursor-pointer"
          title={t('status_bar.notifications')}
          aria-label={t('status_bar.notifications')}
        >
          <Bell size={14} />
          <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-400" />
        </button>

        {/* Wi-Fi / Connection Indicator */}
        <div
          className="flex items-center px-1 text-neutral-700 dark:text-neutral-300"
          title={!isOnline ? t('status_bar.offline_notice') : networkType === 'ethernet' ? t('status_bar.wifi_ethernet') : t('status_bar.wifi_connected')}
        >
          {!isOnline ? (
            <WifiOff size={14} className="text-[#E5202A]" />
          ) : isWifiOn ? (
            <Wifi size={14} />
          ) : (
            <span className="text-[10px] font-mono opacity-50">{t('common.offline').toUpperCase()}</span>
          )}
        </div>

        {/* Pixel Status Battery & Quick Settings Indicator */}
        <button
          onClick={handleToggleQuickSettings}
          className="flex items-center gap-1.5 px-2 py-0.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-neutral-700 dark:text-neutral-200"
          title={t('status_bar.system_battery_status', {
            level: batteryLevel,
            charging: isBatteryCharging ? t('status_bar.charging_suffix') : '',
          })}
          aria-label={t('status_bar.system_status')}
        >
          <div className="relative flex items-center">
            {isBatteryCharging ? (
              <BatteryCharging size={15} className="text-emerald-500" />
            ) : (
              <Battery size={15} className={batteryLevel <= 20 ? 'text-amber-500' : ''} />
            )}
          </div>
          <span className={`text-[11px] font-semibold tabular-nums ${batteryLevel <= 20 ? 'text-amber-500' : 'text-neutral-900 dark:text-white'}`}>
            {batteryLevel}%
          </span>
        </button>
      </div>
    </header>
  );
};
