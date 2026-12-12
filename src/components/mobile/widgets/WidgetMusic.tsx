import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, SkipBack, SkipForward, Disc } from 'lucide-react';
import { useAudioStore } from '../../../store/useAudioStore';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export interface WidgetMusicProps {
  className?: string;
  onClick?: () => void;
}

export const WidgetMusic: React.FC<WidgetMusicProps> = ({ className = '', onClick }) => {
  const navigate = useNavigate();
  const { currentTrack, isPlaying, togglePlay, nextTrack, prevTrack, currentTime, duration } = useAudioStore();
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 38;

  const handleCardClick = () => {
    playHapticClick?.();
    if (onClick) {
      onClick();
    } else {
      navigate('/music');
    }
  };

  const handlePlayToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    playHapticClick?.();
    togglePlay();
  };

  const handlePrevTrack = (e: React.MouseEvent) => {
    e.stopPropagation();
    playHapticClick?.();
    prevTrack();
  };

  const handleNextTrack = (e: React.MouseEvent) => {
    e.stopPropagation();
    playHapticClick?.();
    nextTrack();
  };

  const trackTitle = currentTrack?.title || 'Radio';
  const trackArtist = currentTrack?.artist || 'Rasfalz Studio Audio';
  const coverUrl =
    currentTrack?.coverUrl ||
    'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=200&q=80';

  return (
    <motion.div
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      aria-label={`Pemutar Musik: ${trackTitle} oleh ${trackArtist}. Ketuk untuk membuka pemutar penuh.`}
      className={`col-span-2 row-span-2 w-full h-full aspect-square rounded-[15px] p-3.5 flex flex-col justify-between cursor-pointer select-none transition-colors duration-200 relative overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] ${
        isDark
          ? 'bg-[#1C1C1C]/96 text-[#F2F2F2] border border-white/5'
          : 'bg-[#F7F0EE]/96 text-[#111111] border border-black/[0.04]'
      } ${className}`.trim()}
      style={{
        boxShadow: isDark
          ? '0 2px 8px rgba(0, 0, 0, 0.35)'
          : '0 2px 8px rgba(0, 0, 0, 0.08)',
      }}
    >
      {/* Top Row: Album Cover at Left (tap = play/pause) & Circle Controls at Right */}
      <div className="flex items-center justify-between w-full">
        {/* Cover Art Button with Play/Pause on Tap */}
        <button
          type="button"
          onClick={handlePlayToggle}
          className="relative w-12 h-12 rounded-xl overflow-hidden shadow-sm flex-shrink-0 bg-neutral-900 border border-black/10 dark:border-white/10 group cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#D71920]"
          title={isPlaying ? 'Jeda Musik' : 'Putar Musik'}
          aria-label={isPlaying ? 'Jeda Musik' : 'Putar Musik'}
        >
          <img
            src={coverUrl}
            alt={trackTitle}
            className={`w-full h-full object-cover transition-transform duration-500 ${
              isPlaying ? 'scale-110' : 'scale-100'
            }`}
          />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            {isPlaying ? (
              <Pause size={14} className="text-white fill-white" />
            ) : (
              <Play size={14} className="text-white fill-white ml-0.5" />
            )}
          </div>
        </button>

        {/* Right Controls: Prev, Compact Circle Play/Pause, Next */}
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={handlePrevTrack}
            className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
              isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-black'
            }`}
            title="Lagu Sebelumnya"
            aria-label="Lagu Sebelumnya"
          >
            <SkipBack size={13} strokeWidth={2.0} fill="currentColor" />
          </button>

          <button
            type="button"
            onClick={handlePlayToggle}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all shadow-sm ${
              isDark ? 'bg-white text-black' : 'bg-[#111111] text-white'
            }`}
            title={isPlaying ? 'Jeda' : 'Putar'}
            aria-label={isPlaying ? 'Jeda' : 'Putar'}
          >
            {isPlaying ? (
              <Pause size={12.5} strokeWidth={2.4} fill="currentColor" />
            ) : (
              <Play size={12.5} strokeWidth={2.4} fill="currentColor" className="ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleNextTrack}
            className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
              isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-black'
            }`}
            title="Lagu Berikutnya"
            aria-label="Lagu Berikutnya"
          >
            <SkipForward size={13} strokeWidth={2.0} fill="currentColor" />
          </button>
        </div>
      </div>

      {/* Middle: Title ("Radio"), Artist, and Playing Waveform */}
      <div className="w-full truncate pr-1">
        <div className="flex items-center gap-2">
          <h4
            className="font-medium text-sm truncate tracking-tight"
            style={{ fontFamily: '"Inter", "Space Grotesk", sans-serif' }}
          >
            {trackTitle}
          </h4>
          {isPlaying && (
            <div className="flex items-end gap-[2px] h-2.5 shrink-0" aria-hidden="true">
              <span className="w-[1.5px] h-2.5 bg-[#D71920] rounded-full animate-pulse" />
              <span className="w-[1.5px] h-1.5 bg-[#D71920] rounded-full animate-pulse [animation-delay:150ms]" />
              <span className="w-[1.5px] h-3 bg-[#D71920] rounded-full animate-pulse [animation-delay:300ms]" />
            </div>
          )}
        </div>
        <p
          className={`text-[11px] truncate mt-0.5 font-sans font-normal ${
            isDark ? 'text-neutral-400' : 'text-neutral-500'
          }`}
        >
          {trackArtist}
        </p>
      </div>

      {/* Bottom: Thin Progress Bar on Track */}
      <div className="w-full">
        <div
          className={`w-full h-[2px] rounded-full overflow-hidden ${
            isDark ? 'bg-[#2A2A2A]' : 'bg-[#D9D2CF]'
          }`}
        >
          <motion.div
            className={`h-full rounded-full ${isDark ? 'bg-[#F2F2F2]' : 'bg-[#111111]'}`}
            style={{ width: `${progressPercent}%` }}
            transition={{ ease: 'linear' }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default WidgetMusic;
