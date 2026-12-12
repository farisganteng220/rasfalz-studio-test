import React from 'react';
import { AppIcon } from './AppIcon';
import type { DrawerAppItem } from './drawerApps';
import { useTranslation } from '../../i18n';

interface DrawerSuggestedProps {
  apps: DrawerAppItem[];
  onLaunch: (app: DrawerAppItem) => void;
  isDesktop?: boolean;
}

export const DrawerSuggested: React.FC<DrawerSuggestedProps> = ({
  apps,
  onLaunch,
  isDesktop = false,
}) => {
  const { t } = useTranslation();
  const suggestedApps = apps.filter((app) => app.isSuggested).slice(0, 4);

  if (suggestedApps.length === 0) return null;

  return (
    <div className="w-full pt-1 pb-4 border-b border-black/[0.06] dark:border-white/[0.06]">
      {/* Group Header: 11px uppercase, 0.08em letter-spacing, 60% opacity */}
      <div className="flex items-center justify-between mb-3 px-1">
        <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.08em] text-neutral-800/60 dark:text-neutral-200/60 select-none">
          {t('drawer.suggested')}
        </span>
        <span className="text-[10px] font-mono text-neutral-500/50 uppercase tracking-widest select-none">
          {t('drawer.apps_count', { count: suggestedApps.length })}
        </span>
      </div>

      {/* 4-Column Grid for Suggested Row */}
      <div className="grid grid-cols-4 gap-x-3 gap-y-2 justify-items-center">
        {suggestedApps.map((app, index) => (
          <AppIcon
            key={`suggested-${app.id}`}
            app={app}
            isDesktop={isDesktop}
            onLaunch={onLaunch}
            index={index}
          />
        ))}
      </div>
    </div>
  );
};
