import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Share2, Globe } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore } from '../../../store/useSettingsStore';

const GithubIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

export const SocialPillStack: React.FC = () => {
  const navigate = useNavigate();
  const { playHapticClick } = useDeviceStore();
  const { theme } = useSettingsStore();
  const isDark = theme === 'dark';

  const handleClick = (route: string) => {
    playHapticClick();
    navigate(route);
  };

  return (
    <div className="col-span-2 row-span-2 w-full h-full flex flex-col justify-between gap-2.5">
      {/* Top Pill: GitHub & Web */}
      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={() => handleClick('/social')}
        aria-label="Social feeds: GitHub and Web"
        className={`w-full flex-1 rounded-full px-4 py-2.5 flex items-center justify-between select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
          isDark
            ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/5'
            : 'bg-[#F7F0EE] text-[#141414] border border-black/[0.04]'
        }`}
        style={{
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <GithubIcon className={`w-4 h-4 ${isDark ? 'text-white' : 'text-[#141414]'}`} />
          <span className="font-medium text-xs tracking-tight">GitHub // Lab</span>
        </div>
        <span className="text-[10px] font-mono text-[#D9141E] font-bold">@rasfalz</span>
      </motion.button>

      {/* Bottom Pill: Instagram & Community */}
      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={() => handleClick('/social')}
        aria-label="Social feeds: Instagram and Channels"
        className={`w-full flex-1 rounded-full px-4 py-2.5 flex items-center justify-between select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
          isDark
            ? 'bg-[#1D1D1F] text-[#F5F5F5] border border-white/5'
            : 'bg-[#F7F0EE] text-[#141414] border border-black/[0.04]'
        }`}
        style={{
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <InstagramIcon className={`w-4 h-4 ${isDark ? 'text-white' : 'text-[#141414]'}`} />
          <span className="font-medium text-xs tracking-tight">Instagram // Feed</span>
        </div>
        <span className="text-[10px] font-mono text-[#D9141E] font-bold">2.4k</span>
      </motion.button>
    </div>
  );
};
