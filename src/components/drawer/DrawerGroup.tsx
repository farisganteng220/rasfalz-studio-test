import React from 'react';
import { AppIcon } from './AppIcon';
import type { DrawerAppItem } from './drawerApps';
import { useTranslation } from '../../i18n';

interface DrawerGroupProps {
  title: string;
  apps: DrawerAppItem[];
  onLaunch: (app: DrawerAppItem) => void;
  isDesktop?: boolean;
  baseIndex?: number;
}

export const DrawerGroup: React.FC<DrawerGroupProps> = ({
  title,
  apps,
  onLaunch,
  isDesktop = false,
  baseIndex = 0,
}) => {
  const { t } = useTranslation();
  if (apps.length === 0) return null;

  const getGroupTitle = (group: string) => {
    switch (group) {
      case 'Kreatif':
        return t('drawer.group_kreatif');
      case 'Sosial':
        return t('drawer.group_sosial');
      case 'Media':
        return t('drawer.group_media');
      case 'Layanan':
        return t('drawer.group_layanan');
      default:
        return group;
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Group Title: 11px uppercase, 0.08em letter-spacing, 60% opacity */}
      <div className="flex items-center gap-2 px-1 select-none">
        <h3 className="text-[11px] font-sans font-semibold uppercase tracking-[0.08em] text-neutral-800/60 dark:text-neutral-200/60">
          {getGroupTitle(title)}
        </h3>
        <div className="flex-1 h-[1px] bg-black/[0.04] dark:bg-white/[0.06]" />
      </div>

      {/* Responsive Grid: 4-cols on mobile, 5-cols on tablet, 6-cols on desktop */}
      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-x-2 md:gap-x-4 gap-y-6 justify-items-center">
        {apps.map((app, index) => (
          <AppIcon
            key={app.id}
            app={app}
            isDesktop={isDesktop}
            onLaunch={onLaunch}
            index={baseIndex + index}
          />
        ))}
      </div>
    </div>
  );
};
