import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, X, Check, Moon, Sun, RotateCcw } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useSettingsStore } from '../store/useSettingsStore';
import { useWindowStore } from '../store/useWindowStore';
import { useTranslation } from '../i18n';

const DEFAULT_WALLPAPERS = [
  { id: 'void', name: 'Void Black', url: '/wallpapers/void.jpg', thumbnail: '/wallpapers/thumb-void.jpg' },
  { id: 'charcoal', name: 'Studio Charcoal', url: '/wallpapers/charcoal.jpg', thumbnail: '/wallpapers/thumb-charcoal.jpg' },
  { id: 'aurora', name: 'Aurora Mesh', url: '/wallpapers/aurora.jpg', thumbnail: '/wallpapers/thumb-aurora.jpg' },
  { id: 'grain', name: 'Minimal Grain', url: '/wallpapers/grain.jpg', thumbnail: '/wallpapers/thumb-grain.jpg' },
  { id: 'obsidian', name: 'Dark Obsidian', url: '/wallpapers/obsidian.jpg', thumbnail: '/wallpapers/thumb-obsidian.jpg' },
];

/** Wallpaper bawaan tampilan desktop/tablet. */
export const DEFAULT_WALLPAPER_ID = 'void';

type ToneTag = 'dark' | 'light' | null;

const getToneTag = (id: string): ToneTag => {
  if (id.includes('dark') || id.includes('cosmos') || id.includes('forest')) return 'dark';
  if (id.includes('light') || id.includes('fog') || id.includes('sand') || id.includes('dune')) return 'light';
  return null;
};

const WallpaperCard: React.FC<{
  item: { id: string; name: string; url: string; thumbnail: string; description?: string };
  isActive: boolean;
  onSelect: () => void;
}> = ({ item, isActive, onSelect }) => {
  const tone = getToneTag(item.id);
  return (
    <button
      onClick={onSelect}
      className={`group relative flex flex-col items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-white/60 rounded-[10px] transition-all duration-150 cursor-pointer w-full ${
        isActive ? 'scale-[1.03]' : 'opacity-70 hover:opacity-100 hover:scale-[1.02]'
      }`}
      title={item.description || item.name}
      aria-pressed={isActive}
    >
      <div
        className={`w-full aspect-[16/10] rounded-[10px] overflow-hidden relative transition-all duration-150 bg-neutral-100 dark:bg-neutral-900 ${
          isActive
            ? 'ring-2 ring-neutral-900 dark:ring-white shadow-[0_0_12px_rgba(0,0,0,0.15)] dark:shadow-[0_0_12px_rgba(255,255,255,0.3)]'
            : 'border border-black/10 group-hover:border-black/30 dark:border-white/10 dark:group-hover:border-white/30'
        }`}
      >
        <img
          src={item.thumbnail || item.url}
          alt={item.name}
          className="w-full h-full object-cover object-center"
          loading="eager"
          decoding="async"
        />
        {isActive && (
          <div className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 flex items-center justify-center shadow-sm">
            <Check size={8} strokeWidth={3} />
          </div>
        )}
        {tone && (
          <div
            className={`absolute bottom-0.5 left-0.5 flex items-center gap-[2px] px-1 py-[1px] rounded text-[7px] font-mono font-bold tracking-wide leading-none ${
              tone === 'dark' ? 'bg-black/70 text-white/90' : 'bg-white/80 text-neutral-700'
            }`}
          >
            {tone === 'dark' ? <Moon size={6} /> : <Sun size={6} />}
            {tone.toUpperCase()}
          </div>
        )}
      </div>
      <span
        className={`text-[9px] tracking-tight truncate w-full text-center font-sans ${
          isActive
            ? 'text-neutral-900 dark:text-white font-semibold'
            : 'text-neutral-500 group-hover:text-neutral-800 dark:text-neutral-400 dark:group-hover:text-neutral-200'
        }`}
      >
        {item.name}
      </span>
    </button>
  );
};

const SectionLabel: React.FC<{ label: string }> = ({ label }) => (
  <div className="col-span-full flex items-center gap-1.5 pt-1 pb-0.5">
    <span className="text-[9px] font-mono font-bold tracking-widest text-neutral-400 dark:text-neutral-500 uppercase whitespace-nowrap">
      {label}
    </span>
    <div className="flex-1 h-px bg-black/[0.08] dark:bg-white/[0.06]" />
  </div>
);

/**
 * Precision Glassmorphic Trigger Button (26-28px height, perfectly aligned to 32px status bar)
 */
