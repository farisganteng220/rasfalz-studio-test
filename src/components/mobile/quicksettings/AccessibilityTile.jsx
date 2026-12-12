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
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.15 }}
        onClick={handleTileClick}
        role="button"
        aria-label={`${t('apps.accessibility.name')}: ${summarySubtext}`}
        aria-pressed={isAnyActive}
        className={`w-full h-[64px] rounded-[16px] px-3.5 flex items-center gap-3 select-none text-left cursor-pointer border transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#121312] dark:focus-visible:ring-[#EEF1EE] outline-none ${
          isAnyActive
            ? 'bg-neutral-200/80 border-black/[0.05] dark:bg-white/[0.12] dark:border-white/[0.08]'
            : 'bg-neutral-100 border-black/[0.04] dark:bg-white/[0.05] dark:border-white/[0.06] hover:bg-neutral-200/70 dark:hover:bg-white/[0.08]'
        }`}
      >
        {/* Icon chip */}
        <div
          className={`w-[30px] h-[30px] rounded-[10px] flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
            isAnyActive
              ? 'bg-[#121312] text-white dark:bg-[#EEF1EE] dark:text-[#121312]'
              : 'bg-black/[0.05] text-[#121312]/45 dark:bg-white/[0.07] dark:text-[#EEF1EE]/45'
          }`}
        >
          <Accessibility size={18} strokeWidth={2} />
        </div>

        {/* Labels */}
        <div className="flex flex-col min-w-0 flex-1 leading-tight">
          <span className="text-[12.5px] font-medium tracking-tight truncate text-[#121312] dark:text-[#EEF1EE]">
            {t('apps.accessibility.name')}
          </span>
          <span className="text-[10.5px] font-sans truncate mt-0.5 text-[#121312]/45 dark:text-[#EEF1EE]/45">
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
