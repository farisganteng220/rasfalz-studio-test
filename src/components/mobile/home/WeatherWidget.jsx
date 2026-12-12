import React from 'react';
import { useWeather } from '../../../hooks/useWeather';
import { DotIcon } from './DotIcon';
import { DotMatrixText } from './DotMatrixText';

/**
 * WeatherWidget (Baris 2 Kanan)
 * Widget cuaca bulat besar dengan ikon awan dot-matrix, suhu dot-matrix, dan nama kota
 * Terhubung ke Open-Meteo via useWeather hook
 */
export const WeatherWidget = () => {
  const { data, loading, isRefreshing, refresh } = useWeather();

  const handleTap = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    refresh();
  };

  const cityName = data?.locationName?.split(',')?.[0]?.trim() || 'Jakarta';
  const temperature = data?.temp ?? 28;

  return (
    <button
      type="button"
      onClick={handleTap}
      aria-label={`Cuaca: ${data?.condition || 'Cerah berawan'}, suhu ${temperature}°C di ${cityName}. Ketuk untuk segarkan.`}
      className="w-full aspect-square rounded-[15px] min-[390px]:rounded-[15px] bg-white dark:bg-[#1A1C1B] border border-black/[0.08] dark:border-white/[0.08] backdrop-blur-xl p-3 flex flex-col items-center justify-center text-center shadow-sm cursor-pointer select-none relative overflow-hidden transition-all duration-150 active:scale-[0.96] outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] hover:border-black/10 dark:hover:border-white/10"
    >
      {/* Loading Pulse */}
      {loading && !data ? (
        <div className="w-full h-full flex flex-col items-center justify-center animate-pulse gap-1.5">
          <div className="w-10 h-7 rounded-full bg-black/10 dark:bg-white/10" />
          <div className="w-12 h-4 rounded bg-black/10 dark:bg-white/10" />
          <div className="w-14 h-2.5 rounded bg-black/10 dark:bg-white/10" />
        </div>
      ) : (
        <>
          {/* Ikon Awan dari Titik-Titik (Dot-Matrix Cloud) */}
          <div className={`transition-transform duration-300 text-[#121312] dark:text-[#EEF1EE] ${isRefreshing ? 'rotate-12' : ''}`}>
            <DotIcon type="cloud" size={62} color="currentColor" />
          </div>

          {/* Suhu Dot-Matrix */}
          <DotMatrixText className="text-[26px] min-[390px]:text-[28px] font-bold text-[#121312] dark:text-[#EEF1EE] mt-0.5 leading-none">
            {temperature}°C
          </DotMatrixText>

          {/* Nama Kota di Bawahnya */}
          <span className="text-[12.5px] min-[390px]:text-[13px] font-medium text-[#767977] dark:text-[#9DA19F] font-sans truncate max-w-[124px] mt-1 tracking-tight">
            {cityName}
          </span>
        </>
      )}
    </button>
  );
};

export default WeatherWidget;
