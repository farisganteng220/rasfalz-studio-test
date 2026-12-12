import React, { useState, useEffect } from 'react';

/**
 * Mobile Calm Clock (Eye Level - Zona 1)
 * - 24-hour pure time typography (large, bold #EDEDED)
 * - Concise neutral-gray date capsule (#71717A)
 * - Zero blinking colons, zero moving seconds
 * - Synchronized 60,000ms timer
 */
export const MobileCalmClock: React.FC = () => {
  const [timeStr, setTimeStr] = useState<string>('00:00');
  const [dateStr, setDateStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();

      // Format: 12:48 (24h)
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      setTimeStr(`${hours}:${minutes}`);

      // Format: Kam, 22 Okt / Thu, Oct 22
      const formattedDate = new Intl.DateTimeFormat('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }).format(now);
      setDateStr(formattedDate);
    };

    updateTime();

    // Synchronize to the 0th second of the next minute
    const now = new Date();
    const delayToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();

    let intervalId: ReturnType<typeof setInterval> | null = null;
    const timeoutId = setTimeout(() => {
      updateTime();
      intervalId = setInterval(updateTime, 60000);
    }, Math.max(0, delayToNextMinute));

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center select-none pt-6 pb-4">
      {/* 24-Hour Time (Large & Bold #EDEDED) */}
      <h1 className="text-6xl sm:text-7xl font-sans font-light tracking-tight text-[#EDEDED] tabular-nums leading-none">
        {timeStr}
      </h1>

      {/* Date Capsule (#71717A) */}
      <div className="mt-2.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.06] backdrop-blur-sm">
        <span className="text-xs font-sans font-medium text-[#71717A] tracking-wide">
          {dateStr}
        </span>
      </div>
    </div>
  );
};

export default MobileCalmClock;
