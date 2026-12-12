import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Globe, Clock } from 'lucide-react';
import { useDeviceStore } from '../../store/useDeviceStore';
import { useSettingsStore } from '../../store/useSettingsStore';

export const WorldClockModalSheet: React.FC = () => {
  const { isWorldClockSheetOpen, setWorldClockSheetOpen, playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const [times, setTimes] = useState(() => getCityTimes());

  function getCityTimes() {
    const now = new Date();
    const format = (offset: number) => {
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const target = new Date(utc + 3600000 * offset);
      return {
        hours: target.getHours().toString().padStart(2, '0'),
        minutes: target.getMinutes().toString().padStart(2, '0'),
        day: target.toLocaleDateString('en-US', { weekday: 'short' }),
      };
    };

    return [
      { city: 'JAKARTA', offset: 7, label: 'LOCAL // WIB', ...format(7) },
      { city: 'TOKYO', offset: 9, label: 'JST (+2h)', ...format(9) },
      { city: 'LONDON', offset: 1, label: 'BST (-6h)', ...format(1) },
      { city: 'NEW YORK', offset: -4, label: 'EDT (-11h)', ...format(-4) },
      { city: 'SAN FRANCISCO', offset: -7, label: 'PDT (-14h)', ...format(-7) },
    ];
  }

  useEffect(() => {
    if (!isWorldClockSheetOpen) return;

    let intervalId: ReturnType<typeof setInterval> | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const update = () => setTimes(getCityTimes());
    update();

    const now = new Date();
    const msUntilNextMinute =
      (60 - now.getSeconds()) * 1000 - now.getMilliseconds();

    timeoutId = setTimeout(() => {
      update();
      intervalId = setInterval(update, 60000);
    }, msUntilNextMinute);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [isWorldClockSheetOpen]);

  if (!isWorldClockSheetOpen) return null;

  const handleClose = () => {
    playHapticClick();
    setWorldClockSheetOpen(false);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-md">
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className={`w-full max-w-[440px] rounded-t-[15px] px-6 pt-6 pb-[max(env(safe-area-inset-bottom,0px),24px)] text-left shadow-2xl select-none space-y-4 max-h-[85dvh] overflow-y-auto ${
            isDark
              ? 'bg-[#1D1D1F] text-[#F5F5F5] border-t border-white/10'
              : 'bg-[#F7F0EE] text-[#141414] border-t border-black/10'
          }`}
          style={{
            boxShadow: '0 -8px 32px rgba(0,0,0,0.25)',
          }}
        >
          {/* Grab handle */}
          <div className="w-12 h-1 rounded-full bg-neutral-400/40 mx-auto -mt-2 mb-2" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10">
            <div className="flex items-center gap-2">
              <Globe size={18} className="text-[#D9141E]" />
              <h3 className="font-serif font-bold text-lg tracking-tight">
                World Time // Cities
              </h3>
            </div>
            <button
              onClick={handleClose}
              aria-label="Close world clock sheet"
              className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-neutral-400 hover:text-black dark:hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {/* Timezone List */}
          <div className="space-y-2.5">
            {times.map((tz) => (
              <div
                key={tz.city}
                className={`p-3.5 rounded-[15px] border flex items-center justify-between ${
                  isDark
                    ? 'bg-white/5 border-white/10'
                    : 'bg-white/80 border-black/5 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm tracking-tight">{tz.city}</span>
                    <span className="text-[10px] font-mono text-neutral-400 uppercase">
                      {tz.day}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-mono tracking-wider ${
                      tz.city === 'JAKARTA' ? 'text-[#D9141E] font-bold' : 'text-neutral-400'
                    }`}
                  >
                    {tz.label}
                  </span>
                </div>

                <div
                  className="font-dot text-xl font-bold tracking-widest"
                  style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}
                >
                  <span>{tz.hours}</span>
                  <span className="text-[#D9141E] animate-pulse mx-0.5">:</span>
                  <span>{tz.minutes}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
