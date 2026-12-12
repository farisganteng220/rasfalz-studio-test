import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, VolumeX, MinusCircle, Battery, Signal, Zap } from 'lucide-react';
import { useDeviceStore } from '../../store/useDeviceStore';
import { useSettingsStore } from '../../store/useSettingsStore';

export const MobileStatusBar: React.FC = () => {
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
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  });

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const updateTime = () => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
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
    playHapticClick();
    setNotificationShadeOpen(true);
  };

  const safeBattery = typeof batteryLevel === 'number' ? Math.max(0, Math.min(100, batteryLevel)) : 85;
  const isLowBattery = safeBattery <= 20;
  const cellularLabel = effectiveConnectionType === '5g' ? '5G' : effectiveConnectionType === '3g' ? '3G' : '4G+';

  return (
    <div
      onClick={handleShadeOpen}
      role="button"
      tabIndex={0}
      aria-label="Status Bar. Swipe down or tap to open notifications."
      className="w-full h-8 px-5 flex items-center justify-between text-xs select-none z-30 cursor-pointer transition-colors duration-200"
    >
      {/* Left: Live Time */}
      <div className="flex items-center gap-1.5 font-medium tracking-tight">
        <span className={`text-[13px] font-semibold ${isDark ? 'text-white' : 'text-[#141414]'}`}>
          {timeStr}
        </span>
      </div>

      {/* Right: Status Icons */}
      <div
        className={`flex items-center gap-2 text-[11px] font-mono ${
          isDark ? 'text-white/80' : 'text-[#141414]/80'
        }`}
      >
        {isDndActive && (
          <MinusCircle size={13} className="text-[#D9141E]" aria-label="Do Not Disturb active" />
        )}

        {!isOnline ? (
          <span className="text-[9px] text-[#E5202A] font-bold">OFFLINE</span>
        ) : isWifiOn ? (
          <Wifi size={13} aria-label={networkType === 'cellular' ? 'Data Seluler' : 'Wi-Fi Terhubung'} />
        ) : (
          <span className="text-[10px] opacity-40">NO WIFI</span>
        )}

        {/* Cellular Signal */}
        <div className="flex items-center gap-0.5" title={`Sinyal Seluler (${cellularLabel})`}>
          <Signal size={12} aria-label="Mobile signal strong" />
          <span className="text-[9px] font-bold">{cellularLabel}</span>
        </div>

        {/* Battery */}
        <div className="flex items-center gap-1" title={`Baterai: ${safeBattery}%${isBatteryCharging ? ' (Mengisi daya)' : ''}`}>
          <span className={`text-[10px] font-bold tabular-nums ${isLowBattery ? 'text-amber-500' : ''}`}>{safeBattery}%</span>
          <div className="relative flex items-center">
            <Battery size={15} className={isLowBattery ? 'text-amber-500' : ''} />
            {isBatteryCharging && (
              <Zap size={9} className="absolute inset-0 m-auto text-amber-400 fill-amber-400" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
