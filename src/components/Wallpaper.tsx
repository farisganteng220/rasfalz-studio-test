import React, { useState, useEffect, useRef } from 'react';
import { useSettingsStore } from '../store/useSettingsStore';
import { siteConfig } from '../config/siteConfig';

const DEFAULT_WALLPAPERS = [
  { id: 'void', name: 'Void Black', url: '/wallpapers/void.jpg', thumbnail: '/wallpapers/thumb-void.jpg' },
  { id: 'charcoal', name: 'Studio Charcoal', url: '/wallpapers/charcoal.jpg', thumbnail: '/wallpapers/thumb-charcoal.jpg' },
  { id: 'aurora', name: 'Aurora Mesh', url: '/wallpapers/aurora.jpg', thumbnail: '/wallpapers/thumb-aurora.jpg' },
  { id: 'grain', name: 'Minimal Grain', url: '/wallpapers/grain.jpg', thumbnail: '/wallpapers/thumb-grain.jpg' },
  { id: 'obsidian', name: 'Dark Obsidian', url: '/wallpapers/obsidian.jpg', thumbnail: '/wallpapers/thumb-obsidian.jpg' },
];

interface WallpaperLayerProps {
  id: string;
}

const SingleWallpaperLayer: React.FC<WallpaperLayerProps> = ({ id }) => {
  const wallpapers = siteConfig?.wallpapers?.length ? siteConfig.wallpapers : DEFAULT_WALLPAPERS;
  const item = wallpapers.find((w) => w?.id === id) || wallpapers[0];
  const imageUrl = item?.url || `/wallpapers/${id}.jpg`;

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#0A0A0C]">
      <img
        src={imageUrl}
        alt={item?.name || 'Studio Wallpaper'}
        className="w-full h-full object-cover object-center select-none pointer-events-none"
        loading="eager"
      />
    </div>
  );
};

/**
 * Cinematic Cross-Fade Dual Background Layer (500ms ease-in-out)
 * Prevents screen flashing, image blinking, or black/white flashes.
 */
export const Wallpaper: React.FC = () => {
  const { wallpaper } = useSettingsStore();
  const currentId = wallpaper || 'void';

  const [baseId, setBaseId] = useState<string>(currentId);
  const [incomingId, setIncomingId] = useState<string | null>(null);
  const [incomingVisible, setIncomingVisible] = useState<boolean>(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (currentId === baseId) return;

    let active = true;

    // Preload incoming image before fading in
    const wallpapers = siteConfig?.wallpapers?.length ? siteConfig.wallpapers : DEFAULT_WALLPAPERS;
    const item = wallpapers.find((w) => w?.id === currentId);
    const targetUrl = item?.url || `/wallpapers/${currentId}.jpg`;

    const img = new Image();
    img.src = targetUrl;

    const startTransition = () => {
      if (!active) return;
      setIncomingId(currentId);
      setIncomingVisible(false);

      // Trigger cross-fade on next frame
      requestAnimationFrame(() => {
        if (active) setIncomingVisible(true);
      });

      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      // 500ms cinematic transition completion
      timeoutRef.current = setTimeout(() => {
        if (!active) return;
        setBaseId(currentId);
        setIncomingId(null);
        setIncomingVisible(false);
      }, 500);
    };

    if (img.complete) {
      startTransition();
    } else {
      img.onload = startTransition;
      img.onerror = startTransition;
    }

    return () => {
      active = false;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [currentId, baseId]);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#0A0A0C]"
      aria-hidden="true"
    >
      {/* Container 1: Base Persistent Layer */}
      <div className="absolute inset-0 z-0">
        <SingleWallpaperLayer id={baseId} />
      </div>

      {/* Container 2: Incoming Cross-Fade Layer (500ms ease-in-out) */}
      {incomingId && (
        <div
          className={`absolute inset-0 z-10 transition-opacity duration-500 ease-in-out will-change-[opacity] ${
            incomingVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <SingleWallpaperLayer id={incomingId} />
        </div>
      )}
    </div>
  );
};

export default Wallpaper;
