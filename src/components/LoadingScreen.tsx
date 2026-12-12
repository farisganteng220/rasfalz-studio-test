import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface LoadingScreenProps {
  onLoaded?: () => void;
  duration?: number;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  onLoaded,
  duration = 600,
}) => {
  const [progress, setProgress] = useState(0);
  const [isContentExiting, setIsContentExiting] = useState(false);
  const [isCanvasExiting, setIsCanvasExiting] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const onLoadedRef = React.useRef(onLoaded);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
  }, [onLoaded]);

  useEffect(() => {
    const startTime = performance.now();
    let animationFrameId: number;
    let dismissTimeoutId: ReturnType<typeof setTimeout>;

    const finish = () => {
      setProgress(100);
      setIsContentExiting(true);
      setTimeout(() => {
        setIsCanvasExiting(true);
      }, 150);
      dismissTimeoutId = setTimeout(() => {
        setIsDismissed(true);
        onLoadedRef.current?.();
      }, 500);
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const current = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(current);

      if (current < 100) {
        animationFrameId = requestAnimationFrame(tick);
      } else {
        finish();
      }
    };

    animationFrameId = requestAnimationFrame(tick);
    const hardFallback = setTimeout(finish, duration + 200);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(dismissTimeoutId);
      clearTimeout(hardFallback);
    };
  }, [duration]);

  if (isDismissed) return null;

  return (
    <div
      className={`fixed inset-0 z-[99999] bg-[#000000] text-white flex flex-col items-center justify-center select-none overflow-hidden pointer-events-none transition-all duration-400 ease-out ${
        isCanvasExiting ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
      style={{ willChange: 'opacity, transform' }}
    >
      <div
        className="flex flex-col items-center transition-opacity duration-150 ease-out"
        style={{
          opacity: isContentExiting ? 0 : 1,
          willChange: 'opacity',
        }}
      >
        {/* 1. Studio Monogram (Clean, 40px, subtle breathing pulse) */}
        <motion.div
          animate={{ opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-10 h-10 flex items-center justify-center select-none"
        >
          <svg
            viewBox="0 0 100 100"
            className="w-10 h-10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Rasfalz Studio Monogram"
          >
            <rect
              x="12"
              y="12"
              width="76"
              height="76"
              rx="20"
              fill="#0D0E11"
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth="1.5"
            />
            {/* Geometric R */}
            <path
              d="M33 29H49C57.2843 29 64 34.8203 64 42C64 49.1797 57.2843 55 49 55H33V29Z"
              fill="#EDEDED"
            />
            <path
              d="M40 36V48H48C52.4183 48 56 45.3137 56 42C56 38.6863 52.4183 36 48 36H40Z"
              fill="#0D0E11"
            />
            <path
              d="M46 53L63 72H52L36 55H46V53Z"
              fill="#EDEDED"
            />
            {/* Red Telemetry Dot */}
            <circle cx="67" cy="31" r="3.5" fill="#E8212B" />
          </svg>
        </motion.div>

        {/* 2. Hairline Progress Rail (1.5px thickness, 130px width, 20px below logo) */}
        <div className="w-[130px] h-[1.5px] bg-white/[0.08] rounded-full overflow-hidden mt-5">
          <div
            className="h-full bg-[#EDEDED] transition-all duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* 3. Subtle Monospace Percentage Counter (10px, neutral gray) */}
        <div className="mt-2.5 font-mono text-[10px] text-[#71717A] tracking-wider tabular-nums">
          {progress}%
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
