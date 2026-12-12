import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../i18n';

export interface ClockWidgetProps {
  variant?: 'card' | 'bar' | 'nothing';
  className?: string;
}

export const ClockWidget: React.FC<ClockWidgetProps> = ({
  variant = 'nothing',
  className = '',
}) => {
  const { language } = useTranslation();
  const [time, setTime] = useState({ hours: '00', minutes: '00', date: '' });

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const locale = language === 'en' ? 'en-US' : 'id-ID';
      setTime({
        hours: String(now.getHours()).padStart(2, '0'),
        minutes: String(now.getMinutes()).padStart(2, '0'),
        date: now.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase()
      });
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [language]);

  if (variant === 'bar') {
    return (
      <div className={`flex items-center gap-3 text-xs select-none cursor-pointer group ${className}`.trim()} role="timer">
        <span className="text-neutral-500 dark:text-[#71717A] group-hover:text-neutral-900 dark:group-hover:text-neutral-300 transition-colors">
          {time.date}
        </span>
        <span className="font-mono text-neutral-900 dark:text-[#EDEDED] font-semibold tracking-wide tabular-nums">
          {time.hours}:{time.minutes}
        </span>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className={`w-full h-[210px] rounded-[15px] p-6 bg-white/70 dark:bg-black/50 backdrop-blur-xl border border-black/10 dark:border-white/10 hover:border-black/20 dark:hover:border-white/20 transition-all duration-300 flex flex-col justify-between select-none cursor-pointer group shadow-sm ${className}`.trim()}>
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono tracking-widest text-neutral-500 dark:text-white/40 uppercase font-medium">
            CALM TIME
          </span>
          <span className="text-[10px] font-mono text-neutral-500 dark:text-white/40 tracking-wider">
            WIB
          </span>
        </div>
        <div className="my-auto">
          <div className="font-mono text-5xl sm:text-6xl font-bold tracking-tight text-neutral-900 dark:text-white tabular-nums leading-none">
            {time.hours}:{time.minutes}
          </div>
          <p className="text-xs sm:text-sm font-sans text-neutral-600 dark:text-white/50 mt-2.5 font-normal tracking-wide">
            {time.date}
          </p>
        </div>
        <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between text-[11px] text-neutral-500 dark:text-white/40 font-sans">
          <span className="tracking-wide">Jakarta · Indonesia</span>
          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400/50 group-hover:bg-neutral-900 dark:bg-white/25 dark:group-hover:bg-white/70 transition-colors" />
        </div>
      </div>
    );
  }

  return (
    <div className={`aspect-square w-full bg-white/80 dark:bg-[#121212] border border-black/10 dark:border-white/10 rounded-[15px] p-3.5 flex flex-col justify-between relative overflow-hidden group select-none shadow-sm dark:shadow-lg dark:shadow-black/40 backdrop-blur-md transition-colors ${className}`.trim()}>
      {/* Top Row: Digital Clock & Red Dot Indicator */}
      <div className="flex items-start justify-between w-full">
        <div className="flex items-baseline font-mono text-2xl md:text-3xl font-light text-neutral-900 dark:text-neutral-100 tracking-tight">
          <span>{time.hours}</span>
          <span className="text-neutral-400 dark:text-neutral-500 mx-0.5 animate-pulse">:</span>
          <span>{time.minutes}</span>
        </div>
        <div className="w-2 h-2 rounded-full bg-[#D71920] animate-pulse mt-1.5 shadow-[0_0_8px_rgba(215,25,32,0.6)]" />
      </div>

      {/* Bottom Row: Date & Studio Subtitle */}
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300 tracking-wider">
          {time.date || 'RAB, 24 OKT'}
        </span>
        <span className="font-mono text-[9px] text-neutral-500 dark:text-neutral-400 uppercase tracking-widest">
          RASFALZ // SYSTEM
        </span>
      </div>
    </div>
  );
};

export default ClockWidget;
