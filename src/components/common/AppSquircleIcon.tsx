import React from 'react';
import {
  Music,
  FolderGit2,
  Newspaper,
  ShoppingBag,
  Camera,
  MessageSquareQuote,
  Share2,
  Terminal,
  User,
  Sparkles,
  Heart,
  Settings,
  AppWindow,
} from 'lucide-react';

export interface AppSquircleIconProps {
  iconName: string;
  name?: string;
  gradient?: string;
  size?: 'sm' | 'md' | 'lg' | 'responsive'; // sm: 52px, md: 56px, lg: 64px, responsive: w-14 h-14 md:w-16 md:h-16
  showLabel?: boolean;
  className?: string;
  labelClassName?: string;
}

const DEFAULT_GRADIENTS: Record<string, string> = {
  music: 'from-rose-500 to-red-600',
  portfolio: 'from-sky-500 to-blue-600',
  news: 'from-amber-500 to-orange-600',
  shop: 'from-emerald-500 to-teal-700',
  camera: 'from-neutral-700 to-neutral-900',
  community: 'from-teal-500 to-emerald-600',
  social: 'from-purple-500 to-indigo-600',
  connect: 'from-purple-500 to-indigo-600',
  terminal: 'from-neutral-900 to-black',
  about: 'from-zinc-700 to-zinc-900',
  profile: 'from-zinc-700 to-zinc-900',
  brand: 'from-yellow-500 to-amber-700',
  identity: 'from-yellow-500 to-amber-700',
  donate: 'from-pink-500 to-rose-600',
  support: 'from-pink-500 to-rose-600',
  settings: 'from-slate-600 to-slate-800',
};

export const renderMacGlyph = (iconName: string, size = 26) => {
  const strokeWidth = 1.85;
  const key = iconName?.toLowerCase() || '';

  switch (key) {
    case 'music':
    case 'disc3':
      return <Music size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
    case 'foldergit2':
    case 'briefcase':
    case 'layers':
      return <FolderGit2 size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
    case 'newspaper':
    case 'bookopen':
      return <Newspaper size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
    case 'shoppingbag':
      return <ShoppingBag size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
    case 'camera':
    case 'aperture':
      return <Camera size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
    case 'messagesquarequote':
    case 'users':
    case 'community':
      return <MessageSquareQuote size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
    case 'share2':
    case 'compass':
    case 'globe':
      return <Share2 size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
    case 'terminal':
      return <Terminal size={size} strokeWidth={strokeWidth} className="text-cyan-400 drop-shadow-md relative z-10" />;
    case 'user':
    case 'fingerprint':
      return <User size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
    case 'sparkles':
    case 'palette':
      return <Sparkles size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
    case 'heart':
      return <Heart size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
    case 'settings':
    case 'sliders':
      return <Settings size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
    default:
      return <AppWindow size={size} strokeWidth={strokeWidth} className="text-white drop-shadow-md relative z-10" />;
  }
};

/**
 * Modern macOS Squircle Icon Component
 * 3-Layer Architecture:
 * 1. Squircle container (rounded-[22%]) with rich background gradient
 * 2. Inner specular glare (inset 0 1px 0.5px rgba(255,255,255,0.25)) and ambient shadow
 * 3. Centered drop-shadowed vector glyph
 */
export const AppSquircleIcon: React.FC<AppSquircleIconProps> = ({
  iconName,
  name,
  gradient,
  size = 'responsive',
  showLabel = false,
  className = '',
  labelClassName = '',
}) => {
  const gradientClass =
    gradient || DEFAULT_GRADIENTS[iconName?.toLowerCase()] || 'from-neutral-800 to-neutral-900';

  let containerDimension = 'w-14 h-14 md:w-16 md:h-16';
  let glyphSize = 26;

  if (size === 'sm') {
    containerDimension = 'w-[52px] h-[52px]';
    glyphSize = 23;
  } else if (size === 'md') {
    containerDimension = 'w-14 h-14';
    glyphSize = 24;
  } else if (size === 'lg') {
    containerDimension = 'w-16 h-16';
    glyphSize = 28;
  }

  return (
    <div className={`relative group flex flex-col items-center ${className}`}>
      {/* 3-Layer macOS Squircle Container */}
      <div
        className={`
          ${containerDimension}
          rounded-[22%]
          bg-gradient-to-b ${gradientClass}
          p-0.5 shadow-lg shadow-black/40
          flex items-center justify-center
          relative overflow-hidden
          border border-white/15
          transition-all duration-200 ease-out
          group-hover:scale-105 group-hover:shadow-xl group-hover:border-white/30
          group-active:scale-95
        `}
        style={{
          boxShadow: '0 8px 20px rgba(0,0,0,0.4), inset 0 1px 0.5px rgba(255, 255, 255, 0.25)',
        }}
      >
        {/* Layer 2: Inner Top Specular Glare (macOS Glass Reflection) */}
        <div
          className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none rounded-t-[22%]"
          style={{
            boxShadow: 'inset 0 1px 0.5px rgba(255, 255, 255, 0.25)',
          }}
        />

        {/* Layer 3: Center Glyph */}
        {renderMacGlyph(iconName, glyphSize)}
      </div>

      {/* Optional Label */}
      {showLabel && name && (
        <span
          className={`mt-2 text-xs font-semibold text-[#EDEDED] group-hover:text-white tracking-tight truncate max-w-[76px] text-center font-sans ${labelClassName}`}
        >
          {name}
        </span>
      )}
    </div>
  );
};

export default AppSquircleIcon;
