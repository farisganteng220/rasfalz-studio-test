import React from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { useAudioStore } from '../../../store/useAudioStore';
import { useTranslation } from '../../../i18n';

/**
 * MusicPlayerWidget (Smartphone Homepage)
 * Susunan tetap sama: status di atas, info lagu di tengah, kontrol di bawah.
 * Gaya dirapikan: satu badge status, tipografi tenang, progres hairline solid.
 */
export const MusicPlayerWidget = ({ onOpenApp }) => {
  const { t } = useTranslation();
  const {
    currentTrack,
    isPlaying,
    progress,
    currentTime,
    duration,
    togglePlay,
    nextTrack,
    prevTrack,
  } = useAudioStore();

  const haptic = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
  };

  const handleOpenMusic = (e) => {
    e.stopPropagation();
    haptic();
    if (onOpenApp) {
      onOpenApp('music', '/music');
    }
  };

  const handleTogglePlay = (e) => {
    e.stopPropagation();
    haptic();
    togglePlay();
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    haptic();
    prevTrack();
  };

  const handleNext = (e) => {
    e.stopPropagation();
    haptic();
    nextTrack();
  };

  const currentProgress = duration > 0
    ? Math.min(100, Math.max(0, (currentTime / duration) * 100))
    : (progress || 0);

  const trackTitle = currentTrack?.title || 'Resonance';
  const trackArtist = currentTrack?.artist || 'HOME';

  const playingText = t('music_app.playing_status');
  const statusLabel = isPlaying
    ? (playingText && !playingText.includes('.') && playingText.length <= 10 ? playingText : 'PLAYING')
    : 'AUDIO';

  return (
    <div
      role="region"
      aria-label={`${t('apps.music.name')}: ${trackTitle} - ${trackArtist}`}
      className="music-player-widget w-full h-full rounded-[18px] bg-white/90 dark:bg-[#151716] border border-black/[0.06] dark:border-white/[0.07] p-3.5 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.04)] relative overflow-hidden select-none outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] transition-colors"
    >
      {/* Baris status */}
      <div className="w-full flex items-center justify-start shrink-0">
        <div className="flex items-center gap-1.5 px-2 py-[3px] rounded-full bg-black/[0.04] dark:bg-white/[0.05]">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
              isPlaying ? 'bg-[#FF2D2D]' : 'bg-black/25 dark:bg-white/25'
            }`}
          />
          <span className="text-[8.5px] font-mono tracking-[0.12em] uppercase text-[#767977] dark:text-[#9DA19F] font-semibold leading-none">
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Info lagu + progres */}
      <div
        onClick={handleOpenMusic}
        role="button"
        tabIndex={0}
        aria-label={`${t('common.open')} ${t('apps.music.name')}: ${trackTitle}`}
        className="w-full cursor-pointer shrink-0 my-auto py-0.5 outline-none"
      >
        <h4 className="text-[13px] font-semibold text-[#121312] dark:text-[#EEF1EE] truncate tracking-tight leading-tight">
          {trackTitle}
        </h4>
        <p className="text-[10px] text-[#121312]/45 dark:text-[#EEF1EE]/40 truncate leading-tight mt-1">
          {trackArtist}
        </p>

        <div className="w-full mt-2.5">
          <div className="w-full h-[2px] bg-black/[0.07] dark:bg-white/[0.08] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#121312]/80 dark:bg-[#EEF1EE]/80 rounded-full transition-all duration-150"
              style={{ width: `${currentProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Kontrol */}
      <div className="w-full flex items-center justify-center gap-3 shrink-0">
        <button
          type="button"
          onClick={handlePrev}
          aria-label={t('music_app.prev')}
          title={t('music_app.prev')}
          style={{ width: '28px', height: '28px', minWidth: '28px', minHeight: '28px', maxWidth: '28px', maxHeight: '28px', padding: 0 }}
          className="no-min-tap rounded-full flex items-center justify-center text-[#121312]/60 dark:text-[#EEF1EE]/60 hover:text-[#121312] dark:hover:text-[#EEF1EE] active:scale-90 transition-all outline-none cursor-pointer shrink-0"
        >
          <SkipBack size={13} strokeWidth={2.2} fill="currentColor" />
        </button>

        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? t('music_app.pause') : t('music_app.play')}
          title={isPlaying ? t('music_app.pause') : t('music_app.play')}
          style={{ width: '34px', height: '34px', minWidth: '34px', minHeight: '34px', maxWidth: '34px', maxHeight: '34px', padding: 0 }}
          className="no-min-tap rounded-full bg-[#121312] text-white dark:bg-[#EEF1EE] dark:text-[#121312] flex items-center justify-center active:scale-95 transition-transform outline-none cursor-pointer shrink-0"
        >
          {isPlaying ? (
            <Pause size={13} strokeWidth={2.4} fill="currentColor" />
          ) : (
            <Play size={13} strokeWidth={2.4} fill="currentColor" className="ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label={t('music_app.next')}
          title={t('music_app.next')}
          style={{ width: '28px', height: '28px', minWidth: '28px', minHeight: '28px', maxWidth: '28px', maxHeight: '28px', padding: 0 }}
          className="no-min-tap rounded-full flex items-center justify-center text-[#121312]/60 dark:text-[#EEF1EE]/60 hover:text-[#121312] dark:hover:text-[#EEF1EE] active:scale-90 transition-all outline-none cursor-pointer shrink-0"
        >
          <SkipForward size={13} strokeWidth={2.2} fill="currentColor" />
        </button>
      </div>
    </div>
  );
};

export default MusicPlayerWidget;
