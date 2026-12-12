import React from 'react';
import { useWeather } from '../../../hooks/useWeather';

export const TemperatureWidget = () => {
  const { data, loading, error, isGps, isRefreshing, toggleSource } = useWeather();

  const handleTap = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    toggleSource();
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      aria-label={`Suhu lokasi: ${data?.temp ?? 27}°C di ${data?.locationName || 'Jakarta'}. Sumber: ${
        isGps ? 'GPS' : 'Kota Default'
      }. Ketuk untuk ganti sumber.`}
      className="col-span-4 h-[58px] sm:h-[60px] w-full rounded-[15px] bg-white text-[#111111] px-5 py-2.5 flex items-center justify-between shadow-[0_4px_16px_-2px_rgba(0,0,0,0.07),0_2px_6px_-1px_rgba(0,0,0,0.04)] cursor-pointer select-none relative overflow-hidden transition-transform duration-150 active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-[#E5202A] text-left"
    >
      {loading && !data ? (
        <div className="w-full flex items-center justify-between animate-pulse">
          <div className="w-20 h-7 rounded bg-[#E6E6E6]" />
          <div className="flex flex-col items-end gap-1.5">
            <div className="w-28 h-3 rounded bg-[#E6E6E6]" />
            <div className="w-36 h-2 rounded bg-[#E6E6E6]" />
          </div>
        </div>
      ) : error && !data ? (
        <div className="w-full flex items-center justify-between text-xs text-[#8A8A8F]">
          <span>Data cuaca tidak tersedia</span>
          <span className="text-[#E5202A] font-mono uppercase font-bold text-[10px]">Coba Lagi</span>
        </div>
      ) : (
        <>
          {/* Kiri: Angka Suhu Tebal 26px Dot-Matrix + Simbol °C 17px (Optical Balance) */}
          <div className="flex items-baseline gap-0.5">
            <span
              className="text-[26px] font-bold tracking-tight text-[#111111] leading-none tabular-nums"
              style={{ fontFamily: '"Doto", "DotGothic16", monospace', fontFeatureSettings: '"tnum"' }}
            >
              {data?.temp ?? 27}
            </span>
            <span
              className="text-[17px] font-semibold text-[#111111] leading-none"
              style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}
            >
              °C
            </span>
          </div>

          {/* Kanan: Titik Status 8px + Nama Lokasi 12px + Detail Suhu */}
          <div className="flex flex-col items-end justify-center min-w-0 pl-2">
            <div className="flex items-center gap-1.5 max-w-[210px] truncate">
              {/* Titik Indikator Status Bulat 8px (Merah dengan ring mikro bila GPS, Abu bila Default) */}
              <span
                className={`w-2 h-2 rounded-full shrink-0 transition-all ${
                  isGps
                    ? 'bg-[#E5202A] ring-2 ring-[#E5202A]/20'
                    : 'bg-[#8A8A8F]'
                } ${isRefreshing ? 'animate-ping' : ''}`}
                title={isGps ? 'Lokasi GPS Aktif' : 'Kota Default'}
              />
              <span
                className="text-[12px] font-medium text-[#111111] truncate tracking-tight font-sans"
                style={{ fontFamily: '"Sora", "Space Grotesk", sans-serif' }}
              >
                {data?.locationName || 'Jakarta, DKI Jakarta'}
              </span>
            </div>

            {/* Terasa X° · T X° R X° */}
            <span className="text-[10px] text-[#8A8A8F] font-sans tracking-tight mt-0.5 tabular-nums">
              Terasa {data?.apparentTemp ?? 29}° · T {data?.tempMax ?? 31}° R {data?.tempMin ?? 23}°
            </span>
          </div>
        </>
      )}
    </button>
  );
};

export default TemperatureWidget;
