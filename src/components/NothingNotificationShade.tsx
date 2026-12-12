import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wifi,
  WifiOff,
  Bluetooth,
  Plane,
  Sun,
  Volume2,
  VolumeX,
  MinusCircle,
  Sparkles,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  X,
  Sliders,
  Signal,
  Briefcase,
  MessageSquare,
  Music,
  CheckCheck,
  Image as ImageIcon,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDeviceStore } from '../store/useDeviceStore';
import { useAudioStore } from '../store/useAudioStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useWindowStore } from '../store/useWindowStore';

interface NotificationItem {
  id: string;
  category: string;
  title: string;
  description: string;
  time: string;
  route: string;
  icon: 'portfolio' | 'message';
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    category: 'STUDIO SHOWCASE',
    title: 'New Case Study Published',
    description: 'Explore the Web Engineering & UI/UX showcase for Rasfalz Studio V2.0.',
    time: '10m ago',
    route: '/portfolio',
    icon: 'portfolio',
  },
  {
    id: 'notif-2',
    category: 'INBOX // COLLAB',
    title: 'Open for Collaborations',
    description: 'Available for design systems, web apps, and bespoke commissions.',
    time: '45m ago',
    route: '/shop',
    icon: 'message',
  },
];

export const NothingNotificationShade: React.FC = () => {
  const {
    isNotificationShadeOpen,
    setNotificationShadeOpen,
    isWifiOn,
    toggleWifi,
    isBluetoothOn,
    toggleBluetooth,
    isAirplaneMode,
    toggleAirplaneMode,
    isDataActive,
    toggleData,
    isDndActive,
    toggleDnd,
    isGlyphLightsActive,
    toggleGlyphLights,
    brightness,
    setBrightness,
    masterVolume,
    setMasterVolume,
    batteryLevel,
    isBatteryCharging,
    isOnline,
    networkType,
    playHapticClick,
  } = useDeviceStore();

  const {
    currentTrack,
    isPlaying,
    togglePlay,
    nextTrack,
    prevTrack,
    volume,
    setVolume,
    isMuted,
    toggleMute,
  } = useAudioStore();

  const { theme, setTheme } = useSettingsStore();
  const { toggleWallpaperPicker } = useWindowStore();

  const navigate = useNavigate();
  const touchStartY = useRef<number | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // Live Time & Date state
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const updateDateTime = () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      setTimeStr(`${hours}:${minutes}`);

      const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      setDateStr(`${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]}`);
    };

    const now = new Date();
    updateDateTime();

    const msUntilNextMinute =
      (60 - now.getSeconds()) * 1000 - now.getMilliseconds();

    timeoutId = setTimeout(() => {
      updateDateTime();
      intervalId = setInterval(updateDateTime, 60000);
    }, msUntilNextMinute);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  // Swipe up to dismiss
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const diff = touchStartY.current - e.changedTouches[0].clientY;
    if (diff > 60) {
      playHapticClick();
      setNotificationShadeOpen(false);
    }
    touchStartY.current = null;
  };

  const handleDismissNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    playHapticClick();
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAllNotifications = () => {
    playHapticClick();
    setNotifications([]);
  };

  const handleVolumeSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setMasterVolume(val);
    setVolume(val);
  };

  const handleBrightnessSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setBrightness(val);
  };

  if (!isNotificationShadeOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 pointer-events-auto flex flex-col justify-end">
        {/* Semi-transparent Dim Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            playHapticClick();
            setNotificationShadeOpen(false);
          }}
          className="fixed inset-0 bg-black/60 backdrop-blur-md"
        />

        {/* Sliding Quick Settings Panel */}
        <motion.div
          initial={{ y: '-100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 320 }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative w-full h-[94vh] max-h-[860px] bg-[#0C0D0F]/95 backdrop-blur-2xl rounded-b-[15px] border-b border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.8)] text-white flex flex-col justify-between p-4 sm:p-5 select-none overflow-hidden z-10"
        >
          {/* Subtle Dot Matrix Texture Overlay */}
          <div
            className="absolute inset-0 opacity-[0.035] pointer-events-none mix-blend-overlay"
            style={{
              backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
              backgroundSize: '4px 4px',
            }}
          />

          {/* Top Bar: Clock, Date, Status & Actions */}
          <div className="relative z-10 flex items-start justify-between pb-3 pt-1 border-b border-white/10">
            <div>
              <div className="text-3xl font-extrabold tracking-tight font-mono leading-none">
                {timeStr || '12:00'}
              </div>
              <div className="font-mono text-[10px] text-neutral-400 uppercase tracking-widest mt-1 flex items-center gap-1.5 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E8212B]" />
                {dateStr || 'NOTHING OS'}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Battery Badge */}
              <div className="h-7 px-2.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-1.5 text-[11px] font-mono text-neutral-300">
                <span>{batteryLevel}%</span>
                {isBatteryCharging && <span className="text-emerald-400 text-[10px]">⚡</span>}
              </div>

              {/* Settings Shortcut Button */}
              <button
                onClick={() => {
                  playHapticClick();
                  setNotificationShadeOpen(false);
                  navigate('/accessibility');
                }}
                className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-colors"
                title="System Settings"
                aria-label="Settings"
              >
                <Sliders size={13} />
              </button>

              {/* Wallpaper Switcher Button */}
              <button
                onClick={() => {
                  playHapticClick();
                  setNotificationShadeOpen(false);
                  toggleWallpaperPicker(true);
                }}
                className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-colors"
                title="Change Wallpaper"
                aria-label="Wallpaper"
              >
                <ImageIcon size={13} />
              </button>

              {/* Close Button */}
              <button
                onClick={() => {
                  playHapticClick();
                  setNotificationShadeOpen(false);
                }}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-neutral-200 hover:text-white transition-colors"
                aria-label="Close Quick Settings"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Scrollable Control Stack */}
          <div className="relative z-10 flex-1 overflow-y-auto space-y-3 py-3 scrollbar-none pr-0.5">
            {/* 1. Hero Dual Connectivity Pills (Wi-Fi & Bluetooth) */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Wi-Fi Pill */}
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  playHapticClick();
                  toggleWifi();
                }}
                className={`p-3 rounded-[15px] flex items-center gap-2.5 transition-all text-left border ${
                  isOnline && isWifiOn && !isAirplaneMode
                    ? 'bg-white text-black border-white shadow-md'
                    : 'bg-[#18191C] text-neutral-400 border-white/5 hover:bg-white/5'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    isOnline && isWifiOn && !isAirplaneMode
                      ? 'bg-black text-white'
                      : 'bg-white/10 text-neutral-300'
                  }`}
                >
                  {isOnline && isWifiOn && !isAirplaneMode ? <Wifi size={18} /> : <WifiOff size={18} />}
                </div>
                <div className="min-w-0">
                  <span className="font-bold text-xs block leading-tight truncate">
                    Internet
                  </span>
                  <span className="font-mono text-[10px] block opacity-80 leading-tight truncate mt-0.5">
                    {!isOnline
                      ? 'Offline'
                      : isAirplaneMode
                      ? 'Airplane'
                      : isWifiOn
                      ? (networkType === 'cellular' ? 'Mobile Data' : 'Rasfalz-5G')
                      : 'Off'}
                  </span>
                </div>
              </motion.button>

              {/* Bluetooth Pill */}
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  playHapticClick();
                  toggleBluetooth();
                }}
                className={`p-3 rounded-[15px] flex items-center gap-2.5 transition-all text-left border ${
                  isBluetoothOn
                    ? 'bg-white text-black border-white shadow-md'
                    : 'bg-[#18191C] text-neutral-400 border-white/5 hover:bg-white/5'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    isBluetoothOn ? 'bg-black text-white' : 'bg-white/10 text-neutral-300'
                  }`}
                >
                  <Bluetooth size={18} />
                </div>
                <div className="min-w-0">
                  <span className="font-bold text-xs block leading-tight truncate">
                    Bluetooth
                  </span>
                  <span className="font-mono text-[10px] block opacity-80 leading-tight truncate mt-0.5">
                    {isBluetoothOn ? 'Ear (2) • On' : 'Off'}
                  </span>
                </div>
              </motion.button>
            </div>

            {/* 2. Grid of 4 Quick Utility Tiles */}
            <div className="grid grid-cols-4 gap-2">
              {/* Cellular Data Tile */}
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  playHapticClick();
                  toggleData();
                }}
                className={`p-2.5 rounded-[15px] flex flex-col items-center justify-center gap-1.5 transition-all border ${
                  isDataActive && !isAirplaneMode
                    ? 'bg-white text-black border-white shadow-sm'
                    : 'bg-[#18191C] text-neutral-400 border-white/5 hover:bg-white/5'
                }`}
              >
                <Signal size={16} />
                <span className="font-mono text-[9px] font-bold uppercase tracking-tight">
                  Data
                </span>
              </motion.button>

              {/* Do Not Disturb (DND) Tile */}
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  playHapticClick();
                  toggleDnd();
                }}
                className={`p-2.5 rounded-[15px] flex flex-col items-center justify-center gap-1.5 transition-all border ${
                  isDndActive
                    ? 'bg-[#E8212B] text-white border-[#E8212B] shadow-sm'
                    : 'bg-[#18191C] text-neutral-400 border-white/5 hover:bg-white/5'
                }`}
              >
                <MinusCircle size={16} />
                <span className="font-mono text-[9px] font-bold uppercase tracking-tight">
                  DND
                </span>
              </motion.button>

              {/* Glyph Torch Tile */}
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  playHapticClick();
                  toggleGlyphLights();
                }}
                className={`p-2.5 rounded-[15px] flex flex-col items-center justify-center gap-1.5 transition-all border ${
                  isGlyphLightsActive
                    ? 'bg-amber-400 text-black border-amber-300 shadow-sm shadow-amber-400/20'
                    : 'bg-[#18191C] text-neutral-400 border-white/5 hover:bg-white/5'
                }`}
              >
                <Sparkles size={16} />
                <span className="font-mono text-[9px] font-bold uppercase tracking-tight">
                  Torch
                </span>
              </motion.button>

              {/* Airplane Mode Tile */}
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  playHapticClick();
                  toggleAirplaneMode();
                }}
                className={`p-2.5 rounded-[15px] flex flex-col items-center justify-center gap-1.5 transition-all border ${
                  isAirplaneMode
                    ? 'bg-[#E8212B] text-white border-[#E8212B] shadow-sm'
                    : 'bg-[#18191C] text-neutral-400 border-white/5 hover:bg-white/5'
                }`}
              >
                <Plane size={16} className="rotate-45" />
                <span className="font-mono text-[9px] font-bold uppercase tracking-tight">
                  Airplane
                </span>
              </motion.button>
            </div>

            {/* 3. Dual Tactile Pill Sliders (Brightness & Volume) */}
            <div className="space-y-2 pt-1">
              {/* Brightness Pill Slider */}
              <div className="h-11 rounded-[15px] bg-[#18191C] border border-white/10 relative overflow-hidden flex items-center px-3.5 select-none">
                {/* Active Progress Fill */}
                <div
                  className="absolute left-0 top-0 bottom-0 bg-white/20 transition-all duration-75 pointer-events-none"
                  style={{ width: `${Math.round(brightness * 100)}%` }}
                />

                {/* Left Icon & Label */}
                <div className="relative z-10 flex items-center gap-2 pointer-events-none">
                  <Sun size={15} className="text-neutral-300" />
                  <span className="font-mono text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                    Brightness
                  </span>
                </div>

                {/* Right Value Percentage */}
                <div className="relative z-10 ml-auto pointer-events-none font-mono text-[11px] font-bold text-white">
                  {Math.round(brightness * 100)}%
                </div>

                {/* Native Range Input Overlay for Precise Dragging */}
                <input
                  type="range"
                  min="0.15"
                  max="1"
                  step="0.01"
                  value={brightness}
                  onChange={handleBrightnessSliderChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                  aria-label="Brightness Control"
                />
              </div>

              {/* Volume Pill Slider */}
              <div className="h-11 rounded-[15px] bg-[#18191C] border border-white/10 relative overflow-hidden flex items-center px-3.5 select-none">
                {/* Active Progress Fill */}
                <div
                  className="absolute left-0 top-0 bottom-0 bg-white/20 transition-all duration-75 pointer-events-none"
                  style={{ width: `${Math.round((isMuted ? 0 : masterVolume) * 100)}%` }}
                />

                {/* Left Icon & Label */}
                <div className="relative z-10 flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      playHapticClick();
                      toggleMute();
                    }}
                    className="p-0.5 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted || masterVolume === 0 ? (
                      <VolumeX size={15} className="text-[#E8212B]" />
                    ) : (
                      <Volume2 size={15} />
                    )}
                  </button>
                  <span className="font-mono text-[10px] uppercase font-bold text-neutral-400 tracking-wider pointer-events-none">
                    Volume
                  </span>
                </div>

                {/* Right Value Percentage */}
                <div className="relative z-10 ml-auto pointer-events-none font-mono text-[11px] font-bold text-white">
                  {isMuted ? 'MUTED' : `${Math.round(masterVolume * 100)}%`}
                </div>

                {/* Native Range Input Overlay */}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : masterVolume}
                  onChange={handleVolumeSliderChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                  aria-label="Volume Control"
                />
              </div>
            </div>

            {/* 4. Minimalist Media Player Widget */}
            <div className="p-3 rounded-[15px] bg-[#18191C] border border-white/10 flex items-center justify-between gap-3 shadow-md">
              <div
                onClick={() => {
                  playHapticClick();
                  setNotificationShadeOpen(false);
                  navigate('/music');
                }}
                className="flex items-center gap-2.5 min-w-0 cursor-pointer group flex-1"
              >
                {/* Track Cover Thumbnail */}
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-neutral-800 border border-white/10 relative shrink-0">
                  {currentTrack?.coverUrl ? (
                    <img
                      src={currentTrack.coverUrl}
                      alt={currentTrack.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-white/10 text-neutral-400">
                      <Music size={16} />
                    </div>
                  )}
                  {isPlaying && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="w-2 h-2 rounded-full bg-[#E8212B] animate-ping" />
                    </div>
                  )}
                </div>

                {/* Track Meta */}
                <div className="min-w-0 flex-1">
                  <span className="font-bold text-xs block text-white truncate group-hover:text-neutral-300 transition-colors">
                    {currentTrack?.title || 'No Track Playing'}
                  </span>
                  <span className="font-mono text-[10px] text-neutral-400 block truncate">
                    {currentTrack?.artist || 'Rasfalz Sound Lab'}
                  </span>
                </div>
              </div>

              {/* Playback Transport Buttons */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => {
                    playHapticClick();
                    prevTrack();
                  }}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
                  aria-label="Previous Track"
                >
                  <SkipBack size={14} />
                </button>

                <button
                  onClick={() => {
                    playHapticClick();
                    togglePlay();
                  }}
                  className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shadow-md active:scale-95 transition-transform"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause size={14} className="fill-black" />
                  ) : (
                    <Play size={14} className="fill-black translate-x-0.5" />
                  )}
                </button>

                <button
                  onClick={() => {
                    playHapticClick();
                    nextTrack();
                  }}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
                  aria-label="Next Track"
                >
                  <SkipForward size={14} />
                </button>
              </div>
            </div>

            {/* 5. Minimalist Notifications Feed */}
            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E8212B]" />
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                    Notifications {notifications.length > 0 && `(${notifications.length})`}
                  </span>
                </div>

                {notifications.length > 0 && (
                  <button
                    onClick={handleClearAllNotifications}
                    className="font-mono text-[10px] text-neutral-400 hover:text-white uppercase tracking-wider transition-colors"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {notifications.length > 0 ? (
                <div className="space-y-2">
                  {notifications.map((notif) => (
                    <motion.div
                      key={notif.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      onClick={() => {
                        playHapticClick();
                        setNotificationShadeOpen(false);
                        navigate(notif.route);
                      }}
                      className="p-3.5 rounded-[15px] bg-[#18191C]/90 hover:bg-[#1E2024] border border-white/10 transition-colors cursor-pointer relative group"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-1">
                        <span className="flex items-center gap-1.5 font-bold text-neutral-300">
                          {notif.icon === 'portfolio' ? (
                            <Briefcase size={12} className="text-[#E8212B]" />
                          ) : (
                            <MessageSquare size={12} className="text-white" />
                          )}
                          {notif.category}
                        </span>
                        <div className="flex items-center gap-2">
                          <span>{notif.time}</span>
                          <button
                            onClick={(e) => handleDismissNotification(notif.id, e)}
                            className="text-neutral-500 hover:text-neutral-200 transition-colors p-0.5"
                            title="Dismiss"
                            aria-label="Dismiss notification"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                      <h4 className="font-bold text-xs text-white leading-snug">
                        {notif.title}
                      </h4>
                      <p className="text-[11px] text-neutral-400 mt-0.5 leading-relaxed">
                        {notif.description}
                      </p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="py-6 flex flex-col items-center justify-center text-center rounded-[15px] bg-white/[0.03] border border-white/5">
                  <CheckCheck size={18} className="text-neutral-500 mb-1.5" />
                  <span className="font-mono text-[11px] uppercase tracking-widest text-neutral-400 font-bold">
                    All caught up
                  </span>
                  <span className="font-mono text-[10px] text-neutral-600 mt-0.5">
                    No active alerts in queue
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Pull-up Dismiss Handle */}
          <div
            onClick={() => {
              playHapticClick();
              setNotificationShadeOpen(false);
            }}
            className="relative z-10 pt-2 pb-1 flex flex-col items-center justify-center cursor-pointer active:opacity-70 transition-opacity"
            aria-label="Swipe up or tap to dismiss"
          >
            <div className="w-12 h-1 bg-white/30 rounded-full" />
            <span className="font-mono text-[9px] uppercase tracking-widest text-neutral-500 mt-1">
              Swipe up to close
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
