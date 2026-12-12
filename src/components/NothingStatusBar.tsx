import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Plane, Zap } from 'lucide-react';
import { useDeviceStore } from '../store/useDeviceStore';
import { useTranslation } from '../i18n';

/**
 * NothingStatusBar (halaman aplikasi mobile)
 * Gaya minimal: jam di kiri, ikon status redup di kanan, satu baris tipis.
 * Ketuk untuk membuka Quick Settings.
 */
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

    const msUntilNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();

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
  const cellularLabel = effectiveConnectionType === '5g' ? '5G' : effectiveConnectionType === '3g' ? '3G' : '4G+';

  return (
    <div
      onClick={() => setNotificationShadeOpen(true)}
      className="w-full px-5 pt-2.5 pb-1 flex items-center justify-between select-none z-50 cursor-pointer active:opacity-70 transition-opacity"
      title={t('status_bar.tap_quick_settings')}
    >
      {/* Kiri: jam */}
      <span className="font-mono text-[12px] font-medium tracking-[0.06em] text-[#121312]/70 dark:text-[#EEF1EE]/70">
        {timeStr}
      </span>

      {/* Kanan: sinyal, Wi-Fi, baterai */}
      <div className="flex items-center gap-3 text-[#121312]/55 dark:text-[#EEF1EE]/55">
        {isAirplaneMode ? (
          <span title={t('status_bar.airplane_mode')} className="flex items-center">
            <Plane size={13} strokeWidth={1.8} className="rotate-45" />
          </span>
        ) : (
          <div
            className="flex items-center gap-1.5"
            title={t('status_bar.cellular_signal', { type: cellularLabel })}
          >
            <div className="flex items-end gap-[2px] h-[9px]" aria-hidden="true">
              <span className="w-[2px] h-[3px] rounded-full bg-current" />
              <span className="w-[2px] h-[5px] rounded-full bg-current" />
              <span className="w-[2px] h-[7px] rounded-full bg-current" />
              <span className="w-[2px] h-[9px] rounded-full bg-current" />
            </div>
            <span className="font-mono text-[9px] font-medium tracking-[0.1em]">{cellularLabel}</span>
          </div>
        )}

        {!isOnline ? (
          <span title={t('status_bar.offline')} className="flex items-center">
            <WifiOff size={13} strokeWidth={1.8} />
          </span>
        ) : isWifiOn && !isAirplaneMode ? (
          <span
            title={networkType === 'cellular' ? t('status_bar.cellular_data') : t('status_bar.wifi_connected')}
            className="flex items-center"
          >
            <Wifi size={13} strokeWidth={1.8} />
          </span>
        ) : (
          <span title={t('status_bar.wifi_disconnected')} className="flex items-center opacity-50">
            <WifiOff size={13} strokeWidth={1.8} />
          </span>
        )}

        <div
          className="flex items-center gap-1.5"
          title={
            isBatteryCharging
              ? t('status_bar.battery_charging', { level: safeBattery })
              : t('status_bar.battery_normal', { level: safeBattery })
          }
        >
          <span
            className={`font-mono text-[10px] tabular-nums ${
              isLowBattery ? 'text-amber-500' : 'text-[#121312]/60 dark:text-[#EEF1EE]/60'
            }`}
          >
            {safeBattery}%
          </span>
          <div
            className={`w-[17px] h-[9px] rounded-[2.5px] border px-[1.5px] py-[1.5px] flex items-center relative ${
              isLowBattery ? 'border-amber-500/70' : 'border-current'
            }`}
          >
            <div
              className={`h-full rounded-[1px] ${
                isBatteryCharging ? 'bg-emerald-500' : isLowBattery ? 'bg-amber-500' : 'bg-current'
              }`}
              style={{ width: `${Math.min(100, Math.max(8, safeBattery))}%` }}
            />
            {isBatteryCharging && (
              <Zap size={6} className="absolute inset-0 m-auto text-white fill-white" />
            )}
            <div className="w-[1.5px] h-[3px] absolute -right-[2.5px] top-1/2 -translate-y-1/2 rounded-r-[1px] bg-current opacity-60" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default NothingStatusBar;
