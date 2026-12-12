import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, SkipForward } from 'lucide-react';
import { useAudioStore } from '../../../store/useAudioStore';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export const NowPlayingCard: React.FC = () => {
  const navigate = useNavigate();
  const { currentTrack, isPlaying, togglePlay, nextTrack, currentTime, duration } = useAudioStore();
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const handleCardClick = () => {
    playHapticClick();
    navigate('/music');
  };

  const handlePlayToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    playHapticClick();
    togglePlay();
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    playHapticClick();
    nextTrack();
  };

  const trackTitle = currentTrack?.title || 'No Track Playing';
  const trackArtist = currentTrack?.artist || 'Tap to play music';
  const coverUrl = currentTrack?.coverUrl || 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=160&q=80';

  return (
    <motion.div
      whileTap={{ scale: 0.96 }}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      aria-label={`Now Playing: ${trackTitle} by ${trackArtist}. Ketuk untuk membuka pemutar musik.`}
      className={`col-span-2 row-span-2 w-full h-full rounded-[15px] p-3.5 flex flex-col justify-between cursor-pointer select-none transition-colors duration-200 relative overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
        isDark
          ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/5'
          : 'bg-[#F7F0EE] text-[#141414] border border-black/[0.04]'
      }`}
      style={{
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
      }}
    >
      {/* Top Header: 48-52px Album art on left, playing wave & controls on right */}
      <div className="flex items-center justify-between w-full">
        <div className="relative w-12 h-12 rounded-xl overflow-hidden shadow-sm flex-shrink-0 bg-neutral-900 border border-black/5 dark:border-white/10">
          <img
            src={coverUrl}
            alt={trackTitle}
            className={`w-full h-full object-cover transition-transform duration-500 ${
              isPlaying ? 'scale-105' : 'scale-100'
            }`}
          />
        </div>

        {/* Tactile Controls: Play/Pause circle & Next */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handlePlayToggle}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all shadow-sm ${
              isDark ? 'bg-white text-black' : 'bg-black text-white'
            }`}
            title={isPlaying ? 'Jeda' : 'Putar'}
            aria-label={isPlaying ? 'Jeda' : 'Putar'}
          >
            {isPlaying ? (
              <Pause size={11} fill="currentColor" />
            ) : (
              <Play size={11} fill="currentColor" className="ml-0.5" />
            )}
          </button>

          <button
            onClick={handleNext}
            className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
              isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-black'
            }`}
            title="Lagu Berikutnya"
            aria-label="Lagu Berikutnya"
          >
            <SkipForward size={12} />
          </button>
        </div>
      </div>

      {/* Middle: Title & Artist + 3-Bar Playing Wave */}
      <div className="w-full truncate pr-1">
        <div className="flex items-center gap-2">
          <h4 className="font-medium text-xs sm:text-sm truncate tracking-tight text-[#EDEDED] dark:text-[#EDEDED]">
            {trackTitle}
          </h4>
          {isPlaying && (
            <div className="flex items-end gap-[2px] h-2.5 shrink-0" aria-hidden="true">
              <span className="w-[1.5px] h-2.5 bg-accent rounded-full animate-pulse" />
              <span className="w-[1.5px] h-1.5 bg-accent rounded-full animate-pulse [animation-delay:150ms]" />
              <span className="w-[1.5px] h-3 bg-accent rounded-full animate-pulse [animation-delay:300ms]" />
            </div>
          )}
        </div>
        <p
          className={`text-[11px] truncate mt-0.5 font-normal ${
            isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
          }`}
        >
          {trackArtist}
        </p>
      </div>

      {/* Bottom: Hairline 1.5px Progress Rail */}
      <div className="w-full">
        <div
          className={`w-full h-[1.5px] rounded-full overflow-hidden ${
            isDark ? 'bg-white/10' : 'bg-black/10'
          }`}
        >
          <motion.div
            className={`h-full rounded-full ${isDark ? 'bg-white' : 'bg-[#141414]'}`}
            style={{ width: `${progressPercent}%` }}
            transition={{ ease: 'linear' }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default NowPlayingCard;
