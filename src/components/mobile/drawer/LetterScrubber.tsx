import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface LetterScrubberProps {
  letters: string[];
  activeLetter: string | null;
  onSelectLetter: (letter: string) => void;
  isDark?: boolean;
}

export const LetterScrubber: React.FC<LetterScrubberProps> = ({
  letters,
  activeLetter,
  onSelectLetter,
  isDark = true,
}) => {
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [currentLetter, setCurrentLetter] = useState<string | null>(null);
  const [bubbleY, setBubbleY] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastHapticLetter = useRef<string | null>(null);

  const handleTouch = (clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relativeY = clientY - rect.top;
    const clampedY = Math.max(0, Math.min(relativeY, rect.height));
    const index = Math.floor((clampedY / rect.height) * letters.length);
    const letter = letters[Math.min(index, letters.length - 1)];

    if (letter) {
      setCurrentLetter(letter);
      setBubbleY(rect.top + (index + 0.5) * (rect.height / letters.length));
      onSelectLetter(letter);

      if (lastHapticLetter.current !== letter) {
        lastHapticLetter.current = letter;
        navigator.vibrate?.(5);
      }
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsScrubbing(true);
    handleTouch(e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    handleTouch(e.touches[0].clientY);
  };

  const handleTouchEnd = () => {
    setIsScrubbing(false);
    setCurrentLetter(null);
    lastHapticLetter.current = null;
  };

  return (
    <>
      {/* Floating Letter Bubble indicator */}
      <AnimatePresence>
        {isScrubbing && currentLetter && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            className="fixed right-12 z-50 pointer-events-none -translate-y-1/2"
            style={{ top: bubbleY }}
          >
            <div className="w-14 h-14 rounded-full bg-[#E8212B] text-white font-mono font-bold text-2xl flex items-center justify-center shadow-2xl border-2 border-white/20">
              {currentLetter}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scrubber track on right edge */}
      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="fixed right-1 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center py-2 px-1 select-none cursor-pointer rounded-full bg-black/20 backdrop-blur-sm"
        style={{ touchAction: 'none' }}
      >
        {letters.map((letter) => {
          const isActive = (currentLetter || activeLetter) === letter;
          return (
            <button
              key={letter}
              type="button"
              onClick={() => onSelectLetter(letter)}
              className={`w-4 h-4.5 flex items-center justify-center text-[10px] font-mono font-bold transition-all ${
                isActive
                  ? 'text-[#E8212B] scale-125'
                  : isDark
                  ? 'text-[#A9A1A5] hover:text-white'
                  : 'text-[#6A6568] hover:text-black'
              }`}
            >
              {letter}
            </button>
          );
        })}
      </div>
    </>
  );
};
