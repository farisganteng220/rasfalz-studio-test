import React, { useState, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  Repeat,
  Music2,
  Smartphone,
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
      className="relative w-full min-h-[170px] rounded-[15px] overflow-hidden p-4 flex flex-col justify-between shadow-lg select-none"
    >
      {/* Blurred Album Artwork Background with Dark Downward Gradient */}
      <div
        className="absolute inset-0 bg-cover bg-center filter blur-md scale-110 opacity-40 transition-all duration-700"
        style={{
          backgroundImage: `url(${currentTrack?.coverUrl || 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80'})`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#1C1C1E]/50 via-[#1C1C1E]/80 to-[#1C1C1E] pointer-events-none" />

      {/* Top Header Row: Source Icon & Output Device Chip */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-white/90">
          <Music2 size={16} className="text-[#E31B23]" />
          <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-neutral-300">
            {t('quick_settings.audio_lab')}
          </span>
        </div>

        {/* Output Device Chip ("phone (2)") */}
        <div className="bg-[#2C2C2E]/85 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-white/10 text-[10px] font-sans font-medium text-neutral-200 flex items-center gap-1.5 shadow-sm">
          <Smartphone size={11} className="text-neutral-400" />
          <span>phone (2)</span>
        </div>
      </div>

      {/* Middle Row: Song Title, Artist & Bright Play/Pause Button */}
      <div className="relative z-10 flex items-center justify-between gap-3 my-2">
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-sm font-bold text-white tracking-tight truncate">
            {currentTrack?.title || 'Resonance'}
          </span>
          <span className="text-xs text-[#9A9A9F] tracking-tight truncate">
            {currentTrack?.artist || 'HOME'}
          </span>
        </div>

        {/* Rounded square play/pause button (#D8EEF0) */}
        <button
          type="button"
          onClick={handlePlayToggle}
          aria-label={isPlaying ? t('music_app.pause') : t('music_app.play')}
          className="w-9 h-9 min-[390px]:w-10 min-[390px]:h-10 rounded-xl bg-[#D8EEF0] text-black flex items-center justify-center shadow-md active:scale-95 hover:brightness-105 transition-all cursor-pointer shrink-0"
        >
          {isPlaying ? (
            <Pause size={14} className="fill-black text-black" />
          ) : (
            <Play size={14} className="fill-black text-black ml-0.5" />
          )}
        </button>
      </div>

      {/* Bottom Controls Row: Previous, Progress Bar with Red Thumb, Next, Favorite, Repeat */}
      <div className="relative z-10 flex flex-col gap-1.5 pt-1">
        {/* Progress Bar Container */}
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
          className="relative w-full h-4 flex items-center cursor-pointer group touch-none"
        >
          {/* Background Track */}
          <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-75"
              style={{ width: `${displayProgress}%` }}
            />
          </div>

          {/* Accent Red Draggable Thumb */}
          <div
            className="w-3 h-3 bg-[#E31B23] rounded-full absolute top-1/2 -translate-y-1/2 -ml-1.5 shadow-[0_0_8px_rgba(227,27,35,0.7)] pointer-events-none group-hover:scale-125 transition-transform"
            style={{ left: `${displayProgress}%` }}
          />
        </div>

        {/* Time display & Controls Row */}
        <div className="flex items-center justify-between text-neutral-300">
          {/* Time Readout */}
          <span className="font-mono text-[9.5px] text-[#9A9A9F]">
            {formatTime(currentTime)} / {formatTime(duration || currentTrack?.duration)}
          </span>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            {/* Previous Track */}
            <button
              type="button"
              onClick={prevTrack}
              aria-label={t('quick_settings.prev_track')}
              className="p-1 hover:text-white active:scale-90 transition-transform cursor-pointer"
            >
              <SkipBack size={17} />
            </button>

            {/* Next Track */}
            <button
              type="button"
              onClick={nextTrack}
              aria-label={t('quick_settings.next_track')}
              className="p-1 hover:text-white active:scale-90 transition-transform cursor-pointer"
            >
              <SkipForward size={17} />
            </button>

            {/* Favorite / Liked */}
            <button
              type="button"
              onClick={() => setIsLiked(!isLiked)}
              aria-label={isLiked ? t('quick_settings.remove_favorite') : t('quick_settings.add_favorite')}
              className="p-1 hover:text-white active:scale-90 transition-transform cursor-pointer"
            >
              <Heart
                size={16}
                className={isLiked ? 'text-[#E31B23] fill-[#E31B23]' : 'text-neutral-400'}
              />
            </button>

            {/* Repeat Mode */}
            <button
              type="button"
              onClick={toggleRepeat}
              aria-label={isRepeat ? t('quick_settings.turn_off_repeat') : t('quick_settings.turn_on_repeat')}
              className={`p-1 active:scale-90 transition-transform cursor-pointer ${
                isRepeat ? 'text-[#E31B23]' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Repeat size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaCard;
