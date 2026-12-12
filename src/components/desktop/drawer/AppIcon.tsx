import React, { useRef } from 'react';
import {
  User,
  Briefcase,
  Camera,
  Music,
  Newspaper,
  Share2,
  Users,
  ShoppingBag,
  HeartHandshake,
  Palette,
  SlidersHorizontal,
  Minus,
} from 'lucide-react';
import { AppDefinition } from '../../../types';

export const APP_LAUNCHPAD_GRADIENTS: Record<string, string> = {
  profile: 'linear-gradient(135deg, #7C5CFF 0%, #5B3FE0 100%)',
  portfolio: 'linear-gradient(135deg, #FF8A4C 0%, #F2542D 100%)',
  camera: 'linear-gradient(135deg, #3A3A42 0%, #1C1C21 100%)',
  music: 'linear-gradient(135deg, #1ED760 0%, #0E9F45 100%)',
  news: 'linear-gradient(135deg, #FF5A5F 0%, #D92B3A 100%)',
  social: 'linear-gradient(135deg, #4DA3FF 0%, #2563EB 100%)',
  community: 'linear-gradient(135deg, #2DD4BF 0%, #0E9F8E 100%)',
  shop: 'linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)',
  donation: 'linear-gradient(135deg, #F472B6 0%, #DB2777 100%)',
  identity: 'linear-gradient(135deg, #C084FC 0%, #9333EA 100%)',
  accessibility: 'linear-gradient(135deg, #67D4FF 0%, #0EA5E9 100%)',
};

export const renderLaunchpadGlyph = (appId: string, size = 36, color = '#FFFFFF') => {
  const strokeWidth = 1.8;
  switch (appId) {
    case 'profile':
      return <User size={size} strokeWidth={strokeWidth} color={color} />;
    case 'portfolio':
      return <Briefcase size={size} strokeWidth={strokeWidth} color={color} />;
    case 'camera':
      return <Camera size={size} strokeWidth={strokeWidth} color={color} />;
    case 'music':
      return <Music size={size} strokeWidth={strokeWidth} color={color} />;
    case 'news':
      return <Newspaper size={size} strokeWidth={strokeWidth} color={color} />;
    case 'social':
      return <Share2 size={size} strokeWidth={strokeWidth} color={color} />;
    case 'community':
      return <Users size={size} strokeWidth={strokeWidth} color={color} />;
    case 'shop':
      return <ShoppingBag size={size} strokeWidth={strokeWidth} color={color} />;
    case 'donation':
      return <HeartHandshake size={size} strokeWidth={strokeWidth} color={color} />;
    case 'identity':
      return <Palette size={size} strokeWidth={strokeWidth} color={color} />;
    case 'accessibility':
      return <SlidersHorizontal size={size} strokeWidth={strokeWidth} color={color} />;
    default:
      return null;
  }
};

export interface AppIconProps {
  app: AppDefinition;
  size?: number;
  glyphSize?: number;
  isJiggling?: boolean;
  hasNotification?: boolean;
  showRemoveBadge?: boolean;
  onRemove?: () => void;
  onClick?: () => void;
  onContextMenu?: (e: React.MouseEvent) => void;
  onTriggerEditMode?: () => void;
  className?: string;
  animateIn?: boolean;
  index?: number;
}

export const AppIcon: React.FC<AppIconProps> = ({
  app,
  size,
  glyphSize,
  isJiggling = false,
  hasNotification = false,
  showRemoveBadge = false,
  onRemove,
  onClick,
  onContextMenu,
  onTriggerEditMode,
  className = '',
}) => {
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongPressTriggered = useRef<boolean>(false);

  const backgroundGradient =
    APP_LAUNCHPAD_GRADIENTS[app.id] ||
    'linear-gradient(135deg, #7C5CFF 0%, #5B3FE0 100%)';

  const handleMouseDown = () => {
    isLongPressTriggered.current = false;
    if (onTriggerEditMode) {
      pressTimer.current = setTimeout(() => {
        isLongPressTriggered.current = true;
        navigator.vibrate?.(15);
        onTriggerEditMode();
      }, 350);
    }
  };

  const handleMouseUp = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isLongPressTriggered.current) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onClick?.();
  };

  // Determine glyph size based on icon size
  const actualGlyphSize = glyphSize || (size && size <= 24 ? 14 : size && size <= 64 ? 32 : 36);

  const glyph = renderLaunchpadGlyph(app.id, actualGlyphSize, '#FFFFFF') || (
    <span className="font-mono text-base font-bold text-white uppercase">
      {app.name.charAt(0)}
    </span>
  );

  return (
    <div className="relative flex items-center justify-center shrink-0">
      <button
        type="button"
        onClick={handleClick}
        onContextMenu={onContextMenu}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
        aria-label={app.name}
        style={{
          background: backgroundGradient,
          width: size ? `${size}px` : undefined,
          height: size ? `${size}px` : undefined,
          borderRadius: '22%',
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 6px 16px rgba(0, 0, 0, 0.3)',
        }}
        className={`relative flex items-center justify-center cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-white focus-visible:ring-offset-[3px] select-none hover:brightness-105 active:brightness-95 ${
          !size ? 'w-16 h-16 md:w-[72px] md:h-[72px]' : ''
        } ${className}`}
      >
        {/* Lucide Glyph */}
        <div className="flex items-center justify-center pointer-events-none drop-shadow-md">
          {glyph}
        </div>

        {/* Red Dot Notification Badge */}
        {hasNotification && (
          <span
            className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#E8212B] border-2 border-white shadow-sm"
            aria-hidden="true"
          />
        )}
      </button>

      {/* Remove Badge */}
      {showRemoveBadge && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-neutral-800 text-white border border-white/40 flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors z-20"
          aria-label={`Hapus ${app.name} dari drawer`}
        >
          <Minus size={11} strokeWidth={3} />
        </button>
      )}
    </div>
  );
};
