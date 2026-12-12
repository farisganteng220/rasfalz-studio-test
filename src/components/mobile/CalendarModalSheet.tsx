import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { useDeviceStore } from '../../store/useDeviceStore';
import { useSettingsStore } from '../../store/useSettingsStore';

export const CalendarModalSheet: React.FC = () => {
  const { isCalendarSheetOpen, setCalendarSheetOpen, playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  if (!isCalendarSheetOpen) return null;

  const handleClose = () => {
    playHapticClick();
    setCalendarSheetOpen(false);
  };

  const events = [
    {
      title: 'Studio Availability',
      time: 'Immediate • Q4 2026',
      desc: 'Open for UI/UX product design, branding, and full-stack web builds.',
      badge: 'OPEN',
      badgeColor: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      title: 'Case Study Release: Nothing OS Web',
      time: 'Friday • 14:00 WIB',
      desc: 'Interactive breakdown of tactile paper widgets and mobile ergonomics.',
      badge: 'EVENT',
      badgeColor: 'text-[#D9141E] bg-[#D9141E]/10 border-[#D9141E]/20',
    },
    {
      title: 'Open Office Hours & Review',
      time: 'Next Tuesday • 19:30 WIB',
      desc: 'Portfolio critiques and coffee chat on Discord channel.',
      badge: 'COMMUNITY',
      badgeColor: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    },
  ];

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
              <Calendar size={18} className="text-[#D9141E]" />
              <h3 className="font-serif font-bold text-lg tracking-tight">
                Studio Calendar // Availability
              </h3>
            </div>
            <button
              onClick={handleClose}
              aria-label="Close calendar sheet"
              className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-neutral-400 hover:text-black dark:hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {/* Events List */}
          <div className="space-y-3">
            {events.map((evt, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-[15px] border transition-colors ${
                  isDark
                    ? 'bg-white/5 border-white/10'
                    : 'bg-white/80 border-black/5 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[9px] font-mono px-2 py-0.5 rounded-full border font-bold ${evt.badgeColor}`}
                  >
                    {evt.badge}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] font-mono text-neutral-400">
                    <Clock size={11} />
                    <span>{evt.time}</span>
                  </div>
                </div>

                <h4 className="font-medium text-sm mt-2 tracking-tight">
                  {evt.title}
                </h4>
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    isDark ? 'text-neutral-400' : 'text-neutral-600'
                  }`}
                >
                  {evt.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Booking CTA Button */}
          <div className="pt-2">
            <button
              onClick={() => {
                handleClose();
                window.location.href = 'mailto:contact@rasfalz.studio';
              }}
              className="w-full py-3.5 rounded-full bg-[#D9141E] hover:bg-[#B50F18] text-white font-medium text-xs tracking-wider uppercase flex items-center justify-center gap-2 shadow-md"
            >
              <CheckCircle2 size={16} />
              <span>BOOK A DISCOVERY CALL</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
