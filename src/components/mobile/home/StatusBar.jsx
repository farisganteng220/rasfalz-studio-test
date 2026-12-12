import React from 'react';
import { Wifi, WifiOff, Signal, Zap } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useTranslation } from '../../../i18n';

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
  const isCritical = safeBattery <= 10;
  const cellularLabel = effectiveConnectionType === '5g' ? '5G' : effectiveConnectionType === '3g' ? '3G' : '4G+';

  return (
    <header
      role="banner"
      onClick={handleClickStatusBar}
      aria-label={t('status_bar.tap_quick_settings')}
      className="w-full max-w-[420px] mx-auto flex items-center justify-end px-7 min-[390px]:px-8 pt-[max(env(safe-area-inset-top,0px),8px)] pb-0.5 select-none z-30 shrink-0 text-[#121312]/90 dark:text-white/90 cursor-pointer hover:opacity-100 active:opacity-75 transition-opacity"
    >
      {/* Sinyal Seluler, Wifi, dan Persentase Baterai Ringkas di Kanan Atas */}
      <div className="flex items-center gap-2">
        {/* Sinyal Seluler Sesuai Koneksi Perangkat */}
        <div className="flex items-center gap-0.5" title={t('status_bar.cellular_signal', { type: cellularLabel })}>
          <Signal size={12} strokeWidth={1.75} />
          <span className="text-[8.5px] font-mono font-bold tracking-tight">{cellularLabel}</span>
        </div>

        {/* Wi-Fi / Status Koneksi Perangkat */}
        {!isOnline ? (
          <div className="flex items-center gap-0.5 text-neutral-400 dark:text-neutral-500" title={t('status_bar.offline_notice')}>
            <WifiOff size={12} strokeWidth={1.75} />
            <span className="text-[7.5px] font-mono tracking-tighter">OFFLINE</span>
          </div>
        ) : isWifiOn ? (
          <div title={networkType === 'cellular' ? t('status_bar.cellular_data') : t('status_bar.wifi_connected')}>
            <Wifi size={12} strokeWidth={1.75} />
          </div>
        ) : (
          <div className="flex items-center gap-0.5 opacity-50" title={t('status_bar.wifi_disconnected')}>
            <span className="text-[8px] font-mono">NO WIFI</span>
          </div>
        )}

        {/* Status Baterai Perangkat Real-time */}
        <div
          className="flex items-center gap-1.5"
          title={t('status_bar.system_battery_status', {
            level: safeBattery,
            charging: isBatteryCharging ? t('status_bar.charging_suffix') : '',
          })}
        >
          <span
            className={`text-[11px] font-mono font-semibold tabular-nums ${
              isCritical
                ? 'text-[#E5202A] font-bold animate-pulse'
                : isLowBattery
                ? 'text-amber-500 font-bold'
                : ''
            }`}
          >
            {safeBattery}%
          </span>

          {/* Glyph Baterai Nothing OS yang proporsional sesuai level perangkat */}
          <div
            className={`w-[18px] h-[9.5px] rounded-[2.5px] border-[1.2px] px-[1px] py-[1px] flex items-center relative ${
              isCritical
                ? 'border-[#E5202A]'
                : isLowBattery
                ? 'border-amber-500'
                : 'border-current'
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
                  : 'bg-current'
              }`}
              style={{ width: `${Math.min(100, Math.max(8, safeBattery))}%` }}
            />

            {/* Ikon Petir saat perangkat mengisi daya */}
            {isBatteryCharging && (
              <Zap
                size={8}
                className="absolute inset-0 m-auto text-[#E5202A] fill-[#E5202A] dark:text-[#E5202A]"
              />
            )}

            {/* Kutub baterai */}
            <div
              className={`w-[1.5px] h-[4px] absolute -right-[2.5px] top-[1.5px] rounded-r-[1px] ${
                isCritical
                  ? 'bg-[#E5202A]'
                  : isLowBattery
                  ? 'bg-amber-500'
                  : 'bg-current'
              }`}
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default StatusBar;
