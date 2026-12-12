import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { DrawerAppItem } from './drawerApps';
import { useTranslation } from '../../i18n';

interface AppIconProps {
  app: DrawerAppItem;
  size?: 'sm' | 'md' | 'lg';
  isDesktop?: boolean;
  onLaunch: (app: DrawerAppItem) => void;
  index?: number;
}

export const AppIcon: React.FC<AppIconProps> = ({
  app,
  size = 'md',
  isDesktop = false,
  onLaunch,
  index = 0,
}) => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const IconComponent = app.icon;
  const localizedName = t(`apps.${app.id}.name` as any) || app.name;

  // Sizes:
  // Mobile: 56px icon container (rounded-[14px]), 24px glyph
  // Desktop: 64px icon container (rounded-[15px]), 28px glyph
  const boxDimension = isDesktop ? 'w-16 h-16' : 'w-14 h-14';
  const iconGlyphSize = isDesktop ? 28 : 24;

  const itemVariants: import('framer-motion').Variants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 8,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.22,
        ease: [0.22, 1, 0.36, 1] as const,
        delay: shouldReduceMotion ? 0 : index * 0.02,
      },
    },
  };

  return (
    <motion.button
      type="button"
      layout
      variants={itemVariants}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      onClick={() => onLaunch(app)}
      whileHover={
        isDesktop && !shouldReduceMotion
          ? {
              y: -2,
              scale: 1.06,
              transition: { duration: 0.18, ease: 'easeOut' },
            }
          : undefined
      }
      whileTap={
        !shouldReduceMotion
          ? {
              scale: 0.94,
              transition: { type: 'spring', stiffness: 500, damping: 25 },
            }
          : undefined
      }
      aria-label={t('dock.open_app', { name: localizedName })}
      className="group relative flex flex-col items-center justify-start text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:focus-visible:ring-neutral-300 rounded-[15px] p-1 min-w-[64px] min-h-[76px] select-none cursor-pointer transition-colors"
    >
      {/* Squircle Icon Container */}
      <div
        className={`relative ${boxDimension} flex items-center justify-center rounded-[14px] md:rounded-[15px] border border-black/[0.06] dark:border-white/[0.08] bg-black/[0.035] dark:bg-white/[0.045] shadow-[0_4px_14px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.32)] group-hover:border-black/15 dark:group-hover:border-white/20 group-hover:bg-black/[0.06] dark:group-hover:bg-white/[0.08] transition-all duration-200 overflow-hidden`}
        style={{
          boxShadow: isDesktop
            ? '0 4px 14px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
            : undefined,
        }}
      >
        {/* Subtle Top Inner Highlight */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />

        {/* Central Glyph with Uniform 1.75 Stroke */}
        <IconComponent
          size={iconGlyphSize}
          strokeWidth={1.75}
          className="text-neutral-800 dark:text-[#F0F0F3] group-hover:text-black dark:group-hover:text-white transition-colors duration-180"
        />
      </div>

      {/* Label Underneath (12-13px medium, 1 line, truncate) */}
      <span className="mt-2 w-full max-w-[76px] md:max-w-[84px] text-[12px] md:text-[13px] font-medium text-neutral-700 dark:text-neutral-300 group-hover:text-neutral-900 dark:group-hover:text-white truncate font-sans tracking-tight transition-colors duration-180">
        {localizedName}
      </span>
    </motion.button>
  );
};
