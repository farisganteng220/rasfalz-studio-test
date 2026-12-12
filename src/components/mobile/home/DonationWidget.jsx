import React, { useState } from 'react';
import { DotIcon } from './DotIcon';
import { useTranslation } from '../../../i18n';

/**
 * DonationWidget (Baris 4 Kiri)
 * Widget berbentuk rounded rectangle dengan ikon gelas minuman dot-matrix
 * dan label kecil "Donation".
 * Efek ketuk: titik-titik berkedip sebentar sebelum berpindah halaman.
 */
export const DonationWidget = ({ onOpenApp }) => {
  const { t } = useTranslation();
  const [isBlinking, setIsBlinking] = useState(false);

  const handleClick = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }

    setIsBlinking(true);

    setTimeout(() => {
      setIsBlinking(false);
      if (onOpenApp) {
        onOpenApp('donation', '/donation');
      }
    }, 350);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={t('apps.donation.name')}
      className="w-full h-full rounded-[15px] min-[390px]:rounded-[15px] bg-[#1A1C1B] border border-white/[0.08] backdrop-blur-xl p-4 flex flex-col items-center justify-center text-center shadow-sm cursor-pointer select-none relative overflow-hidden transition-transform duration-150 active:scale-[0.96] outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] hover:border-white/10"
    >
      {/* Ikon Gelas Minuman dari Titik-Titik Putih (Dot-Matrix Cup) */}
      <div className="flex items-center justify-center">
        <DotIcon type="cup" size={62} isBlinking={isBlinking} color="#EEF1EE" />
      </div>

      {/* Label di Bawah */}
      <span className="text-[13px] min-[390px]:text-[13.5px] font-medium text-[#EEF1EE]/90 font-sans tracking-wide mt-2">
        {t('apps.donation.name')}
      </span>
    </button>
  );
};

export default DonationWidget;
