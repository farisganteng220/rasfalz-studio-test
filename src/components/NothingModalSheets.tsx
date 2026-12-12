import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Activity, Users, Briefcase, Coffee, CloudRain, Wind, Sun, Droplets } from 'lucide-react';
import { useDeviceStore } from '../store/useDeviceStore';

export const NothingModalSheets: React.FC = () => {
  const {
    isStatsSheetOpen,
    setStatsSheetOpen,
    isWeatherSheetOpen,
    setWeatherSheetOpen,
    isGlyphStatusOpen,
    setGlyphStatusOpen,
    networkSpeed,
    batteryLevel,
    weatherTemp,
    weatherHumidity,
    weatherCondition,
    playHapticClick,
  } = useDeviceStore();

  return (
    <>
      {/* 1. Site Stats Sheet (System Monitor) */}
      <AnimatePresence>
        {isStatsSheetOpen && (
          <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-md">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="w-full max-w-[420px] rounded-t-[15px] bg-[#161718] border-t border-white/20 p-5 text-white shadow-2xl select-none space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                  <span className="font-mono text-xs uppercase tracking-widest text-neutral-300 font-bold">
                    SYSTEM MONITOR // TELEMETRY
                  </span>
                </div>
                <button
                  onClick={() => {
                    playHapticClick();
                    setStatsSheetOpen(false);
                  }}
                  className="p-1 rounded-full text-neutral-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="p-3 rounded-[15px] bg-white/5 border border-white/10">
                  <div className="flex items-center gap-1.5 text-neutral-400 text-[10px]">
                    <Users size={12} />
                    <span>VISITORS TODAY</span>
                  </div>
                  <div className="font-dot text-xl font-bold mt-1 text-white">1,428</div>
                </div>

                <div className="p-3 rounded-[15px] bg-white/5 border border-white/10">
                  <div className="flex items-center gap-1.5 text-neutral-400 text-[10px]">
                    <Briefcase size={12} />
                    <span>PROJECTS DONE</span>
                  </div>
                  <div className="font-dot text-xl font-bold mt-1 text-white">6 CASE STUDIES</div>
                </div>

                <div className="p-3 rounded-[15px] bg-white/5 border border-white/10">
                  <div className="flex items-center gap-1.5 text-neutral-400 text-[10px]">
                    <Activity size={12} />
                    <span>LIVE THROUGHPUT</span>
                  </div>
                  <div className="font-dot text-xl font-bold mt-1 text-[#E8212B]">
                    {networkSpeed}
                  </div>
                </div>

                <div className="p-3 rounded-[15px] bg-white/5 border border-white/10">
                  <div className="flex items-center gap-1.5 text-neutral-400 text-[10px]">
                    <Coffee size={12} />
                    <span>COFFEE FUEL</span>
                  </div>
                  <div className="font-dot text-xl font-bold mt-1 text-amber-400">
                    3 ESPRESSO
                  </div>
                </div>
              </div>

              {/* Technical specs */}
              <div className="p-3 rounded-[15px] bg-black/40 border border-white/5 font-mono text-[10px] text-neutral-400 space-y-1">
                <div className="flex justify-between">
                  <span>FRAME RATE</span>
                  <span className="text-white">60 FPS (V-SYNC)</span>
                </div>
                <div className="flex justify-between">
                  <span>BATTERY CAPACITY</span>
                  <span className="text-white">{batteryLevel}% LI-POLY</span>
                </div>
                <div className="flex justify-between">
                  <span>ARCHITECTURE</span>
                  <span className="text-white">NOTHING OS 2.0 (SPA)</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Weather Detail Sheet */}
      <AnimatePresence>
        {isWeatherSheetOpen && (
          <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-md">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="w-full max-w-[420px] rounded-t-[15px] bg-[#161718] border-t border-white/20 p-5 text-white shadow-2xl select-none space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <CloudRain size={16} className="text-[#E8212B]" />
                  <span className="font-mono text-xs uppercase tracking-widest text-neutral-300 font-bold">
                    WEATHER // JAKARTA, ID
                  </span>
                </div>
                <button
                  onClick={() => {
                    playHapticClick();
                    setWeatherSheetOpen(false);
                  }}
                  className="p-1 rounded-full text-neutral-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Main Weather Display */}
              <div className="flex items-center justify-between p-4 rounded-[15px] bg-white/5 border border-white/10">
                <div>
                  <div className="font-dot text-4xl font-black text-white">{weatherTemp}°C</div>
                  <span className="font-mono text-xs text-neutral-400 font-bold uppercase block mt-1">
                    {weatherCondition} · RAIN CHANCE 40%
                  </span>
                </div>
                <div className="text-right font-mono text-xs text-neutral-400 space-y-1">
                  <div className="flex items-center gap-1 justify-end">
                    <Droplets size={12} className="text-sky-400" />
                    <span>HUMIDITY: {weatherHumidity}%</span>
                  </div>
                  <div className="flex items-center gap-1 justify-end">
                    <Wind size={12} className="text-neutral-300" />
                    <span>WIND: 12 KM/H</span>
                  </div>
                  <div className="flex items-center gap-1 justify-end">
                    <Sun size={12} className="text-amber-400" />
                    <span>UV INDEX: 4 (MODERATE)</span>
                  </div>
                </div>
              </div>

              {/* Hourly Forecast Pill Strip */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none font-mono text-[10px]">
                {[
                  { time: 'NOW', temp: '20°', condition: '☁' },
                  { time: '14:00', temp: '22°', condition: '⛅' },
                  { time: '16:00', temp: '21°', condition: '🌧' },
                  { time: '18:00', temp: '19°', condition: '🌙' },
                  { time: '20:00', temp: '18°', condition: '🌧' },
                  { time: '22:00', temp: '17°', condition: '☁' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex-1 min-w-[56px] py-2.5 px-1 rounded-xl bg-white/5 border border-white/5 flex flex-col items-center gap-1"
                  >
                    <span className="text-neutral-400">{item.time}</span>
                    <span className="text-sm">{item.condition}</span>
                    <span className="font-bold text-white font-dot">{item.temp}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Glyph Chip Status Modal */}
      <AnimatePresence>
        {isGlyphStatusOpen && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-[340px] rounded-[15px] bg-[#1A1B1C] border border-white/20 p-5 text-white shadow-2xl space-y-3.5 select-none"
            >
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="font-mono text-xs uppercase tracking-widest text-neutral-300 font-bold">
                  GLYPH // STATUS
                </span>
                <button
                  onClick={() => {
                    playHapticClick();
                    setGlyphStatusOpen(false);
                  }}
                  className="p-1 rounded-full text-neutral-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-2.5 font-mono text-xs">
                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/10">
                  <Sparkles size={16} className="text-red-500 flex-shrink-0" />
                  <div>
                    <span className="font-bold block text-white">OPEN TO WORK</span>
                    <span className="text-[10px] text-neutral-400">Available for freelance UI/UX & Web projects</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/10">
                  <Activity size={16} className="text-emerald-400 flex-shrink-0" />
                  <div>
                    <span className="font-bold block text-white">CURRENTLY LEARNING</span>
                    <span className="text-[10px] text-neutral-400">Spatial design, WebGL shader art & Rust</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/10">
                  <Coffee size={16} className="text-amber-400 flex-shrink-0" />
                  <div>
                    <span className="font-bold block text-white">COFFEE COUNTER</span>
                    <span className="text-[10px] text-neutral-400">3 espresso shots recorded today</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
