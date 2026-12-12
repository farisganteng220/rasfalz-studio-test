import React, { useState, useRef } from 'react';
import { Volume2, Volume1, Volume, VolumeX } from 'lucide-react';
import { useAudioStore } from '../../../store/useAudioStore';
import { useTranslation } from '../../../i18n';

export const VolumeSlider = () => {
  const { t } = useTranslation();
  const { volume, setVolume, isMuted, toggleMute } = useAudioStore();
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef(null);

  const displayVolume = isMuted ? 0 : Math.round(volume * 100);

  // Determine speaker icon based on level
  const renderSpeakerIcon = () => {
    if (isMuted || volume === 0) {
      return <VolumeX size={20} className="text-[#E31B23] transition-colors" />;
    }
    if (volume <= 0.33) {
      return <Volume size={20} className="text-[#121312] dark:text-white transition-colors" />;
    }
    if (volume <= 0.66) {
      return <Volume1 size={20} className="text-[#121312] dark:text-white transition-colors" />;
    }
    return <Volume2 size={20} className="text-[#121312] dark:text-white transition-colors" />;
  };

  const handlePointerDown = (e) => {
    setIsDragging(true);
    updateVolumeFromPointer(e);
    if (trackRef.current) {
      trackRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    updateVolumeFromPointer(e);
  };

  const handlePointerUp = (e) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        if (trackRef.current && trackRef.current.hasPointerCapture(e.pointerId)) {
          trackRef.current.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}
    }
  };

  const updateVolumeFromPointer = (e) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    if (isMuted && pos > 0) {
      toggleMute();
    }
    setVolume(pos);
  };

  const handleIconClick = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    toggleMute();
  };

  const handleKeyDown = (e) => {
    let nextVol = volume;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextVol = Math.min(1, volume + 0.05);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextVol = Math.max(0, volume - 0.05);
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextVol = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextVol = 1;
    } else {
      return;
    }
    if (isMuted) toggleMute();
    setVolume(nextVol);
  };

  return (
    <div
      ref={trackRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      role="slider"
      tabIndex={0}
      aria-label={t('quick_settings.volume_control')}
      aria-valuenow={displayVolume}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={`${displayVolume}%`}
      className="relative w-full h-[52px] rounded-full bg-[#E5E5EA] dark:bg-[#2C2C2E] overflow-hidden select-none cursor-pointer touch-none focus-visible:ring-2 focus-visible:ring-[#E31B23] outline-none transition-colors duration-200"
    >
      {/* Filled Track from Left with Rounded Ends */}
      <div
        className="absolute top-0 left-0 bottom-0 bg-[#D1D1D6] dark:bg-[#5A5A5E] rounded-full transition-all duration-75"
        style={{ width: `${displayVolume}%` }}
      />

      {/* Left Icon (Tap to Mute/Unmute) */}
      <button
        type="button"
        onClick={handleIconClick}
        aria-label={isMuted ? t('quick_settings.unmute') : t('quick_settings.mute')}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-1 flex items-center justify-center rounded-full hover:bg-black/10 active:scale-95 transition-transform"
      >
        {renderSpeakerIcon()}
      </button>

      {/* Percentage Readout (Visible during drag or centered text) */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex items-center">
        <span
          className={`font-mono text-xs font-semibold tracking-tight transition-opacity duration-150 ${
            isDragging || isMuted ? 'opacity-100 text-[#121312] dark:text-white' : 'opacity-70 text-[#767977] dark:text-[#9A9A9F]'
          }`}
        >
          {isMuted ? t('quick_settings.muted') : `${displayVolume}%`}
        </span>
      </div>
    </div>
  );
};

export default VolumeSlider;
