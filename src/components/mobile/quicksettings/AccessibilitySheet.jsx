import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sliders, Eye, ZapOff, ArrowRight } from 'lucide-react';
import { useSettingsStore, applySettingsToDOM } from '../../../store/useSettingsStore';
import { Switch } from '../../ui/Switch';
import { useTranslation } from '../../../i18n';

export const AccessibilitySheet = ({ isOpen, onClose, onOpenFullSettings }) => {
  const { t } = useTranslation();
  const settings = useSettingsStore();
  const {
    highContrast,
    setHighContrast,
    reduceMotion,
    setReduceMotion,
  } = settings;

  // Read current textScale percentage (default 100)
  const [textPercent, setTextPercent] = useState(() => {
    try {
      const saved = localStorage.getItem('rasfalz_custom_font_scale');
      if (saved) return parseInt(saved, 10);
      if (settings.textScale === '115%') return 115;
      if (settings.textScale === '130%') return 130;
    } catch (_) {}
    return 100;
  });

  // Apply custom font-scale directly to document root
  const handleScaleChange = (val) => {
    setTextPercent(val);
    try {
      localStorage.setItem('rasfalz_custom_font_scale', String(val));
      document.documentElement.style.setProperty('--font-scale', `${val / 100}rem`);
      document.documentElement.style.fontSize = `${(val / 100) * 16}px`;
    } catch (_) {}
  };

  const handleToggleHighContrast = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    const nextVal = !highContrast;
    setHighContrast(nextVal);
    applySettingsToDOM({ ...settings, highContrast: nextVal });
  };

  const handleToggleReduceMotion = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    const nextVal = !reduceMotion;
    setReduceMotion(nextVal);
    applySettingsToDOM({ ...settings, reduceMotion: nextVal });
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="app-viewport z-[60] flex flex-col justify-end md:hidden">
          {/* Dim backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Bottom sheet card */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="relative z-10 w-full bg-[#F2F2F4] dark:bg-[#1C1C1E] text-[#121312] dark:text-white rounded-t-[15px] px-5 pt-5 pb-[max(env(safe-area-inset-bottom,0px),32px)] border-t border-black/10 dark:border-white/10 shadow-2xl flex flex-col gap-5 select-none transition-colors duration-200"
        >
          {/* Top handle pill */}
          <div className="w-10 h-1 bg-black/20 dark:bg-white/20 rounded-full mx-auto" />

          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-black/10 dark:border-white/10">
            <div className="flex items-center gap-2">
              <Sliders size={18} className="text-[#E31B23]" />
              <span className="font-mono text-xs font-bold tracking-wider uppercase text-[#121312] dark:text-white font-['Doto',monospace]">
                {t('quick_settings.accessibility_quick_title')}
              </span>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-[#E5E5EA] dark:bg-[#2C2C2E] flex items-center justify-center text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors"
              aria-label={t('quick_settings.accessibility_close')}
            >
              <X size={15} />
            </button>
          </div>

          {/* Control 1: Ukuran Teks (Slider 85% - 150%) */}
          <div className="bg-[#E5E5EA] dark:bg-[#2C2C2E] p-4 rounded-[15px] flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#121312] dark:text-white">{t('quick_settings.text_size_label')}</span>
              <span className="font-mono text-xs font-bold text-[#E31B23] bg-white dark:bg-[#1C1C1E] px-2 py-0.5 rounded-full shadow-xs">
                {textPercent}% {textPercent === 100 && `(${t('quick_settings.text_size_normal')})`}
              </span>
            </div>

            <div className="relative flex items-center py-1">
              <input
                type="range"
                min="85"
                max="150"
                step="5"
                value={textPercent}
                onChange={(e) => handleScaleChange(Number(e.target.value))}
                role="slider"
                aria-label={t('quick_settings.text_size_slider')}
                aria-valuenow={textPercent}
                aria-valuemin={85}
                aria-valuemax={150}
                className="w-full h-2 bg-black/10 dark:bg-[#1C1C1E] rounded-[10px] appearance-none cursor-pointer accent-[#E31B23]"
              />
            </div>

            <div className="flex justify-between text-[10px] text-[#767977] dark:text-[#9A9A9F] font-mono">
              <span>85%</span>
              <span>100%</span>
              <span>120%</span>
              <span>150%</span>
            </div>
          </div>

          {/* Control 2: Kontras Tinggi Toggle */}
          <div
            onClick={handleToggleHighContrast}
            className="bg-[#E5E5EA] dark:bg-[#2C2C2E] p-3.5 sm:p-4 rounded-[15px] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-transform select-none"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0 pr-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  highContrast
                    ? 'bg-[#D71920] text-white shadow-[0_0_10px_rgba(215,25,32,0.5)]'
                    : 'bg-white text-neutral-500 dark:bg-[#1C1C1E] dark:text-neutral-400 shadow-xs'
                }`}
              >
                <Eye size={17} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-[#121312] dark:text-white truncate">{t('quick_settings.high_contrast_title')}</span>
                <span className="text-[10px] text-[#767977] dark:text-[#9A9A9F] leading-tight">{t('quick_settings.high_contrast_desc')}</span>
              </div>
            </div>

            <Switch
              checked={highContrast}
              onChange={handleToggleHighContrast}
              label={t('quick_settings.high_contrast_toggle')}
              id="sheet-switch-high-contrast"
            />
          </div>

          {/* Control 3: Kurangi Animasi Toggle */}
          <div
            onClick={handleToggleReduceMotion}
            className="bg-[#E5E5EA] dark:bg-[#2C2C2E] p-3.5 sm:p-4 rounded-[15px] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-transform select-none"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0 pr-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  reduceMotion
                    ? 'bg-[#D71920] text-white shadow-[0_0_10px_rgba(215,25,32,0.5)]'
                    : 'bg-white text-neutral-500 dark:bg-[#1C1C1E] dark:text-neutral-400 shadow-xs'
                }`}
              >
                <ZapOff size={17} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-[#121312] dark:text-white truncate">{t('quick_settings.reduce_motion_title')}</span>
                <span className="text-[10px] text-[#767977] dark:text-[#9A9A9F] leading-tight">{t('quick_settings.reduce_motion_desc')}</span>
              </div>
            </div>

            <Switch
              checked={reduceMotion}
              onChange={handleToggleReduceMotion}
              label={t('quick_settings.reduce_motion_toggle')}
              id="sheet-switch-reduce-motion"
            />
          </div>

          {/* Control 4: Tombol Buka Pengaturan Lengkap */}
          <button
            onClick={() => {
              onClose();
              onOpenFullSettings?.();
            }}
            className="w-full py-3.5 px-4 rounded-full bg-[#121312] text-white dark:bg-white dark:text-[#111111] font-semibold text-xs flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md"
          >
            <span>{t('quick_settings.open_settings_full')}</span>
            <ArrowRight size={15} />
          </button>
        </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default AccessibilitySheet;
