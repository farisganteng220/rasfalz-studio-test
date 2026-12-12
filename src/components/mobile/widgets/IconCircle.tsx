import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  ShoppingBag,
  Heart,
  Users,
  Eye,
  Sun,
  Moon,
  Share2,
  FolderGit2,
  User,
  Newspaper,
  Compass,
} from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useSettingsStore, applySettingsToDOM } from '../../../store/useSettingsStore';

export type IconType =
  | 'camera'
  | 'shop'
  | 'donation'
  | 'community'
  | 'accessibility'
  | 'theme'
  | 'social'
  | 'portfolio'
  | 'profile'
  | 'news'
  | 'temp'
  | 'hilo'
  | 'custom';

export interface IconCircleProps {
  id?: string;
  name: string;
  route?: string;
  iconType: IconType;
  customIcon?: React.ReactNode;
  hasNotification?: boolean;
  className?: string;
  onClick?: () => void;
}

export const IconCircle: React.FC<IconCircleProps> = ({
  name,
  route,
  iconType,
  customIcon,
  hasNotification = false,
  className = '',
  onClick,
}) => {
  const navigate = useNavigate();
  const { playHapticClick, weatherTemp, setWeatherSheetOpen } = useDeviceStore();
  const settings = useSettingsStore();
  const { theme, setTheme } = settings;
  const isDark = theme === 'dark';

  const handleClick = () => {
    playHapticClick?.();
    if (onClick) {
      onClick();
      return;
    }

    if (iconType === 'theme') {
      const nextTheme = isDark ? 'light' : 'dark';
      setTheme(nextTheme);
      applySettingsToDOM({ ...settings, theme: nextTheme });
      return;
    }

    if (iconType === 'temp' || iconType === 'hilo') {
      setWeatherSheetOpen(true);
      return;
    }

    if (route) {
      navigate(route);
    }
  };

  const renderIconContent = () => {
    if (customIcon) return customIcon;

    const strokeColor = isDark ? '#F2F2F2' : '#111111';
    const iconSize = 22;

    switch (iconType) {
      case 'theme':
        return isDark ? (
          <Moon size={iconSize} strokeWidth={1.8} className="text-[#F2F2F2]" />
        ) : (
          <Sun size={iconSize} strokeWidth={1.8} className="text-[#111111]" />
        );
      case 'accessibility':
        return <Eye size={iconSize} strokeWidth={1.8} color={strokeColor} />;
      case 'camera':
        return <Camera size={iconSize} strokeWidth={1.8} color={strokeColor} />;
      case 'shop':
        return <ShoppingBag size={iconSize} strokeWidth={1.8} color={strokeColor} />;
      case 'donation':
        return <Heart size={iconSize} strokeWidth={1.8} color={strokeColor} />;
      case 'community':
        return <Users size={iconSize} strokeWidth={1.8} color={strokeColor} />;
      case 'social':
        return <Share2 size={iconSize} strokeWidth={1.8} color={strokeColor} />;
      case 'portfolio':
        return <FolderGit2 size={iconSize} strokeWidth={1.8} color={strokeColor} />;
      case 'profile':
        return <User size={iconSize} strokeWidth={1.8} color={strokeColor} />;
      case 'news':
        return <Newspaper size={iconSize} strokeWidth={1.8} color={strokeColor} />;
      case 'temp':
        return (
          <div className="flex flex-col items-center justify-center leading-none">
            <span
              className="font-bold text-[clamp(19px,4.5vw,24px)] leading-none select-none"
              style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}
            >
              {weatherTemp || 36}°
            </span>
            <span className="text-[8px] font-sans font-medium tracking-widest uppercase mt-0.5 opacity-60">
              NOW
            </span>
          </div>
        );
      case 'hilo':
        return (
          <div className="flex flex-col items-center justify-center leading-none py-0.5">
            <div className="flex items-center gap-0.5 text-[#D71920] font-bold text-[11px] leading-tight">
              <span>↑</span>
              <span style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}>37°</span>
            </div>
            <div
              className={`flex items-center gap-0.5 font-bold text-[11px] leading-tight ${
                isDark ? 'text-neutral-400' : 'text-neutral-600'
              }`}
            >
              <span>↓</span>
              <span style={{ fontFamily: '"Doto", "DotGothic16", monospace' }}>17°</span>
            </div>
            <span className="text-[7px] font-sans font-medium tracking-widest uppercase mt-0.5 opacity-60">
              HI/LO
            </span>
          </div>
        );
      default:
        return <Compass size={iconSize} strokeWidth={1.8} color={strokeColor} />;
    }
  };

  return (
    <div className={`col-span-1 row-span-1 w-full h-full aspect-square flex items-center justify-center ${className}`.trim()}>
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
        onClick={handleClick}
        aria-label={name}
        className={`relative w-full h-full min-w-[44px] min-h-[44px] rounded-full flex flex-col items-center justify-center select-none transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] ${
          isDark
            ? 'bg-[#1C1C1C]/96 text-[#F2F2F2] border border-white/5'
            : 'bg-[#F7F0EE]/96 text-[#111111] border border-black/[0.04]'
        }`}
        style={{
          boxShadow: isDark
            ? '0 2px 8px rgba(0, 0, 0, 0.35)'
            : '0 2px 8px rgba(0, 0, 0, 0.08)',
        }}
      >
        {renderIconContent()}

        {/* Optional Red Notification Dot */}
        {hasNotification && (
          <span
            className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-[#D71920] border-2 border-[#F7F0EE] dark:border-[#1C1C1C]"
            aria-hidden="true"
          />
        )}
      </motion.button>
    </div>
  );
};

export default IconCircle;
