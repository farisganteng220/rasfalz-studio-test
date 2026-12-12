import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, VolumeX, MinusCircle, Battery, Signal, Zap, Bell } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export interface StatusBarProps {
  className?: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({ className = '' }) => {
  const {
    isDndActive,
    isWifiOn,
    batteryLevel,
    isBatteryCharging,
    isOnline,
    networkType,
    effectiveConnectionType,
    setNotificationShadeOpen,
    playHapticClick,
  } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const [timeStr, setTimeStr] = useState(() => {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: false });
  });

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const updateTime = () => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: false }));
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
  }, []);

  const handleShadeOpen = () => {
    playHapticClick?.();
    setNotificationShadeOpen(true);
  };

  const safeBattery = typeof batteryLevel === 'number' ? Math.max(0, Math.min(100, batteryLevel)) : 85;
  const isLowBattery = safeBattery <= 20;
  const cellularLabel = effectiveConnectionType === '5g' ? '5G' : effectiveConnectionType === '3g' ? '3G' : '4G';

  return (
    <header
      onClick={handleShadeOpen}
      role="banner"
      tabIndex={0}
      aria-label="Status Bar Nothing OS. Ketuk untuk membuka bayangan notifikasi."
      className={`w-full px-5 pt-[env(safe-area-inset-top,8px)] pb-1 flex items-center justify-between text-[14px] select-none z-30 cursor-pointer transition-colors duration-200 outline-none focus-visible:ring-1 focus-visible:ring-[#D71920] ${
        isDark ? 'text-[#F2F2F2]' : 'text-[#111111]'
      } ${className}`.trim()}
    >
      {/* Left: Live Time & Notification Icon */}
      <div className="flex items-center gap-2 font-sans font-medium tracking-tight">
        <span className="text-[14px] font-semibold tabular-nums">{timeStr}</span>
        <span className="w-1.5 h-1.5 rounded-full bg-[#D71920] animate-pulse" aria-label="Notifikasi baru" />
      </div>

      {/* Right: Mute, Wi-Fi, Signal, Battery */}
      <div className="flex items-center gap-2.5 text-[12px] font-sans">
        {isDndActive && (
          <VolumeX size={14} className="text-[#D71920]" aria-label="Mute / Jangan Ganggu aktif" />
        )}

        {!isOnline ? (
          <span className="text-[9px] text-[#D71920] font-bold">OFFLINE</span>
        ) : isWifiOn ? (
          <Wifi size={14} strokeWidth={2} aria-label={networkType === 'cellular' ? 'Data Seluler' : 'Wi-Fi Terhubung'} />
        ) : (
          <span className="text-[10px] font-mono opacity-50">NO WIFI</span>
        )}

        <div className="flex items-center gap-0.5" aria-label={`Sinyal seluler (${cellularLabel})`}>
          <Signal size={13} strokeWidth={2} />
          <span className="text-[9px] font-bold font-mono">{cellularLabel}</span>
        </div>

        <div className="flex items-center gap-1" aria-label={`Baterai ${safeBattery} persen`}>
          <span className={`text-[12px] font-semibold tabular-nums ${isLowBattery ? 'text-amber-500 font-bold' : ''}`}>
            {safeBattery}%
          </span>
          <div className="relative flex items-center">
            <Battery size={15} strokeWidth={2} className={isLowBattery ? 'text-amber-500' : ''} />
            {isBatteryCharging && (
              <Zap size={9} className="absolute inset-0 m-auto text-[#D71920] fill-[#D71920]" />
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default StatusBar;
