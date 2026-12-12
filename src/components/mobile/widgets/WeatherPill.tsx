import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

// Dotted sun icon for Nothing Phone aesthetic
const DottedSunIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    {/* Center dot matrix */}
    <circle cx="12" cy="12" r="2.2" />
    <circle cx="12" cy="7" r="1.2" />
    <circle cx="12" cy="17" r="1.2" />
    <circle cx="7" cy="12" r="1.2" />
    <circle cx="17" cy="12" r="1.2" />
    {/* Diagonals */}
    <circle cx="8.5" cy="8.5" r="1.1" />
    <circle cx="15.5" cy="8.5" r="1.1" />
    <circle cx="8.5" cy="15.5" r="1.1" />
    <circle cx="15.5" cy="15.5" r="1.1" />
    {/* Outer rays */}
    <circle cx="12" cy="3.5" r="1" />
    <circle cx="12" cy="20.5" r="1" />
    <circle cx="3.5" cy="12" r="1" />
    <circle cx="20.5" cy="12" r="1" />
  </svg>
);

export const WeatherPill: React.FC = () => {
  const { setWeatherSheetOpen, playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const [condition, setCondition] = useState('Sunny');

  // Attempt live weather fetch from Open-Meteo with fallback
  useEffect(() => {
    let isMounted = true;
    const fetchWeather = async () => {
      try {
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=-6.2088&longitude=106.8456&current_weather=true',
          { signal: AbortSignal.timeout(3000) }
        );
        if (!res.ok) return;
        const data = await res.json();
        const code = data?.current_weather?.weathercode;
        if (isMounted && typeof code === 'number') {
          if (code === 0) setCondition('Clear');
          else if (code <= 3) setCondition('Sunny');
          else if (code <= 48) setCondition('Foggy');
          else if (code <= 67) setCondition('Rainy');
          else setCondition('Cloudy');
        }
      } catch {
        // keep fallback 'Sunny'
      }
    };
    fetchWeather();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleClick = () => {
    playHapticClick();
    setWeatherSheetOpen(true);
  };

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={handleClick}
      aria-label={`Current weather: ${condition}. Tap to view weather forecast.`}
      className={`col-span-2 row-span-1 w-full h-full rounded-full px-5 py-2.5 flex items-center justify-between select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
        isDark
          ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/5'
          : 'bg-[#F7F0EE] text-[#141414] border border-black/[0.04]'
      }`}
      style={{
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
      }}
    >
      <div className="flex items-center gap-3">
        <DottedSunIcon
          className={`w-6 h-6 transition-transform duration-300 hover:rotate-45 ${
            isDark ? 'text-neutral-200' : 'text-[#141414]'
          }`}
        />
        <span
          className={`text-[11px] font-medium tracking-wider uppercase ${
            isDark ? 'text-[#8E8E93]' : 'text-[#6E6A68]'
          }`}
        >
          JAKARTA
        </span>
      </div>

      <span
        className="font-medium text-sm md:text-base tracking-tight"
        style={{ fontFamily: '"Inter", "DM Sans", sans-serif' }}
      >
        {condition}
      </span>
    </motion.button>
  );
};
