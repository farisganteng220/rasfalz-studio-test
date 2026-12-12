import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Accessibility } from 'lucide-react';
import { useSettingsStore } from '../../../store/useSettingsStore';
import { useTranslation } from '../../../i18n';
import { AccessibilitySheet } from './AccessibilitySheet';

export const AccessibilityTile = ({ onOpenFullSettings }) => {
  const { t } = useTranslation();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { highContrast, reduceMotion } = useSettingsStore();

  // Read custom font scale
  const [savedScale, setSavedScale] = useState(() => {
    try {
      const s = localStorage.getItem('rasfalz_custom_font_scale');
      return s ? parseInt(s, 10) : 100;
    } catch (_) {
      return 100;
    }
  });

  // Check if any accessibility setting is active
  const isAnyActive = highContrast || reduceMotion || savedScale !== 100;

  // Build summary subtext
  const subtextParts = [];
  subtextParts.push(t('quick_settings.text_summary', { scale: savedScale }));
  subtextParts.push(t('quick_settings.contrast_summary', { level: highContrast ? t('quick_settings.contrast_high') : t('quick_settings.contrast_normal') }));
  if (reduceMotion) subtextParts.push(t('quick_settings.motion_reduced_summary'));
  const summarySubtext = subtextParts.join(' · ');

  const handleTileClick = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(10); } catch (_) {}
    }
    setIsSheetOpen(true);
  };

  return (
    <>
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.15 }}
        onClick={handleTileClick}
        role="button"
        aria-label={`${t('apps.accessibility.name')}: ${summarySubtext}`}
        aria-pressed={isAnyActive}
        className={`w-full h-[64px] rounded-full px-5 flex items-center gap-3.5 select-none text-left cursor-pointer transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#E31B23] outline-none ${
          isAnyActive
            ? 'bg-[#1C1C1E] text-white dark:bg-[#5A5A5E] dark:text-white shadow-sm'
            : 'bg-[#E5E5EA] text-[#1C1C1E] hover:bg-[#DCDCE0] dark:bg-[#2C2C2E] dark:text-white/90 dark:hover:bg-[#343438]'
        }`}
      >
        {/* Accessibility Icon (Figure inside circle glyph) */}
        <div
          className={`w-6 h-6 flex items-center justify-center shrink-0 transition-colors duration-200 ${
            isAnyActive ? 'text-white' : 'text-[#767977] dark:text-[#9A9A9F]'
          }`}
        >
          <Accessibility size={23} strokeWidth={1.9} />
        </div>

        {/* Text Container */}
        <div className="flex flex-col min-w-0 flex-1 leading-tight">
          <span className={`text-[13px] font-medium tracking-tight truncate ${
            isAnyActive ? 'text-white' : 'text-[#121312] dark:text-white'
          }`}>
            {t('apps.accessibility.name')}
          </span>
          <span
            className={`text-[11px] font-sans truncate transition-colors duration-200 ${
              isAnyActive ? 'text-white/80' : 'text-[#767977] dark:text-[#9A9A9F]'
            }`}
          >
            {summarySubtext}
          </span>
        </div>
      </motion.button>

      {/* Embedded Quick Control Sheet */}
      <AccessibilitySheet
        isOpen={isSheetOpen}
        onClose={() => {
          setIsSheetOpen(false);
          try {
            const s = localStorage.getItem('rasfalz_custom_font_scale');
            if (s) setSavedScale(parseInt(s, 10));
          } catch (_) {}
        }}
        onOpenFullSettings={() => {
          setIsSheetOpen(false);
          onOpenFullSettings?.();
        }}
      />
    </>
  );
};

export default AccessibilityTile;