export const WallpaperTrigger: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { t } = useTranslation();
  const { isWallpaperPickerOpen, toggleWallpaperPicker } = useWindowStore();
  const { wallpaper } = useSettingsStore();
  const wallpapers = siteConfig?.wallpapers?.length ? siteConfig.wallpapers : DEFAULT_WALLPAPERS;
  const current = wallpapers.find((w) => w.id === wallpaper) || wallpapers[0];

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        toggleWallpaperPicker();
      }}
      aria-label={t('status_bar.wallpaper_button')}
      aria-expanded={isWallpaperPickerOpen}
      className={`h-7 px-2.5 rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] active:scale-[0.98] backdrop-blur-md border border-black/10 hover:border-black/20 dark:border-white/[0.08] dark:hover:border-white/20 text-neutral-800 hover:text-black dark:text-white/80 dark:hover:text-white text-xs font-sans tracking-wide transition-all duration-200 flex items-center gap-1.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-black/20 dark:focus-visible:ring-white/40 cursor-pointer select-none ${
        isWallpaperPickerOpen ? 'border-black/30 dark:border-white/30 bg-black/10 dark:bg-white/[0.14] text-neutral-950 dark:text-white shadow-sm' : ''
      } ${className}`.trim()}
      title={`Wallpaper: ${current?.name}`}
    >
      <ImageIcon size={12} className="text-neutral-600 dark:text-neutral-300" />
      <span className="font-medium text-[11px] tracking-tight">Wallpaper</span>
      {isWallpaperPickerOpen && (
        <span className="w-1.5 h-1.5 rounded-full bg-black dark:bg-white ml-0.5" />
      )}
    </button>
  );
};

/**
 * Wallpaper Switcher Popover
 * 3-column grouped grid: Studio Originals, Pexels Dark, Pexels Light.
 */
