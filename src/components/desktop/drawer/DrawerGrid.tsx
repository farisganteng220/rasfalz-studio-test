import React from 'react';
import { AppDefinition } from '../../../types';
import { AppIcon } from './AppIcon';

export interface DrawerGridProps {
  apps: AppDefinition[];
  onOpenApp: (app: AppDefinition) => void;
  onContextMenuApp?: (app: AppDefinition, e: React.MouseEvent) => void;
}

export const DrawerGrid: React.FC<DrawerGridProps> = ({
  apps,
  onOpenApp,
  onContextMenuApp,
}) => {
  return (
    <div
      role="grid"
      aria-label="Launchpad Grid"
      className="w-full max-w-[1000px] mx-auto grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-x-[36px] sm:gap-x-[48px] md:gap-x-[56px] gap-y-[32px] md:gap-y-[40px] items-center justify-items-center select-none"
    >
      {apps.map((app) => (
        <div
          key={`app-${app.id}`}
          role="gridcell"
          className="flex flex-col items-center text-center group cursor-pointer"
        >
          <AppIcon
            app={app}
            onClick={() => onOpenApp(app)}
            onContextMenu={(e) => {
              e.preventDefault();
              onContextMenuApp?.(app, e);
            }}
          />
          <span
            className="mt-2 text-[12px] md:text-[13px] font-medium text-white truncate max-w-[96px] text-center leading-tight tracking-wide select-none group-hover:opacity-100 transition-opacity"
            style={{
              textShadow: '0 1px 3px rgba(0, 0, 0, 0.65)',
            }}
          >
            {app.name}
          </span>
        </div>
      ))}
    </div>
  );
};
