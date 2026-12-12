import React from 'react';
import { motion } from 'framer-motion';
import { MinusCircle } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';

export interface RedTogglePillProps {
  type: 'dnd' | 'glyphs';
  className?: string;
}

// Custom Nothing Glyphs dot pattern icon
const GlyphDotPatternIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <circle cx="12" cy="6" r="1.8" />
    <circle cx="12" cy="18" r="1.8" />
    <circle cx="6" cy="12" r="1.8" />
    <circle cx="18" cy="12" r="1.8" />
    <circle cx="12" cy="12" r="2.8" />
  </svg>
);

export const RedTogglePill: React.FC<RedTogglePillProps> = ({ type, className = '' }) => {
  const {
    isDndActive,
    toggleDnd,
    isGlyphLightsActive,
    toggleGlyphLights,
    playHapticClick,
  } = useDeviceStore();

  const isActive = type === 'dnd' ? isDndActive : isGlyphLightsActive;

  const handleToggle = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(10);
      } catch (_) {}
    }
    playHapticClick?.();
    if (type === 'dnd') {
      toggleDnd();
    } else {
      toggleGlyphLights();
    }
  };

  const title = type === 'dnd' ? 'Do Not Disturb' : 'Glyph Lights';
  const shortTitle = type === 'dnd' ? 'DND' : 'Glyphs';

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      onClick={handleToggle}
      role="switch"
      aria-checked={isActive}
      aria-label={`${title}, currently ${isActive ? 'active' : 'disabled'}. Tap to toggle.`}
      className={`relative w-full h-[54px] rounded-full px-3.5 sm:px-4 py-2 flex items-center justify-between select-none overflow-hidden transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] focus-visible:ring-offset-2 focus-visible:ring-offset-black cursor-pointer border ${
        isActive
          ? 'bg-[#D71920] border-[#E5202A] text-white shadow-[0_4px_18px_rgba(215,25,32,0.38)]'
          : 'bg-[#18191B] border-white/10 text-neutral-300 hover:border-white/20 hover:bg-[#202124]'
      } ${className}`.trim()}
    >
      {/* Left side: Icon disc + Label */}
      <div className="flex items-center gap-2.5 min-w-0 pr-2">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
            isActive ? 'bg-white/20 text-white' : 'bg-white/5 text-neutral-400'
          }`}
        >
          {type === 'dnd' ? (
            <MinusCircle size={18} strokeWidth={2.2} />
          ) : (
            <GlyphDotPatternIcon className="w-4 h-4" />
          )}
        </div>

        <div className="flex flex-col text-left min-w-0">
          <span className="font-sans font-semibold text-xs tracking-tight text-white truncate">
            <span className="hidden sm:inline">{title}</span>
            <span className="inline sm:hidden">{shortTitle}</span>
          </span>
          <div className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider font-['Doto',monospace]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isActive ? 'bg-white animate-pulse' : 'bg-neutral-600'
              }`}
            />
            <span className={isActive ? 'text-white/90 font-bold' : 'text-neutral-500'}>
              {isActive ? 'ACTIVE' : 'OFF'}
            </span>
          </div>
        </div>
      </div>

      {/* Right side: Precision Switch Track & Sliding Knob */}
      <div
        className={`relative w-10 h-6 rounded-full p-[2px] flex items-center transition-colors duration-200 shrink-0 border ${
          isActive
            ? 'bg-black/30 border-white/20'
            : 'bg-black/40 border-white/10'
        }`}
      >
        <motion.div
          animate={{ x: isActive ? 16 : 0 }}
          transition={{ type: 'spring', stiffness: 550, damping: 30, mass: 0.8 }}
          className="w-4 h-4 rounded-full bg-white flex items-center justify-center shadow-md relative z-10"
        >
          {isActive ? (
            <span className="w-1.5 h-1.5 rounded-full bg-[#D71920]" />
          ) : (
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
          )}
        </motion.div>
      </div>
    </motion.button>
  );
};

export default RedTogglePill;
