import React from 'react';
import { FolderGit2, Newspaper, ShoppingBag, Camera } from 'lucide-react';
import { useDeviceStore } from '../../store/useDeviceStore';

export interface MobileQuickAppsProps {
  onOpenApp?: (appId: string) => void;
  className?: string;
}

export const MobileQuickApps: React.FC<MobileQuickAppsProps> = ({
  onOpenApp,
  className = '',
}) => {
  const { playHapticClick } = useDeviceStore();

  const QUICK_APPS = [
    {
      id: 'portfolio',
      label: 'Works',
      icon: FolderGit2,
      ariaLabel: 'Buka Portfolio',
    },
    {
      id: 'news',
      label: 'Journal',
      icon: Newspaper,
      ariaLabel: 'Buka Studio Journal',
    },
    {
      id: 'shop',
      label: 'Shop',
      icon: ShoppingBag,
      ariaLabel: 'Buka Studio Shop',
    },
    {
      id: 'camera',
      label: 'Camera',
      icon: Camera,
      ariaLabel: 'Buka Kamera Studio',
    },
  ];

  return (
    <div
      className={`flex items-center justify-between px-2 w-full select-none ${className}`.trim()}
      role="region"
      aria-label="Quick Applications"
    >
      {QUICK_APPS.map((app) => {
        const IconComponent = app.icon;
        return (
          <button
            key={app.id}
            onClick={() => {
              playHapticClick?.();
              onOpenApp?.(app.id);
            }}
            className="flex flex-col items-center group cursor-pointer outline-none"
            aria-label={app.ariaLabel}
          >
            {/* macOS Squircle Frame: w-12 h-12 rounded-[15px] bg-neutral-900 border border-white/10 */}
            <div className="w-12 h-12 rounded-[15px] bg-neutral-900 border border-white/10 flex items-center justify-center active:scale-95 transition-transform shadow-md group-hover:border-white/20">
              <IconComponent
                size={20}
                strokeWidth={1.5}
                className="text-neutral-300 group-hover:text-white transition-colors"
              />
            </div>

            {/* Label below icon */}
            <span className="text-[10px] font-sans text-neutral-400 mt-1 text-center truncate w-14">
              {app.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default MobileQuickApps;
