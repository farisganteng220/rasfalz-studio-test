import React, { useRef } from 'react';
import { motion } from 'framer-motion';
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
} from 'lucide-react';
import { AppDefinition } from '../../../types';

export const APP_SQUIRCLE_COLORS: Record<string, string> = {
  profile: '#7C5CFF',
  portfolio: '#FF7A45',
  camera: '#2D2D33',
  music: '#1DB954',
  news: '#E5484D',
  social: '#3B82F6',
  community: '#14B8A6',
  shop: '#F59E0B',
  donation: '#EC4899',
  identity: '#A855F7',
  accessibility: '#38BDF8',
};

// Map each app ID to its dedicated Lucide glyph (28px, stroke 1.8)
export const renderAppGlyph = (appId: string, color = '#FFFFFF', size = 28) => {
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
  size?: number; // default 60 (or responsive 56-60)
  isThemed?: boolean;
  hasNotification?: boolean;
  badgeContent?: string | number;
  onClick?: () => void;
  onLongPress?: () => void;
  className?: string;
  isDark?: boolean;
  animateStagger?: boolean;
  index?: number;
}

export const AppIcon: React.FC<AppIconProps> = ({
  app,
  size,
  isThemed = false,
  hasNotification = false,
  onClick,
  onLongPress,
  className = '',
  isDark = true,
  animateStagger = false,
  index = 0,
}) => {
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongPressTriggered = useRef<boolean>(false);

  const baseBg = APP_SQUIRCLE_COLORS[app.id] || app.accentColor || '#7C5CFF';
  const bgColor = isThemed ? '#3A3236' : baseBg;
  const glyphColor = isThemed ? '#D7C8FF' : '#FFFFFF';

  const handleTouchStart = () => {
    isLongPressTriggered.current = false;
    if (onLongPress) {
      pressTimer.current = setTimeout(() => {
        isLongPressTriggered.current = true;
        navigator.vibrate?.(10);
        onLongPress();
      }, 400);
    }
  };

  const handleTouchEnd = () => {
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

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onLongPress) {
      navigator.vibrate?.(10);
      onLongPress();
    }
  };

  const iconGlyph = renderAppGlyph(app.id, glyphColor, 28) || (
    <span className="font-mono text-lg font-bold uppercase" style={{ color: glyphColor }}>
      {app.name.charAt(0)}
    </span>
  );

  return (
    <button
      type="button"
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      aria-label={app.name}
      style={{
        backgroundColor: bgColor,
        width: size ? `${size}px` : undefined,
        height: size ? `${size}px` : undefined,
        borderRadius: '22%',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 4px 10px rgba(0, 0, 0, 0.35)',
      }}
      className={`relative flex items-center justify-center shrink-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#D7C8FF] select-none transition-transform active:scale-95 ${
        !size ? 'w-[56px] h-[56px] min-[390px]:w-[60px] min-[390px]:h-[60px]' : ''
      } ${className}`}
    >
      {/* Glyph icon */}
      <div className="flex items-center justify-center pointer-events-none drop-shadow-sm">
        {iconGlyph}
      </div>

      {/* Notification badge: 10px red dot with 2px border matching background */}
      {hasNotification && (
        <span
          className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#E8212B]"
          style={{
            borderWidth: '2px',
            borderColor: isDark ? '#1A1517' : '#F6F0F3',
          }}
          aria-hidden="true"
        />
      )}
    </button>
  );
};
