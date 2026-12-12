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
    if (isMuted || volume === 0) return <VolumeX size={16} strokeWidth={2} />;
    if (volume <= 0.33) return <Volume size={16} strokeWidth={2} />;
    if (volume <= 0.66) return <Volume1 size={16} strokeWidth={2} />;
    return <Volume2 size={16} strokeWidth={2} />;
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
    <div className="w-full rounded-[16px] bg-neutral-100 dark:bg-white/[0.05] border border-black/[0.04] dark:border-white/[0.06] px-3.5 py-3 flex items-center gap-3 select-none">
      {/* Mute toggle */}
      <button
        type="button"
        onClick={handleIconClick}
        aria-label={isMuted ? t('quick_settings.unmute') : t('quick_settings.mute')}
        className="w-[30px] h-[30px] rounded-[10px] bg-black/[0.05] dark:bg-white/[0.07] text-[#121312]/60 dark:text-[#EEF1EE]/60 flex items-center justify-center flex-shrink-0 hover:bg-black/[0.08] dark:hover:bg-white/[0.1] active:scale-95 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#121312] dark:focus-visible:ring-[#EEF1EE] outline-none"
      >
        {renderSpeakerIcon()}
      </button>

      {/* Track */}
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
        className="relative flex-1 h-4 flex items-center cursor-pointer touch-none focus-visible:ring-2 focus-visible:ring-[#121312] dark:focus-visible:ring-[#EEF1EE] rounded-full outline-none"
      >
        <div className="w-full h-1 rounded-full bg-black/[0.12] dark:bg-white/[0.15] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#121312] dark:bg-[#EEF1EE] transition-all duration-75"
            style={{ width: `${displayVolume}%` }}
          />
        </div>
        <div
          className={`w-3 h-3 rounded-full bg-[#121312] dark:bg-[#EEF1EE] absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none transition-transform ${
            isDragging ? 'scale-125' : ''
          }`}
          style={{ left: `${displayVolume}%` }}
        />
      </div>

      {/* Value */}
      <span className="w-10 text-right font-mono text-[10px] text-[#121312]/45 dark:text-[#EEF1EE]/45 flex-shrink-0">
        {isMuted ? t('quick_settings.muted') : `${displayVolume}%`}
      </span>
    </div>
  );
};

export default VolumeSlider;
