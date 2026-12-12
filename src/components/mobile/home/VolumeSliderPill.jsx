import React, { useRef, useState } from 'react';
import { Volume2, Volume1, VolumeX } from 'lucide-react';
import { useAudioStore } from '../../../store/useAudioStore';

/**
 * VolumeSliderPill (Baris 3 Kanan)
 * Slider pill horizontal untuk mengontrol volume pemutar Musik.
 * Thumb bulat putih berisi ikon speaker, dengan dua titik kecil di trek.
 * Draggable & touch-friendly.
 */
export const VolumeSliderPill = () => {
  const { volume, setVolume, isMuted } = useAudioStore();
  const trackRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const activeVol = isMuted ? 0 : (volume ?? 0.8);

  const calculateVolumeFromEvent = (clientX) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const padding = 20; // radius thumb offset
    const availableWidth = rect.width - padding * 2;
    const relativeX = clientX - rect.left - padding;
    const ratio = Math.max(0, Math.min(1, relativeX / availableWidth));
    setVolume(ratio);
  };

  const handlePointerDown = (e) => {
    setIsDragging(true);
    calculateVolumeFromEvent(e.clientX);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const handlePointerMove = (e) => {
    calculateVolumeFromEvent(e.clientX);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);
  };

  const renderSpeakerIcon = () => {
    if (activeVol === 0) return <VolumeX size={23} strokeWidth={2.2} className="currentColor" />;
    if (activeVol < 0.5) return <Volume1 size={23} strokeWidth={2.2} className="currentColor" />;
    return <Volume2 size={23} strokeWidth={2.2} className="currentColor" />;
  };

  return (
    <div
      ref={trackRef}
      onPointerDown={handlePointerDown}
      role="slider"
      aria-label="Pengatur Volume Musik"
      aria-valuenow={Math.round(activeVol * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      tabIndex={0}
      className="w-full h-full rounded-full bg-white dark:bg-[#1A1C1B] border border-black/[0.08] dark:border-white/[0.08] backdrop-blur-xl relative px-2.5 flex items-center select-none cursor-pointer shadow-sm touch-none outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] transition-colors"
    >
      {/* Background Track Line & Active Progress Bar */}
      <div className="absolute left-6 right-6 h-[3px] bg-black/[0.08] dark:bg-white/[0.08] rounded-full pointer-events-none overflow-hidden">
        <div
          className="h-full bg-black/30 dark:bg-white/40 rounded-full transition-all duration-75"
          style={{ width: `${activeVol * 100}%` }}
        />
      </div>

      {/* Dua Titik Kecil di Trek (Khas Audio Hardware Nothing OS) */}
      <div className="absolute left-[33%] w-1.5 h-1.5 rounded-full bg-black/15 dark:bg-white/20 pointer-events-none" />
      <div className="absolute left-[66%] w-1.5 h-1.5 rounded-full bg-black/15 dark:bg-white/20 pointer-events-none" />

      {/* Thumb Bulat dengan Ikon Speaker di Dalamnya */}
      <div
        className="relative z-10 w-[40px] h-[40px] min-[390px]:w-[42px] min-[390px]:h-[42px] rounded-full bg-[#121312] text-[#EEF1EE] dark:bg-[#EEF1EE] dark:text-[#111111] shadow-[0_2px_8px_rgba(0,0,0,0.25)] flex items-center justify-center transition-transform active:scale-95 pointer-events-none"
        style={{
          marginLeft: `calc(${activeVol} * (100% - 40px))`,
          transition: isDragging ? 'none' : 'margin-left 0.1s ease-out',
        }}
      >
        {renderSpeakerIcon()}
      </div>
    </div>
  );
};

export default VolumeSliderPill;
