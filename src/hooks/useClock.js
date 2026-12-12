import { useState, useEffect, useRef } from 'react';
import { useSettingsStore } from '../store/useSettingsStore';

/**
 * Custom hook for synchronized 24-hour clock & Indonesian date
 * - Aligns accurately to second boundaries (eliminates interval drift)
 * - Pauses execution when tab is hidden, immediately refreshes & re-aligns upon resume
 * - Automatically advances date at midnight 00:00:00
 */
export const useClock = () => {
  const language = useSettingsStore((state) => state.language || 'id');
  const [now, setNow] = useState(() => new Date());
  const timerRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const scheduleNextTick = () => {
      if (document.hidden) return;

      const current = new Date();
      setNow(current);

      // Compute exact milliseconds remaining to reach the next integer second boundary
      const delay = 1000 - (Date.now() % 1000);

      timerRef.current = setTimeout(() => {
        if (isMounted) {
          scheduleNextTick();
        }
      }, delay);
    };

    scheduleNextTick();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
      } else {
        // Tab restored: immediately refresh time and re-synchronize
        scheduleNextTick();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isMounted = false;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = now.getSeconds();
  const isEvenSecond = seconds % 2 === 0;

  // Format date based on active locale: id-ID vs en-US
  const locale = language === 'en' ? 'en-US' : 'id-ID';
  const { dateString, shortDateString } = (() => {
    try {
      const parts = new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).formatToParts(now);

      const weekday = parts.find((p) => p.type === 'weekday')?.value || '';
      const day = parts.find((p) => p.type === 'day')?.value || '';
      let month = parts.find((p) => p.type === 'month')?.value || '';
      const year = parts.find((p) => p.type === 'year')?.value || '';

      month = month.replace(/\.$/, '');
      const monthCap = month ? month.charAt(0).toUpperCase() + month.slice(1) : '';
      const weekdayCap = weekday ? weekday.charAt(0).toUpperCase() + weekday.slice(1) : '';

      return {
        dateString: `${weekdayCap}, ${day} ${monthCap} ${year}`.trim(),
        shortDateString: `${weekdayCap}, ${day} ${monthCap}`.trim(),
      };
    } catch (_) {
      const fallback = now.toLocaleDateString(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
      });
      return {
        dateString: fallback,
        shortDateString: fallback,
      };
    }
  })();

  const accessibleLabel = language === 'en'
    ? `Time ${hours}:${minutes}, ${shortDateString}`
    : `Jam ${hours}:${minutes}, ${shortDateString}`;

  return {
    now,
    hours,
    minutes,
    seconds,
    isEvenSecond,
    dateString,
    shortDateString,
    accessibleLabel,
  };
};

export default useClock;
