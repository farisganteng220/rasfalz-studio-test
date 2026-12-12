import React from 'react';
import { APPS } from '../../../data/apps';
import { AppDefinition } from '../../../types';
import { AppIcon } from './AppIcon';

export interface SuggestedRowProps {
  recentAppIds: string[];
  onOpenApp: (app: AppDefinition) => void;
  onLongPressApp: (app: AppDefinition) => void;
  isThemed?: boolean;
  isDark?: boolean;
}

export const SuggestedRow: React.FC<SuggestedRowProps> = ({
  recentAppIds,
  onOpenApp,
  onLongPressApp,
  isThemed = false,
  isDark = true,
}) => {
  // Resolve top 5 apps: recent IDs or fallback defaults
  const fallbackOrder = ['portfolio', 'profile', 'camera', 'music', 'social'];
  const orderedIds = [...new Set([...recentAppIds, ...fallbackOrder])].slice(0, 5);

  const suggestedApps: AppDefinition[] = orderedIds
    .map((id) => APPS.find((a) => a.id === id))
    .filter((a): a is AppDefinition => !!a);

  return (
    <div className="w-full flex flex-col items-center pt-2 pb-3">
      {/* Label section */}
      <div className="w-full px-5 flex items-center justify-between pb-2.5">
        <span className="text-[11px] font-mono tracking-wider text-[#A9A1A5] uppercase font-semibold">
          SUGGESTED APPS
        </span>
      </div>

      {/* 5 Icons Row */}
      <div className="w-full px-4 flex items-start justify-between gap-2 max-w-[420px]">
        {suggestedApps.map((app, index) => (
          <div
            key={app.id}
            className="flex flex-col items-center flex-1 max-w-[72px] min-w-0"
          >
            <AppIcon
              app={app}
              isThemed={isThemed}
              isDark={isDark}
              onClick={() => onOpenApp(app)}
              onLongPress={() => onLongPressApp(app)}
              animateStagger
              index={index}
            />
            <span
              className={`text-[12px] truncate w-full text-center mt-1.5 leading-tight select-none ${
                isDark ? 'text-[#E8E1E4]' : 'text-[#1C1B1F]'
              }`}
              style={{ maxWidth: '72px' }}
            >
              {app.name.split(' ')[0]}
            </span>
          </div>
        ))}
      </div>

      {/* Thin centered divider: 1px rgba(255,255,255,.12), 40% width */}
      <div
        className="mt-4 w-[40%] h-[1px]"
        style={{
          backgroundColor: isDark
            ? 'rgba(255, 255, 255, 0.12)'
            : 'rgba(0, 0, 0, 0.12)',
        }}
      />
    </div>
  );
};
