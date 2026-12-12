import React from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { useAudioStore } from '../../../store/useAudioStore';
import { useTranslation } from '../../../i18n';

/**
 * MusicPlayerWidget (Smartphone Homepage)
 * Redesain minimalis, modern, dan simpel bergaya Nothing OS:
 * 1. Header: Pill status badge ('AUDIO' / 'PLAYING') + mini equalizer bar
 * 2. Track Info: Judul & artis dengan tipografi bersih + hairline progress bar
 * 3. Controls: Play/Pause circle sebagai focal point diapit tombol Prev & Next yang elegan
 * 4. Proporsi presisi: Bebas clipping, tidak tumpang tindih, dan nyaman dipandang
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

  const handleOpenMusic = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    if (onOpenApp) {
      onOpenApp('music', '/music');
    }
  };

  const handleTogglePlay = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    togglePlay();
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    prevTrack();
  };

  const handleNext = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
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
      className="music-player-widget w-full h-full rounded-[15px] bg-white dark:bg-[#1A1C1B] border border-black/[0.08] dark:border-white/[0.08] backdrop-blur-xl p-3 flex flex-col justify-between shadow-sm relative overflow-hidden select-none outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] hover:border-black/15 dark:hover:border-white/15 transition-colors"
    >
      {/* 1. Top Row: Status Badge & Mini Equalizer */}
      <div className="w-full flex items-center justify-between shrink-0 gap-2">
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.06] shrink-0 max-w-[90px]">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              isPlaying
                ? 'bg-[#FF2D2D] shadow-[0_0_6px_rgba(255,45,45,0.8)] animate-pulse'
                : 'bg-black/30 dark:bg-white/30'
            }`}
          />
          <span className="text-[8.5px] font-mono tracking-wider uppercase text-[#767977] dark:text-[#9DA19F] font-semibold truncate">
            {statusLabel}
          </span>
        </div>

        {/* Mini Equalizer Bar */}
        <div className="flex items-end gap-[2px] h-3 shrink-0 pointer-events-none pr-0.5">
          <span
            className={`w-[2px] rounded-full transition-all duration-300 ${
              isPlaying
                ? 'h-2.5 bg-black/70 dark:bg-white/70 animate-wave-1'
                : 'h-1 bg-black/20 dark:bg-white/20'
            }`}
          />
          <span
            className={`w-[2px] rounded-full transition-all duration-300 ${
              isPlaying
                ? 'h-3.5 bg-[#FF2D2D] animate-wave-2'
                : 'h-1.5 bg-black/20 dark:bg-white/20'
            }`}
          />
          <span
            className={`w-[2px] rounded-full transition-all duration-300 ${
              isPlaying
                ? 'h-2 bg-black/70 dark:bg-white/70 animate-wave-3'
                : 'h-1 bg-black/20 dark:bg-white/20'
            }`}
          />
        </div>
      </div>

      {/* 2. Middle Row: Track Info & Hairline Progress Bar */}
      <div
        onClick={handleOpenMusic}
        role="button"
        tabIndex={0}
        aria-label={`${t('common.open')} ${t('apps.music.name')}: ${trackTitle}`}
        className="w-full cursor-pointer group shrink-0 my-auto py-0.5"
      >
        <h4 className="text-[13px] font-semibold text-[#121312] dark:text-[#EEF1EE] truncate font-sans tracking-tight leading-tight group-hover:text-black dark:group-hover:text-white transition-colors">
          {trackTitle}
        </h4>
        <p className="text-[10px] font-mono text-[#767977] dark:text-[#9DA19F] truncate leading-tight mt-0.5">
          {trackArtist}
        </p>

        {/* Hairline Progress Bar dengan Aksen Nothing Red */}
        <div className="w-full mt-2">
          <div className="w-full h-[2px] bg-black/[0.08] dark:bg-white/[0.08] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-black/40 via-black/80 to-[#FF2D2D] dark:from-white/40 dark:via-white/80 dark:to-[#FF2D2D] rounded-full transition-all duration-150"
              style={{ width: `${currentProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3. Bottom Row: Control Buttons (Prev, Focal Play/Pause, Next) */}
      <div className="w-full flex items-center justify-center gap-2.5 shrink-0 pt-0.5">
        <button
          type="button"
          onClick={handlePrev}
          aria-label={t('music_app.prev')}
          title={t('music_app.prev')}
          style={{ width: '28px', height: '28px', minWidth: '28px', minHeight: '28px', maxWidth: '28px', maxHeight: '28px', padding: 0 }}
          className="no-min-tap rounded-full flex items-center justify-center text-[#121312]/80 dark:text-[#EEF1EE]/80 hover:text-black dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.06] active:scale-90 transition-all outline-none cursor-pointer shrink-0"
        >
          <SkipBack size={13} strokeWidth={2.2} fill="currentColor" />
        </button>

        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? t('music_app.pause') : t('music_app.play')}
          title={isPlaying ? t('music_app.pause') : t('music_app.play')}
          style={{ width: '34px', height: '34px', minWidth: '34px', minHeight: '34px', maxWidth: '34px', maxHeight: '34px', padding: 0 }}
          className="no-min-tap rounded-full bg-[#121312] text-white dark:bg-white dark:text-[#121312] flex items-center justify-center active:scale-95 shadow-[0_2px_8px_rgba(0,0,0,0.22)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.45)] transition-transform outline-none cursor-pointer shrink-0"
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
          className="no-min-tap rounded-full flex items-center justify-center text-[#121312]/80 dark:text-[#EEF1EE]/80 hover:text-black dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.06] active:scale-90 transition-all outline-none cursor-pointer shrink-0"
        >
          <SkipForward size={13} strokeWidth={2.2} fill="currentColor" />
        </button>
      </div>
    </div>
  );
};

export default MusicPlayerWidget;
