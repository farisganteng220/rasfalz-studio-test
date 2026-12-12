import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Volume2,
  VolumeX,
  Heart,
  MoreHorizontal,
  X,
  ChevronDown,
  Maximize2,
  Search,
  Check,
  Library,
} from 'lucide-react';
import { useAudioStore } from '../store/useAudioStore';
import { fetchServerMusic } from '../lib/serverContent';
import { useSidebarStore } from '../store/useSidebarStore';
import { useBreakpoint } from '../utils/useBreakpoint';
import { AppShell } from '../components/shell/AppShell';
import { useTranslation } from '../i18n';

const PANEL = 'rounded-[15px] border border-black/[0.08] dark:border-white/[0.08]';
const MUTED = 'text-neutral-500 dark:text-neutral-400';
const PRIMARY_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 active:opacity-80 dark:bg-white dark:text-black dark:hover:bg-neutral-200';
const GHOST_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-black/[0.08] px-3.5 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-black/[0.03] active:opacity-80 dark:border-white/[0.08] dark:text-neutral-200 dark:hover:bg-white/[0.04]';
const ICON_BTN =
  'inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-black/[0.04] hover:text-neutral-900 active:opacity-70 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white';

const SectionHeader: React.FC<{
  eyebrow: string;
  title: string;
  description?: string;
  meta?: string;
}> = ({ eyebrow, title, description, meta }) => (
  <header className="space-y-4 border-b border-black/[0.08] pb-5 dark:border-white/[0.08]">
    <div className={`flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
      <span className="flex min-w-0 items-center gap-2">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8212B]" />
        <span className="truncate">{eyebrow}</span>
      </span>
      {meta ? <span className="shrink-0">{meta}</span> : null}
    </div>
    <div className="max-w-xl space-y-2">
      <h1 className="font-sans text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl dark:text-[#EDEDED]">
        {title}
      </h1>
      {description ? <p className={`font-sans text-sm leading-relaxed ${MUTED}`}>{description}</p> : null}
    </div>
  </header>
);

export const MusicApp: React.FC = () => {
  const { t } = useTranslation();
  const isDesktop = useBreakpoint('md');
  const location = useLocation();
  const navigate = useNavigate();

  const {
    currentTrack,
    playlist,
    isPlaying,
    isBuffering,
    progress,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    isRepeat,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    syncServerTracks,
  } = useAudioStore();

  const { activeContextualItem, setActiveContextual } = useSidebarStore();

  // Music added/edited from the Telegram bot.
  useEffect(() => {
    let active = true;
    const load = async () => {
      const tracks = await fetchServerMusic();
      if (active) syncServerTracks(tracks);
    };
    void load();
    const interval = window.setInterval(() => void load(), 30000);
    const onFocus = () => void load();
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [syncServerTracks]);

  // Active view: 'queue' (Now Playing View) | 'library' (Clean Tracklist) | 'recent'
  const activeView = useMemo(() => {
    const raw = activeContextualItem['music'] || '';
    const hash = location.hash.replace('#', '').toLowerCase();

    if (hash === 'library' || raw === 'music-library') return 'library';
    if (hash === 'recently-played' || raw === 'music-recent') return 'recent';
    return 'queue';
  }, [activeContextualItem, location.hash]);

  const switchView = (sidebarId: string, hash: string) => {
    setActiveContextual('music', sidebarId);
    navigate(`${location.pathname}#${hash}`, { replace: true });
  };

  // State: Favorites (❤️), Link Copied feedback, Mobile Sheet
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('rasfalz_favorite_tracks');
      return saved ? new Set(JSON.parse(saved)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  });

  const [copyFeedback, setCopyFeedback] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Toggle favorite / like
  const toggleFavorite = (trackId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(trackId)) {
        next.delete(trackId);
      } else {
        next.add(trackId);
      }
      try {
        localStorage.setItem('rasfalz_favorite_tracks', JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  };

  const isCurrentFavorite = favorites.has(currentTrack.id);

  // Copy track URL
  const handleCopyTrackLink = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const url = currentTrack.youtubeUrl || window.location.href;
    navigator.clipboard?.writeText(url).then(() => {
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    });
  };

  // Time formatter (01:23)
  const formatSeconds = (sec: number) => {
    if (isNaN(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const totalDuration = duration > 0 ? duration : currentTrack.duration;

  // Desktop Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        nextTrack();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        prevTrack();
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        setVolume(Math.min(1, volume + 0.05));
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        setVolume(Math.max(0, volume - 0.05));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, nextTrack, prevTrack, setVolume, volume]);

  // Filtered playlist
  const filteredPlaylist = useMemo(() => {
    if (!searchQuery.trim()) return playlist;
    const q = searchQuery.toLowerCase();
    return playlist.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q)
    );
  }, [playlist, searchQuery]);

  // Play All action
  const handlePlayAll = () => {
    if (filteredPlaylist.length > 0) {
      playTrack(filteredPlaylist[0]);
    }
  };

  // Shuffle All action
  const handleShufflePlay = () => {
    if (filteredPlaylist.length > 0) {
      if (!isShuffle) toggleShuffle();
      const randIdx = Math.floor(Math.random() * filteredPlaylist.length);
      playTrack(filteredPlaylist[randIdx]);
    }
  };

  // 3-Bar subtle playing wave component
  const PlayingWaveIndicator = () => (
    <span className="flex h-3 items-end gap-[2px]" title={t('music_app.playing_indicator')}>
      <span className="w-[2px] bg-[#E8212B] rounded-full animate-wave-1" />
      <span className="w-[2px] bg-[#E8212B] rounded-full animate-wave-2" />
      <span className="w-[2px] bg-[#E8212B] rounded-full animate-wave-3" />
    </span>
  );

  return (
    <AppShell appId="music">
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-transparent font-sans text-neutral-900 select-none dark:text-white">
        <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto">
          {/* ---------------------------------------------------------------- */}
          {/* NOW PLAYING                                                      */}
          {/* ---------------------------------------------------------------- */}
          {activeView === 'queue' && (
            <div className="animate-fadeIn mx-auto flex w-full max-w-2xl flex-1 flex-col space-y-5 p-4 pb-32 sm:p-6">
              <SectionHeader
                eyebrow={t('music_app.badge')}
                title={t('music_app.tab_now_playing')}
                description={`${currentTrack.title} — ${currentTrack.artist}`}
              />

              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="relative h-40 w-40 shrink-0 overflow-hidden rounded-[15px] border border-black/[0.08] bg-neutral-100 sm:h-44 sm:w-44 dark:border-white/[0.08] dark:bg-[#161618]">
                  <img
                    src={currentTrack.coverUrl}
                    alt={currentTrack.title}
                    className="h-full w-full object-cover"
                  />
                  {isBuffering && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-xs">
                      <div className="h-7 w-7 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="min-w-0 space-y-1">
                    <span className={`block truncate font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                      {currentTrack.album}
                    </span>
                    <h2 className="truncate font-sans text-lg font-semibold tracking-tight text-neutral-900 sm:text-xl dark:text-[#EDEDED]">
                      {currentTrack.title}
                    </h2>
                    <p className={`truncate font-sans text-sm ${MUTED}`}>{currentTrack.artist}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(currentTrack.id, e)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] border px-3.5 py-2 text-xs font-medium transition-colors ${
                        isCurrentFavorite
                          ? 'border-[#E8212B]/40 bg-[#E8212B]/10 text-[#E8212B]'
                          : 'border-black/[0.08] text-neutral-700 hover:bg-black/[0.03] dark:border-white/[0.08] dark:text-neutral-200 dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <Heart size={13} fill={isCurrentFavorite ? 'currentColor' : 'none'} strokeWidth={1.75} />
                      <span>{isCurrentFavorite ? t('music_app.liked') : t('music_app.like')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => switchView('music-library', 'library')}
                      className={GHOST_BTN}
                    >
                      <Library size={13} strokeWidth={1.75} />
                      <span>{t('music_app.tab_library')}</span>
                    </button>
                  </div>

                  <div
                    className={`hidden gap-4 border-t border-black/[0.08] pt-3 font-mono text-[10px] md:flex dark:border-white/[0.08] ${MUTED}`}
                  >
                    <span>{t('music_app.hint_space')}</span>
                    <span>{t('music_app.hint_arrow_lr')}</span>
                    <span>{t('music_app.hint_arrow_ud')}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* LIBRARY & RECENTLY PLAYED                                        */}
          {/* ---------------------------------------------------------------- */}
          {(activeView === 'library' || activeView === 'recent') && (
            <div className="animate-fadeIn mx-auto flex w-full max-w-2xl flex-1 flex-col space-y-5 p-4 pb-32 sm:p-6">
              <SectionHeader
                eyebrow={activeView === 'library' ? t('music_app.library_badge') : t('music_app.history_badge')}
                meta={t('music_app.curated_count', { count: filteredPlaylist.length })}
                title={activeView === 'library' ? t('music_app.all_tracks') : t('music_app.recently_played')}
              />

              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={handlePlayAll} className={PRIMARY_BTN}>
                  <Play size={12} fill="currentColor" />
                  <span>{t('music_app.play_all')}</span>
                </button>
                <button type="button" onClick={handleShufflePlay} className={GHOST_BTN}>
                  <Shuffle size={12} strokeWidth={1.75} />
                  <span>{t('music_app.shuffle_tracks')}</span>
                </button>
              </div>

              <div className="relative w-full">
                <Search
                  size={13}
                  className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-neutral-400"
                />
                <input
                  type="text"
                  placeholder={t('music_app.search_placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 w-full rounded-[10px] border border-black/[0.08] bg-neutral-100 pr-8 pl-8 font-sans text-xs text-neutral-900 outline-none transition-colors placeholder:text-neutral-500 focus:border-neutral-400 dark:border-white/[0.08] dark:bg-[#141518] dark:text-white dark:focus:border-white/25"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute top-1/2 right-2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                    aria-label={t('music_app.clear_search')}
                  >
                    <X size={12} strokeWidth={2} />
                  </button>
                )}
              </div>

              <div className={`divide-y divide-black/[0.08] dark:divide-white/[0.08] ${PANEL}`}>
                {filteredPlaylist.map((track) => {
                  const isCur = track.id === currentTrack.id;
                  const isFav = favorites.has(track.id);

                  return (
                    <div
                      key={track.id}
                      onClick={() => playTrack(track)}
                      className="group flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                    >
                      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-[10px] border border-black/[0.08] bg-neutral-100 dark:border-white/[0.08] dark:bg-[#161618]">
                        <img
                          src={track.coverUrl}
                          alt={track.title}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                        {isCur && isPlaying && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/55">
                            <PlayingWaveIndicator />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`truncate font-sans text-xs font-medium sm:text-sm ${
                              isCur
                                ? 'text-[#E8212B]'
                                : 'text-neutral-900 dark:text-[#EDEDED]'
                            }`}
                          >
                            {track.title}
                          </span>
                          {isFav && <Heart size={10} fill="currentColor" className="shrink-0 text-[#E8212B]" />}
                        </div>
                        <p className={`truncate font-sans text-[11px] ${MUTED}`}>
                          {track.artist} <span className="opacity-50">·</span> {track.album}
                        </p>
                      </div>

                      <span className={`shrink-0 font-mono text-[11px] tabular-nums ${MUTED}`}>
                        {track.duration > 0 ? formatSeconds(track.duration) : '—'}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => toggleFavorite(track.id, e)}
                        className={`shrink-0 rounded-full p-1.5 transition-colors ${
                          isFav
                            ? 'text-[#E8212B]'
                            : 'text-neutral-400 hover:text-neutral-900 dark:text-neutral-600 dark:hover:text-white'
                        }`}
                        title={isFav ? t('music_app.unlike') : t('music_app.like')}
                      >
                        <Heart size={13} fill={isFav ? 'currentColor' : 'none'} strokeWidth={1.75} />
                      </button>
                    </div>
                  );
                })}

                {filteredPlaylist.length === 0 && (
                  <div className="py-12 text-center">
                    <p className={`font-sans text-xs ${MUTED}`}>{t('music_app.no_tracks_found')}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ================================================================ */}
        {/* MUSIC CONTROLS — MOBILE BAR                                       */}
        {/* ================================================================ */}
        {!isDesktop ? (
          <footer className="relative z-30 w-full shrink-0 border-t border-black/[0.08] bg-white/95 px-3.5 py-2 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0A0A0C]/95">
            <div className="absolute top-0 right-0 left-0 h-[2px] bg-black/[0.06] dark:bg-white/[0.06]">
              <div
                className="h-full bg-[#E8212B] transition-all duration-200 dark:bg-white"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex w-full items-center justify-between gap-3">
              <div
                onClick={() => setIsMobileSheetOpen(true)}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 active:opacity-80"
              >
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded-[10px] border border-black/[0.08] bg-neutral-100 dark:border-white/[0.08] dark:bg-[#161618]">
                  <img src={currentTrack.coverUrl} alt={currentTrack.title} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block truncate font-sans text-xs font-medium text-neutral-900 dark:text-white">
                    {currentTrack.title}
                  </span>
                  <span className={`block truncate font-sans text-[11px] ${MUTED}`}>{currentTrack.artist}</span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={prevTrack}
                  className={ICON_BTN}
                  aria-label={t('music_app.prev')}
                >
                  <SkipBack size={16} strokeWidth={1.75} />
                </button>

                <button
                  type="button"
                  onClick={togglePlay}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white transition-transform active:scale-95 dark:bg-white dark:text-black"
                  aria-label={isPlaying ? t('music_app.pause') : t('music_app.play')}
                >
                  {isPlaying ? (
                    <Pause size={15} fill="currentColor" />
                  ) : (
                    <Play size={15} fill="currentColor" className="ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={nextTrack}
                  className={ICON_BTN}
                  aria-label={t('music_app.next')}
                >
                  <SkipForward size={16} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </footer>
        ) : (
          /* ============================================================== */
          /* MUSIC CONTROLS — DESKTOP BAR                                    */
          /* ============================================================== */
          <footer className="relative z-30 w-full shrink-0 border-t border-black/[0.08] bg-white/95 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0A0A0C]/95">
            <div className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-6">
              {/* Track identity */}
              <button
                type="button"
                onClick={() => switchView('music-queue', 'queue')}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                title={t('music_app.open_fullscreen')}
              >
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded-[10px] border border-black/[0.08] bg-neutral-100 dark:border-white/[0.08] dark:bg-[#161618]">
                  <img src={currentTrack.coverUrl} alt={currentTrack.title} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0">
                  <span className="block truncate font-sans text-xs font-medium text-neutral-900 dark:text-white">
                    {currentTrack.title}
                  </span>
                  <span className={`block truncate font-sans text-[11px] ${MUTED}`}>{currentTrack.artist}</span>
                </div>
              </button>

              {/* Controls + progress */}
              <div className="flex shrink-0 flex-col items-center gap-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={toggleShuffle}
                    className={`hidden h-6 w-6 items-center justify-center rounded-full transition-colors sm:flex ${
                      isShuffle ? 'text-[#E8212B]' : 'text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                    title={t('music_app.shuffle_tracks')}
                  >
                    <Shuffle size={13} strokeWidth={1.75} />
                  </button>

                  <button type="button" onClick={prevTrack} className={`${ICON_BTN} h-7 w-7`} title={t('music_app.prev')}>
                    <SkipBack size={15} strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={togglePlay}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white transition-transform hover:opacity-90 active:scale-95 dark:bg-white dark:text-black"
                    title={isPlaying ? t('music_app.pause') : t('music_app.play')}
                  >
                    {isPlaying ? (
                      <Pause size={14} fill="currentColor" />
                    ) : (
                      <Play size={14} fill="currentColor" className="ml-0.5" />
                    )}
                  </button>

                  <button type="button" onClick={nextTrack} className={`${ICON_BTN} h-7 w-7`} title={t('music_app.next')}>
                    <SkipForward size={15} strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={toggleRepeat}
                    className={`hidden h-6 w-6 items-center justify-center rounded-full transition-colors sm:flex ${
                      isRepeat ? 'text-[#E8212B]' : 'text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                    title={t('music_app.repeat')}
                  >
                    <Repeat size={13} strokeWidth={1.75} />
                  </button>
                </div>

                <div className={`flex w-40 items-center gap-2 font-mono text-[9px] tabular-nums sm:w-56 ${MUTED}`}>
                  <span className="w-7 text-right">{formatSeconds(currentTime)}</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="0.1"
                    value={progress}
                    onChange={(e) => seek(parseFloat(e.target.value))}
                    className="h-[2px] flex-1 cursor-pointer rounded-full bg-black/10 accent-neutral-900 dark:bg-white/20 dark:accent-white"
                    aria-label={t('music_app.progress_aria')}
                  />
                  <span className="w-7 text-left">{formatSeconds(totalDuration)}</span>
                </div>
              </div>

              {/* Utilities */}
              <div className="flex flex-1 items-center justify-end gap-1">
                <div className="relative">
                  <button type="button" onClick={handleCopyTrackLink} className={ICON_BTN} title={t('music_app.copy_link')}>
                    {copyFeedback ? (
                      <Check size={14} className="text-emerald-500" />
                    ) : (
                      <MoreHorizontal size={15} strokeWidth={1.75} />
                    )}
                  </button>
                  {copyFeedback && (
                    <span className="absolute right-0 bottom-full mb-2 rounded-[10px] border border-black/[0.08] bg-neutral-900/95 px-2 py-1 font-mono text-[10px] whitespace-nowrap text-emerald-400 dark:border-white/15 dark:bg-black/90">
                      {t('music_app.link_copied')}
                    </span>
                  )}
                </div>

                <div className="hidden items-center gap-1.5 border-l border-black/[0.08] pl-1.5 sm:flex dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={toggleMute}
                    className={ICON_BTN}
                    title={isMuted ? t('music_app.unmute') : t('music_app.mute')}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX size={14} className="text-[#E8212B]" />
                    ) : (
                      <Volume2 size={14} strokeWidth={1.75} />
                    )}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="h-[2px] w-14 cursor-pointer rounded-full bg-black/10 accent-neutral-900 dark:bg-white/20 dark:accent-white"
                    aria-label={t('music_app.volume_aria')}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => switchView('music-queue', 'queue')}
                  className={`${ICON_BTN} hidden sm:inline-flex`}
                  title={t('music_app.expand_screen')}
                >
                  <Maximize2 size={14} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </footer>
        )}

        {/* ================================================================ */}
        {/* MOBILE NOW-PLAYING SHEET                                          */}
        {/* ================================================================ */}
        {isMobileSheetOpen && !isDesktop && (
          <div className="animate-fadeIn fixed inset-0 z-50 flex flex-col justify-between bg-white p-6 text-neutral-900 dark:bg-[#0A0A0C] dark:text-white">
            <div className="flex w-full flex-col items-center gap-3">
              <div
                onClick={() => setIsMobileSheetOpen(false)}
                className="h-1 w-10 cursor-pointer rounded-full bg-black/20 dark:bg-white/20"
              />
              <div className="flex w-full items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setIsMobileSheetOpen(false)}
                  className={ICON_BTN}
                >
                  <ChevronDown size={20} strokeWidth={1.75} />
                </button>
                <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${MUTED}`}>
                  {currentTrack.album}
                </span>
                <button
                  type="button"
                  onClick={handleCopyTrackLink}
                  className={ICON_BTN}
                  title={t('music_app.copy_link')}
                >
                  {copyFeedback ? (
                    <Check size={15} className="text-emerald-500" />
                  ) : (
                    <MoreHorizontal size={16} strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>

            <div className="mx-auto flex w-full max-w-xs flex-col items-center space-y-5">
              <div className="relative h-60 w-60 overflow-hidden rounded-[15px] border border-black/[0.08] bg-neutral-100 dark:border-white/[0.08] dark:bg-[#161618]">
                <img src={currentTrack.coverUrl} alt={currentTrack.title} className="h-full w-full object-cover" />
                {isBuffering && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  </div>
                )}
              </div>

              <div className="flex w-full items-center justify-between gap-3">
                <div className="min-w-0 flex-1 text-left">
                  <h3 className="truncate font-sans text-base font-semibold text-neutral-900 dark:text-white">
                    {currentTrack.title}
                  </h3>
                  <p className={`truncate font-sans text-xs ${MUTED}`}>{currentTrack.artist}</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => toggleFavorite(currentTrack.id, e)}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                    isCurrentFavorite
                      ? 'border-[#E8212B]/40 bg-[#E8212B]/10 text-[#E8212B]'
                      : 'border-black/[0.08] text-neutral-500 dark:border-white/[0.08] dark:text-neutral-400'
                  }`}
                  aria-label={isCurrentFavorite ? t('music_app.unlike') : t('music_app.like')}
                >
                  <Heart size={16} fill={isCurrentFavorite ? 'currentColor' : 'none'} strokeWidth={1.75} />
                </button>
              </div>

              <div className="w-full space-y-1.5">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="0.1"
                  value={progress}
                  onChange={(e) => seek(parseFloat(e.target.value))}
                  className="h-[3px] w-full cursor-pointer rounded-full bg-black/10 accent-neutral-900 dark:bg-white/20 dark:accent-white"
                  aria-label={t('music_app.progress_aria')}
                />
                <div className={`flex justify-between font-mono text-[10px] tabular-nums ${MUTED}`}>
                  <span>{formatSeconds(currentTime)}</span>
                  <span>{formatSeconds(totalDuration)}</span>
                </div>
              </div>

              <div className="flex w-full items-center justify-between px-2 pt-1">
                <button
                  type="button"
                  onClick={toggleShuffle}
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                    isShuffle ? 'text-[#E8212B]' : 'text-neutral-400'
                  }`}
                  aria-label={t('music_app.shuffle')}
                >
                  <Shuffle size={17} strokeWidth={1.75} />
                </button>

                <div className="flex items-center gap-5">
                  <button type="button" onClick={prevTrack} className="p-1 text-neutral-900 active:scale-90 dark:text-white">
                    <SkipBack size={24} strokeWidth={1.5} />
                  </button>

                  <button
                    type="button"
                    onClick={togglePlay}
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-900 text-white transition-transform active:scale-95 dark:bg-white dark:text-black"
                    aria-label={isPlaying ? t('music_app.pause') : t('music_app.play')}
                  >
                    {isPlaying ? (
                      <Pause size={22} fill="currentColor" />
                    ) : (
                      <Play size={22} fill="currentColor" className="ml-0.5" />
                    )}
                  </button>

                  <button type="button" onClick={nextTrack} className="p-1 text-neutral-900 active:scale-90 dark:text-white">
                    <SkipForward size={24} strokeWidth={1.5} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={toggleRepeat}
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                    isRepeat ? 'text-[#E8212B]' : 'text-neutral-400'
                  }`}
                  aria-label={t('music_app.repeat')}
                >
                  <Repeat size={17} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default MusicApp;
