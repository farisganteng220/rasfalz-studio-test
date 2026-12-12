import React from 'react';
import { AppDefinition } from '../../../types';
import { AppIcon } from './AppIcon';

export interface AppGridProps {
  apps: AppDefinition[];
  onOpenApp: (app: AppDefinition) => void;
  onLongPressApp: (app: AppDefinition) => void;
  isThemed?: boolean;
  isDark?: boolean;
  animateStagger?: boolean;
}

export const AppGrid: React.FC<AppGridProps> = ({
  apps,
  onOpenApp,
  onLongPressApp,
  isThemed = false,
  isDark = true,
  animateStagger = true,
}) => {
  return (
    <div
      role="grid"
      aria-label="Daftar Aplikasi"
      className="w-full grid grid-cols-4 gap-x-2 sm:gap-x-3 gap-y-6 sm:gap-y-7 px-3 select-none"
    >
      {apps.map((app, index) => (
        <div
          key={app.id}
          role="gridcell"
          className="flex flex-col items-center text-center select-none"
        >
          <AppIcon
            app={app}
            isThemed={isThemed}
            isDark={isDark}
            onClick={() => onOpenApp(app)}
            onLongPress={() => onLongPressApp(app)}
            animateStagger={animateStagger}
            index={index}
          />
          <span
            className={`text-[12px] truncate w-full text-center mt-1.5 leading-tight select-none ${
              isDark ? 'text-[#E8E1E4]' : 'text-[#1C1B1F]'
            }`}
            style={{ maxWidth: '72px' }}
          >
            {app.name}
          </span>
        </div>
      ))}
    </div>
  );
};
