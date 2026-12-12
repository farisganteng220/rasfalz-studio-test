import React from 'react';
import { motion } from 'framer-motion';
import { APPS } from '../../../data/apps';
import { AppDefinition } from '../../../types';
import { FolderDefinition } from '../../../store/useDesktopDrawerStore';
import { AppIcon } from './AppIcon';

export interface FolderTileProps {
  folder: FolderDefinition;
  onClick: () => void;
  isJiggling?: boolean;
  className?: string;
}

export const FolderTile: React.FC<FolderTileProps> = ({
  folder,
  onClick,
  isJiggling = false,
  className = '',
}) => {
  // Resolve child apps
  const childApps = folder.appIds
    .map((id) => APPS.find((a) => a.id === id))
    .filter((a): a is AppDefinition => !!a)
    .slice(0, 9); // max 9 in 3x3 preview

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      <motion.button
        type="button"
        layoutId={`folder-tile-${folder.id}`}
        animate={
          isJiggling
            ? {
                rotate: [-1.5, 1.5, -1.5],
                transition: { repeat: Infinity, duration: 0.22, ease: 'easeInOut' },
              }
            : { rotate: 0 }
        }
        whileHover={!isJiggling ? { scale: 1.08, filter: 'brightness(1.08)' } : {}}
        whileTap={{ scale: 0.94 }}
        onClick={onClick}
        aria-label={`Buka folder ${folder.name}`}
        style={{
          borderRadius: '22%',
          background: 'rgba(255, 255, 255, 0.22)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 6px 16px rgba(0, 0, 0, 0.25)',
          backdropFilter: 'blur(20px)',
        }}
        className="w-16 h-16 md:w-[72px] md:h-[72px] p-2 flex items-center justify-center cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-white focus-visible:ring-offset-[3px] relative group"
      >
        {/* 3x3 mini preview grid */}
        <div className="w-full h-full grid grid-cols-3 gap-1 items-center justify-items-center">
          {childApps.map((app) => (
            <div key={app.id} className="w-[18px] h-[18px] flex items-center justify-center">
              <AppIcon app={app} size={18} glyphSize={10} className="shadow-none" />
            </div>
          ))}
          {/* Empty slot fillers if fewer than 9 icons */}
          {Array.from({ length: Math.max(0, 9 - childApps.length) }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="w-[18px] h-[18px] rounded-[22%] bg-white/[0.08]"
            />
          ))}
        </div>
      </motion.button>

      {/* Folder Name Label */}
      <span
        className="mt-2 text-[12px] md:text-[13px] font-medium text-white truncate max-w-[96px] text-center leading-tight tracking-wide select-none"
        style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.65)' }}
      >
        {folder.name}
      </span>
    </div>
  );
};
