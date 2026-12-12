import React from 'react';
import { useClock } from '../../../hooks/useClock';
import { DotMatrixText } from './DotMatrixText';

/**
 * DigitalClockWidget (Baris 1 - Selebar 2 Kolom)
 * Rounded rectangle #161A18, jam dot-matrix format 24 jam, tanggal kecil, titik merah detik berkedip
 */
export const DigitalClockWidget = () => {
  const { hours, minutes, seconds, isEvenSecond, shortDateString, accessibleLabel } = useClock();

  return (
    <div
      role="region"
      aria-label={accessibleLabel}
      className="w-full h-full rounded-[15px] min-[390px]:rounded-[15px] bg-white dark:bg-[#1A1C1B] border border-black/[0.08] dark:border-white/[0.08] backdrop-blur-xl px-5 py-3 flex flex-col justify-center items-center shadow-sm select-none relative overflow-hidden transition-colors"
    >
      {/* Titik Merah Kecil #FF2D2D Sebagai Indikator Detik di Sudut Kanan Atas */}
      <div className="absolute top-4 right-5 flex items-center justify-center">
        <span
          className={`w-[6.5px] h-[6.5px] rounded-full bg-[#FF2D2D] shadow-[0_0_6px_rgba(255,45,45,0.7)] transition-opacity duration-200 motion-reduce:opacity-100 ${
            isEvenSecond ? 'opacity-100' : 'opacity-20'
          }`}
          title={`Detik ke-${seconds}`}
        />
      </div>

      {/* Jam Besar Dot-Matrix (Format 24 Jam: "14:35") */}
      <div className="flex items-center justify-center leading-none">
        <DotMatrixText
          className="text-[52px] min-[390px]:text-[58px] font-bold text-[#121312] dark:text-[#EEF1EE] tracking-wider"
        >
          {hours}:{minutes}
        </DotMatrixText>
      </div>

      {/* Tanggal di Bawahnya: "Kamis, 22 Okt" */}
      <div className="mt-1.5">
        <span
          className="text-[13.5px] font-medium text-[#767977] dark:text-[#9DA19F] tracking-wide font-sans"
        >
          {shortDateString}
        </span>
      </div>
    </div>
  );
};

export default DigitalClockWidget;
