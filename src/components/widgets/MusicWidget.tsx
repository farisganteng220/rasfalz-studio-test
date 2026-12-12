import React, { useState } from 'react';
import { Play, Pause, SkipForward, SkipBack } from 'lucide-react';
import { useAudioStore } from '../../store/useAudioStore';
import { useTranslation } from '../../i18n';

export interface MusicWidgetProps {
  variant?: 'card' | 'nothing';
  className?: string;
  onOpenApp?: () => void;
}

export const MusicWidget: React.FC<MusicWidgetProps> = ({
  variant = 'nothing',
  className = '',
  onOpenApp,
}) => {
  const { t } = useTranslation();
  const {
    currentTrack,
    isPlaying: storePlaying,
    togglePlay,
    nextTrack,
    prevTrack,
    progress: storeProgress,
    currentTime,
    duration,
    seek,
  } = useAudioStore();

  const [localPlaying, setLocalPlaying] = useState(false);
  const isPlaying = storePlaying || localPlaying;

  const handleTogglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      togglePlay();
    } catch {
      // fallback
    }
    setLocalPlaying(!isPlaying);
  };

  const trackTitle = currentTrack?.title || 'Midnight Echoes';
  const trackArtist = currentTrack?.artist || 'Rasfalz Sound Lab';

  // Desktop Card Variant
  if (variant === 'card') {
    const formatTime = (seconds: number) => {
      if (isNaN(seconds) || seconds < 0) return '00:00';
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };
    const currentDuration = duration > 0 ? duration : currentTrack?.duration || 0;

    return (
      <div
        className={`w-full h-[210px] rounded-[15px] p-4 sm:p-5 bg-white/70 dark:bg-black/50 backdrop-blur-xl border border-black/10 dark:border-white/10 hover:border-black/20 dark:hover:border-white/20 text-neutral-900 dark:text-white transition-all duration-300 flex flex-col justify-between select-none relative overflow-hidden group shadow-sm ${className}`.trim()}
        role="region"
        aria-label={t('apps.music.name')}
      >
        <div className="flex items-center justify-between relative z-10">
          <span className="text-[10px] font-mono tracking-widest text-neutral-500 dark:text-white/40 uppercase font-medium">
            NOW PLAYING
          </span>
          <div className="flex items-end gap-[3px] h-3 px-1">
            <span className={`w-[2px] bg-neutral-800 dark:bg-white rounded-full transition-all duration-300 ${isPlaying ? 'h-3 animate-pulse' : 'h-1 opacity-30'}`} />
            <span className={`w-[2px] bg-neutral-800 dark:bg-white rounded-full transition-all duration-300 ${isPlaying ? 'h-2 animate-pulse [animation-delay:150ms]' : 'h-1.5 opacity-30'}`} />
            <span className={`w-[2px] bg-neutral-800 dark:bg-white rounded-full transition-all duration-300 ${isPlaying ? 'h-3.5 animate-pulse [animation-delay:300ms]' : 'h-1 opacity-30'}`} />
          </div>
        </div>

        <div className="flex items-center gap-3.5 relative z-10 my-auto">
          <button
            onClick={onOpenApp}
            className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-xl overflow-hidden flex-shrink-0 border border-black/10 dark:border-white/10 hover:border-black/25 dark:hover:border-white/25 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shadow-md bg-neutral-200 dark:bg-neutral-900"
            title={`${t('common.open')} ${t('apps.music.name')}`}
            aria-label={`${t('common.open')} ${t('apps.music.name')}: ${trackTitle}`}
          >
            {currentTrack?.coverUrl ? (
              <img src={currentTrack.coverUrl} alt={trackTitle} className={`w-full h-full object-cover transition-transform duration-500 ${isPlaying ? 'scale-105' : 'scale-100'}`} />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-black/5 dark:bg-white/5 text-neutral-500 font-mono text-[10px]">
                MUSIC
              </div>
            )}
          </button>

          <div className="min-w-0 flex-1">
            <h3 onClick={onOpenApp} className="font-medium text-sm text-neutral-900 hover:text-neutral-700 dark:text-white dark:hover:text-white/80 truncate cursor-pointer transition-colors leading-snug">
              {trackTitle}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-white/40 truncate mt-0.5 font-normal tracking-normal">
              {trackArtist}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={prevTrack}
              className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
              title={t('music_app.prev')}
              aria-label={t('music_app.prev')}
            >
              <SkipBack size={14} />
            </button>
            <button
              onClick={handleTogglePlay}
              className="w-9 h-9 rounded-full bg-neutral-900 text-white dark:bg-white dark:text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer"
              title={isPlaying ? t('music_app.pause') : t('music_app.play')}
              aria-label={isPlaying ? t('music_app.pause') : t('music_app.play')}
            >
              {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="ml-0.5" />}
            </button>
            <button
              onClick={nextTrack}
              className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
              title={t('music_app.next')}
              aria-label={t('music_app.next')}
            >
              <SkipForward size={14} />
            </button>
          </div>
        </div>

        <div className="space-y-1.5 relative z-10">
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const pct = Math.max(0, Math.min(100, (clickX / rect.width) * 100));
              seek(pct);
            }}
            className="relative w-full py-1.5 cursor-pointer flex items-center"
          >
            <div className="w-full bg-black/10 dark:bg-white/10 rounded-full overflow-hidden h-[2px]">
              <div className="h-full bg-neutral-900 dark:bg-white rounded-full transition-all duration-150" style={{ width: `${storeProgress}%` }} />
            </div>
          </div>
          <div className="flex justify-between items-center text-[10px] font-mono text-neutral-500 dark:text-white/35 tabular-nums">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(currentDuration)}</span>
          </div>
        </div>
      </div>
    );
  }

  // 1:1 Aspect-Square Nothing OS Bento Widget (Smartphone)
  return (
    <div className={`aspect-square w-full bg-white/80 dark:bg-[#121212] border border-black/10 dark:border-white/10 rounded-[15px] p-3.5 flex flex-col justify-between select-none shadow-sm dark:shadow-lg dark:shadow-black/40 backdrop-blur-md transition-colors ${className}`.trim()}>
      {/* Top Row: Mini Vinyl & Tactile Play Button */}
      <div className="flex items-center justify-between">
        {/* Mini Rotating Vinyl */}
        <div className={`w-8 h-8 rounded-full bg-neutral-800 dark:bg-neutral-950 border border-neutral-400 dark:border-neutral-700 flex items-center justify-center relative ${isPlaying ? 'animate-[spin_4s_linear_infinite]' : ''}`}>
          <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 dark:bg-[#121212] border border-neutral-500 dark:border-neutral-600 flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-[#D71920]" />
          </div>
        </div>

        {/* Tactile Play/Pause Button */}
        <button
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="w-7 h-7 rounded-full bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 border border-black/10 dark:border-white/10 flex items-center justify-center text-neutral-900 dark:text-white active:scale-90 transition-transform cursor-pointer"
        >
          {isPlaying ? (
            <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg className="w-3 h-3 fill-current translate-x-0.5" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
      </div>

      {/* Middle: Track Title & Artist (Truncated) */}
      <div className="flex flex-col gap-0.5 pr-1">
        <span className="text-xs font-medium text-neutral-900 dark:text-white truncate">
          {trackTitle}
        </span>
        <span className="text-[10px] font-sans text-neutral-600 dark:text-neutral-400 truncate">
          {trackArtist}
        </span>
      </div>

      {/* Bottom: Hairline Scrubber Timeline with Nothing Red Dot */}
      <div className="w-full relative py-1 flex items-center">
        <div className="w-full h-[2px] bg-neutral-200 dark:bg-neutral-800 rounded-full relative overflow-hidden">
          <div className={`h-full bg-neutral-700 dark:bg-neutral-400 ${isPlaying ? 'w-1/2' : 'w-1/4'} transition-all duration-300`} />
        </div>
        <div 
          className="absolute w-2 h-2 rounded-full bg-[#D71920] shadow-[0_0_6px_rgba(215,25,32,0.8)] -translate-x-1/2 transition-all duration-300" 
          style={{ left: isPlaying ? '50%' : '25%' }}
        />
      </div>
    </div>
  );
};

export default MusicWidget;
