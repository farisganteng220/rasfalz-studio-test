import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

export const DotClockPill: React.FC = () => {
  const { setWorldClockSheetOpen, playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const [time, setTime] = useState(() => {
    const d = new Date();
    return {
      hours: d.getHours().toString().padStart(2, '0'),
      minutes: d.getMinutes().toString().padStart(2, '0'),
    };
  });

  // Precision 1-Minute Timer: Synced to next minute 0th second
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const updateTime = () => {
      const d = new Date();
      setTime({
        hours: d.getHours().toString().padStart(2, '0'),
        minutes: d.getMinutes().toString().padStart(2, '0'),
      });
    };

    const now = new Date();
    updateTime();

    const msUntilNextMinute =
      (60 - now.getSeconds()) * 1000 - now.getMilliseconds();

    timeoutId = setTimeout(() => {
      updateTime();
      intervalId = setInterval(updateTime, 60000);
    }, msUntilNextMinute);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  const handleClick = () => {
    playHapticClick();
    setWorldClockSheetOpen(true);
  };

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={handleClick}
      aria-label={`Waktu saat ini ${time.hours}:${time.minutes}. Ketuk untuk membuka world clock.`}
      className={`col-span-2 row-span-1 w-full h-full rounded-full px-5 py-2.5 flex items-center justify-between select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
        isDark
          ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/5'
          : 'bg-[#F7F0EE] text-[#141414] border border-black/[0.04]'
      }`}
      style={{
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
      }}
    >
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#71717A]" />
        <span
          className={`text-[11px] font-mono tracking-wider uppercase font-medium ${
            isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
          }`}
        >
          TIME
        </span>
      </div>

      {/* Static Calm Colon - Pure 24h Time */}
      <div className="font-mono text-[clamp(18px,4.5vw,22px)] font-bold tracking-wider flex items-center tabular-nums select-none text-[#EDEDED] dark:text-[#EDEDED]">
        <span>{time.hours}</span>
        <span className="mx-0.5 text-[#71717A]">:</span>
        <span>{time.minutes}</span>
      </div>
    </motion.button>
  );
};

export default DotClockPill;
