import React from 'react';
import { useClock } from '../../../hooks/useClock';
import { DotMatrixText } from './DotMatrixText';

/**
 * DigitalClockWidget (Baris 1 - Selebar 2 Kolom)
 * Struktur tetap: kartu jam, jam dot-matrix 24 jam, tanggal di bawahnya.
 * Gaya dirapikan: titik detik sejajar jam, permukaan kartu seragam, tanpa glow.
 */
export const DigitalClockWidget = () => {
  const { hours, minutes, seconds, isEvenSecond, shortDateString, accessibleLabel } = useClock();

  return (
    <div
      role="region"
      aria-label={accessibleLabel}
      className="w-full h-full rounded-[18px] bg-white/90 dark:bg-[#151716] border border-black/[0.06] dark:border-white/[0.07] px-5 py-3 flex flex-col justify-center items-center shadow-[0_1px_2px_rgba(0,0,0,0.04)] select-none relative overflow-hidden transition-colors"
    >
      {/* Jam dot-matrix + titik detik, sejajar secara vertikal */}
      <div className="flex items-center justify-center gap-2.5 leading-none">
        {/* Penyeimbang agar angka jam tetap tepat di tengah */}
        <span aria-hidden="true" className="w-[6px] h-[6px] shrink-0" />

        <DotMatrixText
          className="text-[52px] min-[390px]:text-[58px] font-bold text-[#121312] dark:text-[#EEF1EE] tracking-wider"
        >
          {hours}:{minutes}
        </DotMatrixText>

        <span
          className={`w-[6px] h-[6px] rounded-full bg-[#FF2D2D] shrink-0 transition-opacity duration-200 motion-reduce:opacity-100 ${
            isEvenSecond ? 'opacity-100' : 'opacity-25'
          }`}
          title={`Detik ke-${seconds}`}
        />
      </div>

      {/* Tanggal */}
      <div className="mt-2">
        <span className="text-[12.5px] font-medium text-[#121312]/45 dark:text-[#EEF1EE]/40 tracking-wide font-sans">
          {shortDateString}
        </span>
      </div>
    </div>
  );
};

export default DigitalClockWidget;
