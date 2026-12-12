import React, { useState, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  Repeat,
  Music2,
} from 'lucide-react';
import { useAudioStore } from '../../../store/useAudioStore';
import { useTranslation } from '../../../i18n';

export const MediaCard = () => {
  const { t } = useTranslation();
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    progress,
    currentTime,
    duration,
    isRepeat,
    toggleRepeat,
  } = useAudioStore();

  const [isLiked, setIsLiked] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekVal, setSeekVal] = useState(0);
  const progressBarRef = useRef(null);

  const displayProgress = isSeeking ? seekVal : progress || 0;

  // Format mm:ss
  const formatTime = (secs) => {
    if (!secs || isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSeekPointerDown = (e) => {
    setIsSeeking(true);
    updateSeekFromPointer(e);
    if (progressBarRef.current) {
      progressBarRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handleSeekPointerMove = (e) => {
    if (!isSeeking) return;
    updateSeekFromPointer(e);
  };

  const handleSeekPointerUp = (e) => {
    if (isSeeking) {
      seek(seekVal);
      setIsSeeking(false);
      try {
        if (progressBarRef.current && progressBarRef.current.hasPointerCapture(e.pointerId)) {
          progressBarRef.current.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}
    }
  };

  const updateSeekFromPointer = (e) => {
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const percent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    setSeekVal(percent);
  };

  const handlePlayToggle = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(10); } catch (_) {}
    }
    togglePlay();
  };

  return (
    <div
      role="region"
      aria-label={`${t('apps.music.name')} Media Card`}
      className="relative w-full rounded-[16px] bg-neutral-100 dark:bg-white/[0.05] border border-black/[0.04] dark:border-white/[0.06] p-3 flex flex-col gap-2.5 select-none"
    >
      {/* Track row */}
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-[10px] bg-neutral-200 dark:bg-white/[0.08] bg-cover bg-center flex items-center justify-center flex-shrink-0 overflow-hidden"
          style={
            currentTrack?.coverUrl
              ? { backgroundImage: `url(${currentTrack.coverUrl})` }
              : undefined
          }
        >
          {!currentTrack?.coverUrl && (
            <Music2 size={16} strokeWidth={2} className="text-[#121312]/40 dark:text-[#EEF1EE]/40" />
          )}
        </div>

        <div className="flex flex-col min-w-0 flex-1 leading-tight">
          <span className="text-[12.5px] font-medium text-[#121312] dark:text-[#EEF1EE] truncate">
            {currentTrack?.title || 'Resonance'}
          </span>
          <span className="text-[10.5px] text-[#121312]/45 dark:text-[#EEF1EE]/45 truncate mt-0.5">
            {currentTrack?.artist || 'HOME'}
          </span>
        </div>

        <button
          type="button"
          onClick={handlePlayToggle}
          aria-label={isPlaying ? t('music_app.pause') : t('music_app.play')}
          className="w-8 h-8 rounded-full bg-[#121312] text-white dark:bg-[#EEF1EE] dark:text-[#121312] flex items-center justify-center flex-shrink-0 active:scale-90 transition-transform cursor-pointer focus-visible:ring-2 focus-visible:ring-[#121312] dark:focus-visible:ring-[#EEF1EE] outline-none"
        >
          {isPlaying ? (
            <Pause size={13} strokeWidth={2.2} />
          ) : (
            <Play size={13} strokeWidth={2.2} className="ml-0.5" />
          )}
        </button>
      </div>

      {/* Progress */}
      <div
        ref={progressBarRef}
        onPointerDown={handleSeekPointerDown}
        onPointerMove={handleSeekPointerMove}
        onPointerUp={handleSeekPointerUp}
        onPointerCancel={handleSeekPointerUp}
        role="slider"
        tabIndex={0}
        aria-label={t('music_app.now_playing')}
        aria-valuenow={Math.round(displayProgress)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative w-full h-4 flex items-center cursor-pointer touch-none focus-visible:ring-2 focus-visible:ring-[#121312] dark:focus-visible:ring-[#EEF1EE] rounded-full outline-none"
      >
        <div className="w-full h-1 bg-black/[0.12] dark:bg-white/[0.15] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#121312] dark:bg-[#EEF1EE] rounded-full transition-all duration-75"
            style={{ width: `${displayProgress}%` }}
          />
        </div>
        <div
          className={`w-2.5 h-2.5 rounded-full bg-[#121312] dark:bg-[#EEF1EE] absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none transition-transform ${
            isSeeking ? 'scale-125' : ''
          }`}
          style={{ left: `${displayProgress}%` }}
        />
      </div>

      {/* Time & controls */}
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[9.5px] text-[#121312]/45 dark:text-[#EEF1EE]/45 truncate">
          {formatTime(currentTime)} / {formatTime(duration || currentTrack?.duration)}
        </span>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            type="button"
            onClick={prevTrack}
            aria-label={t('quick_settings.prev_track')}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#121312]/60 dark:text-[#EEF1EE]/60 hover:bg-black/[0.05] dark:hover:bg-white/[0.07] active:scale-90 transition-all cursor-pointer"
          >
            <SkipBack size={15} strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={nextTrack}
            aria-label={t('quick_settings.next_track')}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#121312]/60 dark:text-[#EEF1EE]/60 hover:bg-black/[0.05] dark:hover:bg-white/[0.07] active:scale-90 transition-all cursor-pointer"
          >
            <SkipForward size={15} strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => setIsLiked(!isLiked)}
            aria-label={isLiked ? t('quick_settings.remove_favorite') : t('quick_settings.add_favorite')}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#121312]/60 dark:text-[#EEF1EE]/60 hover:bg-black/[0.05] dark:hover:bg-white/[0.07] active:scale-90 transition-all cursor-pointer"
          >
            <Heart size={14} strokeWidth={2} className={isLiked ? 'fill-current' : ''} />
          </button>

          <button
            type="button"
            onClick={toggleRepeat}
            aria-label={isRepeat ? t('quick_settings.turn_off_repeat') : t('quick_settings.turn_on_repeat')}
            className={`w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition-all cursor-pointer ${
              isRepeat
                ? 'bg-neutral-200/80 dark:bg-white/[0.12] text-[#121312] dark:text-[#EEF1EE]'
                : 'text-[#121312]/60 dark:text-[#EEF1EE]/60 hover:bg-black/[0.05] dark:hover:bg-white/[0.07]'
            }`}
          >
            <Repeat size={14} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaCard;
