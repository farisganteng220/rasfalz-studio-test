import React from 'react';
import { Wifi, WifiOff, Zap } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useTranslation } from '../../../i18n';

/**
 * StatusBar (Beranda)
 * Gaya minimal: satu baris tenang, label jaringan redup, ikon garis tipis.
 * Ketuk untuk membuka Quick Settings.
 */
export const StatusBar = () => {
  const { t } = useTranslation();
  const {
    setNotificationShadeOpen,
    playHapticClick,
    batteryLevel,
    isBatteryCharging,
    isWifiOn,
    isOnline,
    networkType,
    effectiveConnectionType,
  } = useDeviceStore();

  const handleClickStatusBar = () => {
    playHapticClick?.();
    setNotificationShadeOpen(true);
  };

  const safeBattery = typeof batteryLevel === 'number' ? Math.max(0, Math.min(100, batteryLevel)) : 85;
  const isLowBattery = safeBattery <= 20;
  const cellularLabel = effectiveConnectionType === '5g' ? '5G' : effectiveConnectionType === '3g' ? '3G' : '4G+';

  return (
    <header
      role="banner"
      onClick={handleClickStatusBar}
      aria-label={t('status_bar.tap_quick_settings')}
      className="w-full max-w-[420px] mx-auto flex items-center justify-between px-7 min-[390px]:px-8 pt-2 pb-1 select-none z-30 shrink-0 cursor-pointer active:opacity-70 transition-opacity"
    >
      {/* Kiri: sinyal + jenis jaringan */}
      <div
        className="flex items-center gap-1.5 text-[#121312]/55 dark:text-[#EEF1EE]/55"
        title={t('status_bar.cellular_signal', { type: cellularLabel })}
      >
        <div className="flex items-end gap-[2px] h-[9px]" aria-hidden="true">
          <span className="w-[2px] h-[3px] rounded-full bg-current" />
          <span className="w-[2px] h-[5px] rounded-full bg-current" />
          <span className="w-[2px] h-[7px] rounded-full bg-current" />
          <span className="w-[2px] h-[9px] rounded-full bg-current" />
        </div>
        <span className="font-mono text-[9px] font-medium tracking-[0.12em]">{cellularLabel}</span>
      </div>

      {/* Kanan: Wi-Fi + baterai */}
      <div className="flex items-center gap-3 text-[#121312]/55 dark:text-[#EEF1EE]/55">
        {!isOnline ? (
          <WifiOff size={13} strokeWidth={1.8} title={t('status_bar.offline_notice')} />
        ) : isWifiOn ? (
          <Wifi
            size={13}
            strokeWidth={1.8}
            title={networkType === 'cellular' ? t('status_bar.cellular_data') : t('status_bar.wifi_connected')}
          />
        ) : (
          <WifiOff size={13} strokeWidth={1.8} className="opacity-50" title={t('status_bar.wifi_disconnected')} />
        )}

        <div
          className="flex items-center gap-1.5"
          title={t('status_bar.system_battery_status', {
            level: safeBattery,
            charging: isBatteryCharging ? t('status_bar.charging_suffix') : '',
          })}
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
                isBatteryCharging
                  ? 'bg-emerald-500'
                  : isLowBattery
                  ? 'bg-amber-500'
                  : 'bg-current'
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
    </header>
  );
};

export default StatusBar;
