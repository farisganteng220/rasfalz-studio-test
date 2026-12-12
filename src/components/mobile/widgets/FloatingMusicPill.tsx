import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, SkipForward } from 'lucide-react';
import { useAudioStore } from '../../../store/useAudioStore';
import { useDeviceStore } from '../../../store/useDeviceStore';

/**
 * Dynamic Floating Music Pill (Thumb Zone)
 * - Hidden 100% when no audio is playing
 * - Pops up smoothly (~42px height) above the dock when playing
 * - [ Cover ] Track Title — Artist [ Play/Pause ] [ Next ]
 * - Tap card to expand to full-screen MusicApp
 */
export const FloatingMusicPill: React.FC = () => {
  const navigate = useNavigate();
  const { currentTrack, isPlaying, togglePlay, nextTrack } = useAudioStore();
  const { playHapticClick } = useDeviceStore();

  if (!isPlaying || !currentTrack) return null;

  const handleCardClick = () => {
    playHapticClick();
    navigate('/music');
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    playHapticClick();
    togglePlay();
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    playHapticClick();
    nextTrack();
  };

  const coverUrl =
    currentTrack.coverUrl ||
    'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=120&q=80';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        onClick={handleCardClick}
        role="button"
        tabIndex={0}
        aria-label={`Sedang memutar: ${currentTrack.title} oleh ${currentTrack.artist || 'Artis'}. Ketuk untuk membuka pemutar musik.`}
        className="w-full max-w-[340px] h-[44px] px-2.5 rounded-full bg-black/70 backdrop-blur-xl border border-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.6)] flex items-center justify-between gap-2.5 cursor-pointer select-none active:scale-[0.98] transition-transform mx-auto mb-2.5 z-20"
      >
        {/* Cover Art (30x30px) */}
        <div className="w-[30px] h-[30px] rounded-full overflow-hidden flex-shrink-0 border border-white/15 bg-neutral-900">
          <img
            src={coverUrl}
            alt={currentTrack.title}
            className="w-full h-full object-cover animate-[spin_10s_linear_infinite]"
          />
        </div>

        {/* Title — Artist */}
        <div className="flex-1 min-w-0 pr-1">
          <p className="text-xs font-medium text-white truncate leading-tight">
            {currentTrack.title}
            <span className="text-neutral-400 font-normal text-[11px]">
              {' '}
              — {currentTrack.artist || 'Studio Audio'}
            </span>
          </p>
        </div>

        {/* Tactical Controls */}
        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={handleToggle}
            className="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
            title={isPlaying ? 'Jeda' : 'Putar'}
            aria-label={isPlaying ? 'Jeda' : 'Putar'}
          >
            {isPlaying ? (
              <Pause size={12} fill="currentColor" />
            ) : (
              <Play size={12} fill="currentColor" className="ml-0.5" />
            )}
          </button>

          <button
            onClick={handleNext}
            className="w-7 h-7 rounded-full flex items-center justify-center text-white/70 hover:text-white active:scale-90 transition-transform cursor-pointer"
            title="Lagu Berikutnya"
            aria-label="Lagu Berikutnya"
          >
            <SkipForward size={14} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default FloatingMusicPill;
