import React from 'react';
import { useDeviceStore, MOBILE_DEFAULT_WALLPAPER } from '../../../store/useDeviceStore';
import { siteConfig } from '../../../config/siteConfig';
import { WallpaperPattern } from './WallpaperPattern';

const DEFAULT_WALLPAPERS = [
  { id: 'void', name: 'Void Black', url: '/wallpapers/void.jpg', thumbnail: '/wallpapers/thumb-void.jpg' },
  { id: 'charcoal', name: 'Studio Charcoal', url: '/wallpapers/charcoal.jpg', thumbnail: '/wallpapers/thumb-charcoal.jpg' },
  { id: 'aurora', name: 'Aurora Mesh', url: '/wallpapers/aurora.jpg', thumbnail: '/wallpapers/thumb-aurora.jpg' },
  { id: 'grain', name: 'Minimal Grain', url: '/wallpapers/grain.jpg', thumbnail: '/wallpapers/thumb-grain.jpg' },
  { id: 'obsidian', name: 'Dark Obsidian', url: '/wallpapers/obsidian.jpg', thumbnail: '/wallpapers/thumb-obsidian.jpg' },
];

export const getMobileWallpapers = () =>
  siteConfig?.wallpapers?.length ? siteConfig.wallpapers : DEFAULT_WALLPAPERS;

/**
 * MobileWallpaper
 * Latar beranda smartphone: pola geometris bawaan (default) atau foto wallpaper pilihan.
 */
export const MobileWallpaper = () => {
  const wallpaper = useDeviceStore((state) => state.wallpaper);
  const wallpapers = getMobileWallpapers();
  const item = wallpapers.find((w) => w?.id === wallpaper);

  if (!item || wallpaper === MOBILE_DEFAULT_WALLPAPER) {
    return <WallpaperPattern opacity={0.22} />;
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#000000] transition-colors duration-300">
      <img
        src={item.url}
        alt={item.name}
        className="w-full h-full object-cover object-center select-none pointer-events-none"
        loading="eager"
      />
      <div className="absolute inset-0 bg-black/0 dark:bg-black/35" />
    </div>
  );
};

export default MobileWallpaper;