export const WallpaperSwitcher: React.FC = () => {
  const { t } = useTranslation();
  const { isWallpaperPickerOpen, toggleWallpaperPicker } = useWindowStore();
  const { wallpaper, setWallpaper } = useSettingsStore();
  const wallpapers = siteConfig?.wallpapers?.length ? siteConfig.wallpapers : DEFAULT_WALLPAPERS;
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const studioWallpapers = wallpapers.filter((w) => !w.id.startsWith('pexels'));
  const pexelsDark = wallpapers.filter((w) => w.id.startsWith('pexels') && getToneTag(w.id) === 'dark');
  const pexelsLight = wallpapers.filter((w) => w.id.startsWith('pexels') && getToneTag(w.id) === 'light');

  useEffect(() => {
    wallpapers.forEach((wp) => {
      if (wp.url) { const img = new Image(); img.src = wp.url; }
      if (wp.thumbnail) { const thumb = new Image(); thumb.src = wp.thumbnail; }
    });
  }, [wallpapers]);

  useEffect(() => {
    if (!isWallpaperPickerOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { toggleWallpaperPicker(false); return; }

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const idx = wallpapers.findIndex((w) => w.id === wallpaper);
        setWallpaper(wallpapers[(idx + 1) % wallpapers.length].id);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = wallpapers.findIndex((w) => w.id === wallpaper);
        setWallpaper(wallpapers[(idx - 1 + wallpapers.length) % wallpapers.length].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isWallpaperPickerOpen, wallpaper, wallpapers, setWallpaper, toggleWallpaperPicker]);

  useEffect(() => {
    if (!isWallpaperPickerOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        toggleWallpaperPicker(false);
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    return () => window.removeEventListener('mousedown', handlePointerDown);
  }, [isWallpaperPickerOpen, toggleWallpaperPicker]);

  const activeItem = wallpapers.find((w) => w.id === wallpaper) || wallpapers[0];

  const renderGrid = (items: typeof wallpapers) =>
    items.map((item) => (
      <WallpaperCard
        key={item.id}
        item={item}
        isActive={item.id === wallpaper}
        onSelect={() => setWallpaper(item.id)}
      />
    ));

  return (
    <AnimatePresence>
      {isWallpaperPickerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 md:hidden bg-black/40 backdrop-blur-[2px]"
            onClick={() => toggleWallpaperPicker(false)}
          />

          {/* Desktop: floating popover */}
          <motion.div
            ref={popoverRef}
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="fixed z-50 select-none hidden md:flex flex-col top-10 right-4 w-[400px] p-3 rounded-[15px] bg-white/95 dark:bg-black/85 backdrop-blur-2xl border border-black/10 dark:border-white/10 shadow-[0_16px_40px_rgba(0,0,0,0.15)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.65)] text-neutral-900 dark:text-white"
            role="dialog"
            aria-label={t('wallpaper_switcher.title')}
          >
            <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-black/10 dark:border-white/[0.08]">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-semibold text-neutral-900 dark:text-white tracking-tight">{t('wallpaper_switcher.title')}</span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400 font-normal">· {activeItem?.name}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setWallpaper(DEFAULT_WALLPAPER_ID)}
                  className={`h-5 px-1.5 rounded-full flex items-center gap-1 text-[9.5px] font-medium tracking-tight transition-colors ${
                    wallpaper === DEFAULT_WALLPAPER_ID
                      ? 'bg-black/10 text-neutral-900 dark:bg-white/20 dark:text-white'
                      : 'text-neutral-500 hover:text-neutral-900 hover:bg-black/5 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/10'
                  }`}
                  title={t('wallpaper_switcher.set_default')}
                  aria-label={t('wallpaper_switcher.set_default')}
                  aria-pressed={wallpaper === DEFAULT_WALLPAPER_ID}
                >
                  <RotateCcw size={10} />
                  {t('wallpaper_switcher.default')}
                </button>
                <button
                  onClick={() => toggleWallpaperPicker(false)}
                  className="w-5 h-5 rounded-full flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-black/5 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors"
                  title={t('common.close')}
                  aria-label={t('common.close')}
                >
                  <X size={12} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 w-full">
              <SectionLabel label={t('wallpaper_switcher.studio_originals')} />
              {renderGrid(studioWallpapers)}
              <SectionLabel label={t('wallpaper_switcher.pexels_dark')} />
              {renderGrid(pexelsDark)}
              <SectionLabel label={t('wallpaper_switcher.pexels_light')} />
              {renderGrid(pexelsLight)}
            </div>

            <div className="mt-2.5 pt-2 border-t border-black/10 dark:border-white/[0.06] flex items-center justify-between text-[9px] font-sans text-neutral-500 dark:text-neutral-400">
              <span className="flex items-center gap-1">
                {t('wallpaper_switcher.keyboard_hint')}
              </span>
              <kbd className="px-1 py-0.5 rounded bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 font-mono text-neutral-700 dark:text-neutral-300">Esc</kbd>
            </div>
          </motion.div>

          {/* Smartphone: slide-up card */}
          <motion.div
            ref={popoverRef}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: 'spring', damping: 26, stiffness: 340 }}
            className="fixed z-50 select-none md:hidden bottom-20 inset-x-3 max-w-[420px] mx-auto p-3.5 rounded-[15px] bg-white/95 dark:bg-black/85 backdrop-blur-2xl border border-black/10 dark:border-white/10 shadow-[0_16px_40px_rgba(0,0,0,0.2)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.7)] text-neutral-900 dark:text-white"
            role="dialog"
            aria-label={t('wallpaper_switcher.title')}
          >
            <div className="w-8 h-1 rounded-full bg-black/20 dark:bg-white/20 mx-auto mb-2" />

            <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-black/10 dark:border-white/[0.08]">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-semibold text-neutral-900 dark:text-white tracking-tight">{t('wallpaper_switcher.title')}</span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400 font-normal">· {activeItem?.name}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setWallpaper(DEFAULT_WALLPAPER_ID)}
                  className={`h-6 px-2 rounded-full flex items-center gap-1 text-[10px] font-medium tracking-tight transition-colors ${
                    wallpaper === DEFAULT_WALLPAPER_ID
                      ? 'bg-black/10 text-neutral-900 dark:bg-white/20 dark:text-white'
                      : 'text-neutral-500 hover:text-neutral-900 hover:bg-black/5 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/10'
                  }`}
                  title={t('wallpaper_switcher.set_default')}
                  aria-label={t('wallpaper_switcher.set_default')}
                  aria-pressed={wallpaper === DEFAULT_WALLPAPER_ID}
                >
                  <RotateCcw size={11} />
                  {t('wallpaper_switcher.default')}
                </button>
                <button
                  onClick={() => toggleWallpaperPicker(false)}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-black/5 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors"
                  aria-label={t('common.close')}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 w-full">
              <SectionLabel label={t('wallpaper_switcher.studio_originals')} />
              {renderGrid(studioWallpapers)}
              <SectionLabel label={t('wallpaper_switcher.pexels_dark')} />
              {renderGrid(pexelsDark)}
              <SectionLabel label={t('wallpaper_switcher.pexels_light')} />
              {renderGrid(pexelsLight)}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default WallpaperSwitcher;
