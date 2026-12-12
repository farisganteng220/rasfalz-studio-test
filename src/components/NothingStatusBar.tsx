import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Plane, Zap } from 'lucide-react';
import { useDeviceStore } from '../store/useDeviceStore';
import { useTranslation } from '../i18n';

export const NothingStatusBar: React.FC = () => {
  const { t } = useTranslation();
  const {
    batteryLevel,
    isBatteryCharging,
    isWifiOn,
    isAirplaneMode,
    isOnline,
    networkType,
    effectiveConnectionType,
    setNotificationShadeOpen,
  } = useDeviceStore();
  const [timeStr, setTimeStr] = useState('21:03');

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const updateTime = () => {
      const now = new Date();
      const h = now.getHours().toString().padStart(2, '0');
      const m = now.getMinutes().toString().padStart(2, '0');
      setTimeStr(`${h}:${m}`);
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

  const safeBattery = typeof batteryLevel === 'number' ? Math.max(0, Math.min(100, batteryLevel)) : 85;
  const isLowBattery = safeBattery <= 20;
  const isCritical = safeBattery <= 10;
  const cellularLabel = effectiveConnectionType === '5g' ? '5G' : effectiveConnectionType === '3g' ? '3G' : '4G+';

  return (
    <div
      onClick={() => setNotificationShadeOpen(true)}
      className="w-full px-5 pt-3 pb-1.5 flex items-center justify-between text-neutral-800 dark:text-white text-xs select-none z-50 cursor-pointer active:opacity-75 transition-colors"
      title={t('status_bar.tap_quick_settings')}
    >
      {/* Left: Live Time */}
      <div className="flex items-center gap-1 font-mono font-medium tracking-wider">
        <span className="text-[13px]">{timeStr}</span>
      </div>

      {/* Right: Cellular, Wi-Fi / Airplane, Battery */}
      <div className="flex items-center gap-2 font-mono text-[11px]">
        {/* Airplane or Cellular Signal */}
        {isAirplaneMode ? (
          <Plane size={13} className="text-neutral-500 dark:text-neutral-400 rotate-45" />
        ) : (
          <div className="flex items-center gap-0.5" title={t('status_bar.cellular_signal', { type: cellularLabel })}>
            <span className="text-[10px] font-bold tracking-tight mr-0.5 text-neutral-600 dark:text-neutral-300">
              {cellularLabel}
            </span>
            <div className="flex items-end gap-0.5 h-2.5">
              <span className="w-0.5 h-1 bg-current rounded-full" />
              <span className="w-0.5 h-1.5 bg-current rounded-full" />
              <span className="w-0.5 h-2 bg-current rounded-full" />
              <span className="w-0.5 h-2.5 bg-current rounded-full" />
            </div>
          </div>
        )}

        {/* Wi-Fi if enabled and not airplane and device is online */}
        {!isOnline ? (
          <div className="flex items-center gap-0.5 text-neutral-400" title={t('status_bar.offline')}>
            <WifiOff size={13} />
            <span className="text-[8px] opacity-75">OFF</span>
          </div>
        ) : isWifiOn && !isAirplaneMode ? (
          <div title={networkType === 'cellular' ? t('status_bar.cellular_data') : t('status_bar.wifi_connected')}>
            <Wifi size={13} className="text-current" />
          </div>
        ) : (
          <span className="text-[8px] opacity-40">NO WIFI</span>
        )}

        {/* Battery Indicator with real % */}
        <div
          className="flex items-center gap-1 pl-0.5"
          title={isBatteryCharging ? t('status_bar.battery_charging', { level: safeBattery }) : t('status_bar.battery_normal', { level: safeBattery })}
        >
          <span
            className={`text-[11px] font-mono tabular-nums ${
              isCritical
                ? 'text-[#E5202A] font-bold animate-pulse'
                : isLowBattery
                ? 'text-amber-500 font-bold'
                : 'text-neutral-700 dark:text-neutral-200'
            }`}
          >
            {safeBattery}%
          </span>
          <div
            className={`w-[18px] h-[9.5px] rounded-[2.5px] border-[1.2px] px-[1px] py-[1px] flex items-center relative ${
              isCritical
                ? 'border-[#E5202A]'
                : isLowBattery
                ? 'border-amber-500'
                : 'border-neutral-500 dark:border-neutral-300'
            }`}
          >
            <div
              className={`h-full rounded-[1px] transition-all duration-300 ${
                isBatteryCharging
                  ? 'bg-emerald-500 dark:bg-emerald-400'
                  : isCritical
                  ? 'bg-[#E5202A]'
                  : isLowBattery
                  ? 'bg-amber-500'
                  : 'bg-neutral-800 dark:bg-white'
              }`}
              style={{ width: `${Math.min(100, Math.max(8, safeBattery))}%` }}
            />
            {isBatteryCharging && (
              <Zap size={7} className="absolute inset-0 m-auto text-emerald-500 fill-emerald-500" />
            )}
            {/* Battery nipple */}
            <div
              className={`w-[1.5px] h-[4px] absolute -right-[2.5px] top-[1.5px] rounded-r-[1px] ${
                isCritical
                  ? 'bg-[#E5202A]'
                  : isLowBattery
                  ? 'bg-amber-500'
                  : 'bg-neutral-500 dark:bg-neutral-300'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
