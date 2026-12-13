import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  Wifi,
  WifiOff,
  Battery,
  BatteryCharging,
  Zap,
  Megaphone,
  Tag,
  Newspaper,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../../i18n';

import { useDeviceStore, MOBILE_DEFAULT_WALLPAPER } from '../../../store/useDeviceStore';
import { useSettingsStore, applySettingsToDOM } from '../../../store/useSettingsStore';
import { useNotificationStore } from '../../../store/useNotificationStore';
import { formatNotificationTime } from '../../../utils/notificationTime';

import { QSTile } from './QSTile';
import { VolumeSlider } from './VolumeSlider';
import { MediaCard } from './MediaCard';
import { QSFooter } from './QSFooter';
import { getMobileWallpapers } from '../home/MobileWallpaper';
import { WallpaperPattern } from '../home/WallpaperPattern';

export const QuickSettings = () => {
  const {
    isNotificationShadeOpen,
    setNotificationShadeOpen,
    isWifiOn,
    toggleWifi,
    batteryLevel,
    isBatteryCharging,
    isOnline,
    networkType,
    effectiveConnectionType,
    playHapticClick,
    wallpaper,
    setWallpaperSheetOpen,
  } = useDeviceStore();

  const { t, language } = useTranslation();
  const settings = useSettingsStore();
  const { theme, setTheme } = useSettingsStore();
  const navigate = useNavigate();

  const wallpaperItem = getMobileWallpapers().find((w) => w.id === wallpaper);
  const wallpaperName = wallpaperItem?.name || t('wallpaper_switcher.default');
  const isDefaultWallpaper = !wallpaperItem || wallpaper === MOBILE_DEFAULT_WALLPAPER;

  const openWallpaperSheet = () => {
    playHapticClick?.();
    setNotificationShadeOpen(false);
    setWallpaperSheetOpen(true);
  };

  const { notifications, dismissedIds, dismiss, dismissAll, openManager, isServerMode, hydrateFromServer } = useNotificationStore();
  const activeNotifications = notifications.filter((item) => !dismissedIds.includes(item.id));

  const NOTIFICATION_ICONS = {
    announcement: { Icon: Megaphone, color: 'text-[#E5202A] bg-[#E5202A]/10' },
    promo: { Icon: Tag, color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10' },
    news: { Icon: Newspaper, color: 'text-sky-600 dark:text-sky-400 bg-sky-500/10' },
  };

  // Header real-time clock & date
  const [timeStr, setTimeStr] = useState('22:35');
  const [dateStr, setDateStr] = useState('');

  const touchStartY = useRef(null);
  const touchStartInHeader = useRef(false);
  const panelRef = useRef(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      setTimeStr(`${h}:${m}`);

      const locale = language === 'en' ? 'en-US' : 'id-ID';
      setDateStr(now.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [language]);

  // Refresh shared notifications whenever the panel opens.
  useEffect(() => {
    if (isNotificationShadeOpen) void hydrateFromServer();
  }, [isNotificationShadeOpen, hydrateFromServer]);

  // Keyboard navigation & ESC key handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isNotificationShadeOpen) {
        setNotificationShadeOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNotificationShadeOpen, setNotificationShadeOpen]);

  // Touch handlers for swipe up to dismiss.
  // Only dismiss from the header, or when the panel cannot scroll.
  // Scrolling the content must never close the panel.
  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartInHeader.current = Boolean(e.target.closest?.('[data-qs-drag]'));
  };

  const handleTouchEnd = (e) => {
    if (touchStartY.current !== null) {
      const deltaY = touchStartY.current - e.changedTouches[0].clientY;
      const panel = panelRef.current;
      const isScrolled = panel ? panel.scrollTop > 4 : false;
      const canScroll = panel ? panel.scrollHeight > panel.clientHeight + 4 : false;

      if (deltaY > 40 && (touchStartInHeader.current || (!isScrolled && !canScroll))) {
        playHapticClick?.();
        setNotificationShadeOpen(false);
      }
    }
    touchStartY.current = null;
    touchStartInHeader.current = false;
  };

  const handleClose = () => {
    playHapticClick?.();
    setNotificationShadeOpen(false);
  };

  const handleToggleTheme = () => {
    playHapticClick?.();
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
  };

  const handleOpenSettingsApp = () => {
    setNotificationShadeOpen(false);
    navigate('/accessibility');
  };

  return (
    <AnimatePresence>
      {isNotificationShadeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('quick_settings.title')}
          className="app-viewport z-50 pointer-events-auto flex flex-col justify-start select-none md:hidden"
        >
          {/* Dim & Blur Backdrop (rgba(0,0,0,0.55), blur 20px) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-[14px]"
          />

          {/* Quick Settings Panel Container */}
          <motion.div
            ref={panelRef}
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative z-10 w-full max-h-full overflow-y-auto overflow-x-hidden overscroll-contain rounded-b-[22px] bg-[#F7F7F8] dark:bg-[#111312] text-[#121312] dark:text-[#EEF1EE] px-4 pt-[max(env(safe-area-inset-top,0px),16px)] pb-[max(env(safe-area-inset-bottom,0px),16px)] shadow-[0_18px_50px_rgba(0,0,0,0.18)] flex flex-col gap-2.5 font-sans no-scrollbar transition-colors duration-200"
          >
            {/* 1. STATUS HEADER (Jam besar + Tanggal + Ikon Status) */}
            <div data-qs-drag className="w-full flex items-center justify-between pt-1 pb-1 px-1">
              {/* Kiri: Jam besar & Tanggal kecil */}
              <div className="flex flex-col">
                <span className="font-mono text-[26px] font-medium leading-none tracking-tight text-[#121312] dark:text-[#EEF1EE] font-['Doto',monospace]">
                  {timeStr}
                </span>
                <span className="text-[11px] font-sans text-[#121312]/45 dark:text-[#EEF1EE]/45 mt-1 font-medium">
                  {dateStr}
                </span>
              </div>

              {/* Kanan: Ikon Wifi, Sinyal, Baterai + Persentase */}
              <div className="flex items-center gap-2.5 text-[#121312]/70 dark:text-[#EEF1EE]/70">
                {/* Wifi / Status Koneksi Perangkat */}
                {!isOnline ? (
                  <WifiOff size={16} strokeWidth={2.2} className="text-[#E5202A]" title={t('quick_settings.device_offline')} />
                ) : isWifiOn ? (
                  <Wifi size={16} strokeWidth={2.2} title={networkType === 'cellular' ? t('quick_settings.cellular') : t('quick_settings.connected')} />
                ) : (
                  <WifiOff size={16} strokeWidth={2.2} className="text-[#767977] dark:text-[#9A9A9F]" title={t('quick_settings.wifi_disabled')} />
                )}

                {/* Sinyal Seluler (4 bar) */}
                <div className="flex items-end gap-[2px] h-3.5" title={`${t('quick_settings.signal_label')} (${effectiveConnectionType === '5g' ? '5G' : '4G+'})`}>
                  <span className="w-[2.5px] h-1.5 bg-current rounded-full opacity-90" />
                  <span className="w-[2.5px] h-2 bg-current rounded-full opacity-90" />
                  <span className="w-[2.5px] h-2.5 bg-current rounded-full opacity-90" />
                  <span className="w-[2.5px] h-3.5 bg-current rounded-full opacity-90" />
                </div>

                {/* Baterai + Persentase */}
                <div className="flex items-center gap-1.5 pl-0.5" title={`${t('quick_settings.battery_label', { level: batteryLevel })}${isBatteryCharging ? ` (${t('quick_settings.charging')})` : ''}`}>
                  <span className={`font-mono text-xs font-semibold tabular-nums ${batteryLevel <= 20 ? 'text-amber-500 font-bold' : 'text-neutral-800 dark:text-neutral-200'}`}>
                    {batteryLevel}%
                  </span>
                  <div className="relative flex items-center">
                    {isBatteryCharging ? (
                      <Zap size={14} className="text-[#E5202A] fill-[#E5202A]" />
                    ) : (
                      <div className={`w-5 h-2.5 border-[1.2px] ${batteryLevel <= 20 ? 'border-amber-500' : 'border-current'} rounded-[3px] p-[1px] flex items-center relative`}>
                        <div
                          className={`h-full ${batteryLevel <= 20 ? 'bg-amber-500' : 'bg-current'} rounded-[1px] transition-all duration-300`}
                          style={{ width: `${Math.min(100, Math.max(10, batteryLevel))}%` }}
                        />
                        <div className={`absolute -right-[3px] top-1/2 -translate-y-1/2 w-[1.5px] h-1 ${batteryLevel <= 20 ? 'bg-amber-500' : 'bg-current'} rounded-r-sm`} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. BARIS TILE PILL (2 Kolom sama lebar, 64px, rounded-full) */}
            <div className="w-full grid grid-cols-2 gap-2.5">
              {/* Tile Wi-Fi */}
              <QSTile
                title="Wi-Fi"
                subtitle={!isOnline ? t('quick_settings.offline') : isWifiOn ? (networkType === 'cellular' ? t('quick_settings.cellular') : t('quick_settings.connected')) : t('quick_settings.disabled')}
                active={isOnline && isWifiOn}
                onClick={toggleWifi}
                icon={
                  isOnline && isWifiOn ? (
                    <Wifi size={22} strokeWidth={2} />
                  ) : (
                    <WifiOff size={22} strokeWidth={2} />
                  )
                }
                ariaLabel={`Wi-Fi: ${isOnline && isWifiOn ? t('quick_settings.active') : t('quick_settings.inactive')}`}
              />

              {/* Tile Tema (Ikon C dengan titik Nothing OS) */}
              <QSTile
                title={t('quick_settings.theme')}
                subtitle={theme === 'light' ? t('quick_settings.light') : t('quick_settings.dark')}
                active={theme === 'dark'}
                onClick={handleToggleTheme}
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-[22px] h-[22px]"
                  >
                    <path d="M19.5 12A7.5 7.5 0 1 1 12 4.5" />
                    <circle cx="12" cy="12" r="2.2" fill="currentColor" />
                  </svg>
                }
                ariaLabel={`${t('quick_settings.theme')}: ${theme === 'light' ? t('quick_settings.light') : t('quick_settings.dark')}`}
              />
            </div>

            {/* 3. GANTI WALLPAPER (Baris ringkas: pratinjau + nama + panah) */}
            <button
              type="button"
              onClick={openWallpaperSheet}
              aria-label={`${t('wallpaper_switcher.title')}: ${wallpaperName}`}
              className="w-full h-[56px] rounded-[16px] px-2.5 flex items-center gap-3 border border-black/[0.04] dark:border-white/[0.06] bg-neutral-100 dark:bg-white/[0.05] hover:bg-neutral-200/70 dark:hover:bg-white/[0.08] active:scale-[0.995] transition-all duration-200 text-left select-none"
            >
              <span className="w-9 h-9 rounded-[10px] overflow-hidden relative shrink-0 border border-black/10 dark:border-white/10 bg-[#F4F4F6] dark:bg-[#000000]">
                {isDefaultWallpaper ? (
                  <WallpaperPattern opacity={0.4} />
                ) : (
                  <img
                    src={wallpaperItem.thumbnail || wallpaperItem.url}
                    alt=""
                    className="w-full h-full object-cover object-center"
                    loading="lazy"
                    decoding="async"
                  />
                )}
              </span>
              <span className="flex flex-col items-start min-w-0 flex-1 leading-tight">
                <span className="text-[12.5px] font-medium tracking-tight truncate text-[#121312] dark:text-[#EEF1EE]">
                  {t('wallpaper_switcher.title')}
                </span>
                <span className="text-[10.5px] truncate mt-0.5 text-[#121312]/45 dark:text-[#EEF1EE]/45">
                  {wallpaperName}
                </span>
              </span>
              <ChevronRight size={15} strokeWidth={2} className="shrink-0 text-[#121312]/35 dark:text-[#EEF1EE]/35" />
            </button>

            {/* 4. SLIDER KONTROL SUARA (Volume, 52px, track terisi) */}
            <div className="w-full">
              <VolumeSlider />
            </div>

            {/* 5. KARTU PEMUTAR MUSIK (Media Card) */}
            <div className="w-full">
              <MediaCard />
            </div>

            {/* 6. NOTIFIKASI (Pengumuman, promo, berita terbaru) */}
            <div className="w-full rounded-[16px] bg-neutral-100 dark:bg-white/[0.05] border border-black/[0.04] dark:border-white/[0.06] px-3.5 py-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E5202A]" />
                  <span className="text-[11px] font-medium text-[#121312]/45 dark:text-[#EEF1EE]/45">
                    {t('notifications.title')} {activeNotifications.length > 0 && `(${activeNotifications.length})`}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {activeNotifications.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        playHapticClick?.();
                        dismissAll();
                      }}
                      aria-label={t('notifications.clear_all')}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                  {!isServerMode && (
                    <button
                      type="button"
                      onClick={() => {
                        playHapticClick?.();
                        setNotificationShadeOpen(false);
                        openManager();
                      }}
                      aria-label={t('notifications.manage')}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
                    >
                      <Settings2 size={13} />
                    </button>
                  )}
                </div>
              </div>

              {activeNotifications.length > 0 ? (
                <div className="space-y-1.5">
                  {activeNotifications.map((item) => {
                    const meta = NOTIFICATION_ICONS[item.category] || NOTIFICATION_ICONS.announcement;
                    const Icon = meta.Icon;
                    return (
                      <div
                        key={item.id}
                        role={item.appId ? 'button' : undefined}
                        tabIndex={item.appId ? 0 : undefined}
                        onClick={() => {
                          if (!item.appId) return;
                          playHapticClick?.();
                          setNotificationShadeOpen(false);
                          navigate(`/${item.appId}`);
                        }}
                        className={`flex items-start gap-2.5 rounded-xl px-2.5 py-2 bg-black/[0.02] dark:bg-white/[0.03] relative group ${
                          item.appId ? 'cursor-pointer hover:bg-black/[0.05] dark:hover:bg-white/[0.06]' : ''
                        } transition-colors`}
                      >
                        <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${meta.color}`}>
                          <Icon size={13} />
                        </span>
                        <div className="min-w-0 flex-1 pr-5">
                          <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                            <span className="truncate">{t(`notifications.category_${item.category}`)}</span>
                            <span className="shrink-0">{formatNotificationTime(item.createdAt, language)}</span>
                          </div>
                          <p className="font-sans text-xs font-semibold text-neutral-900 dark:text-white leading-snug truncate">
                            {item.title}
                          </p>
                          <p className="font-sans text-[11px] text-neutral-500 dark:text-neutral-400 leading-snug line-clamp-2">
                            {item.message}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playHapticClick?.();
                            dismiss(item.id);
                          }}
                          aria-label={t('notifications.dismiss')}
                          className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-white transition-colors"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-2 text-center font-mono text-[10px] uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                  {t('notifications.no_notifications')}
                </p>
              )}
            </div>

            {/* 7. FOOTER (App aktif, Settings, Power & gesture indicator) */}
            <QSFooter
              onOpenSettings={handleOpenSettingsApp}
              onClosePanel={handleClose}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default QuickSettings;
