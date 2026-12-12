import React, { useRef, useMemo } from 'react';
import { ChevronUp, Share2, Users, FolderGit2, Camera } from 'lucide-react';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { useMobileDrawerStore } from '../../../store/useMobileDrawerStore';
import { useTranslation } from '../../../i18n';

/**
 * AppDrawerDock
 * Dock bawah bergaya HyperOS / Nothing OS:
 * 1. Chevron naik dengan micro-bounce halus (tap/swipe up buka app drawer)
 * 2. 4 ikon bulat berlatar abu terang #E6E6E6 dengan ikon hitam solid (Sosial Media, Komunitas, Portofolio, Kamera)
 * 3. Indikator gesture putih (120px x 4px) di bagian dasar
 * 4. Latar transparan dengan blur halus tanpa batas kotak
 */
export const AppDrawerDock = ({ onOpenApp }) => {
  const { t } = useTranslation();
  const { setDrawerOpen, playHapticClick } = useDeviceStore();
  const { setIsOpen: setMobileDrawerOpen } = useMobileDrawerStore();

  const dockApps = useMemo(() => [
    { id: 'social', name: t('dock.app_social'), icon: Share2, route: '/social' },
    { id: 'community', name: t('dock.app_community'), icon: Users, route: '/community' },
    { id: 'portfolio', name: t('dock.app_portfolio'), icon: FolderGit2, route: '/portfolio' },
    { id: 'camera', name: t('dock.app_camera'), icon: Camera, route: '/camera' },
  ], [t]);

  // Gesture swipe up pada area dock
  const touchStartY = useRef(null);

  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (touchStartY.current !== null) {
      const deltaY = touchStartY.current - e.changedTouches[0].clientY;
      if (deltaY > 20) {
        handleOpenDrawer();
      }
    }
    touchStartY.current = null;
  };

  const handleOpenDrawer = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    playHapticClick?.();
    setDrawerOpen(true);
    setMobileDrawerOpen(true);
  };

  const handleAppClick = (app) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    if (onOpenApp) {
      onOpenApp(app.id, app.route);
    }
  };

  return (
    <footer
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-label={t('dock.nav_label')}
      className="w-full max-w-[420px] mx-auto px-7 min-[390px]:px-8 pt-1 pb-[max(env(safe-area-inset-bottom,0px),8px)] flex flex-col items-center select-none z-20 shrink-0 backdrop-blur-[2px]"
    >
      {/* 1. Ikon Chevron Panah Naik (^) - Hitbox Lebar & Nyaman Diklik */}
      <button
        type="button"
        onClick={handleOpenDrawer}
        aria-label={t('dock.open_drawer_hint')}
        className="w-full h-7 flex items-center justify-center text-[#121312]/70 dark:text-[#EEF1EE]/80 hover:text-black dark:hover:text-white transition-all active:-translate-y-0.5 outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] cursor-pointer py-1 -mt-1"
      >
        <ChevronUp size={24} strokeWidth={2.4} />
      </button>

      {/* 2. Baris Dock: 4 Ikon Rectangle Rounded dengan Nama di Bawahnya */}
      <nav
        role="navigation"
        aria-label={t('dock.nav_label')}
        className="w-full flex items-start justify-between pt-1 pb-0.5"
      >
        {dockApps.map((app) => {
          const IconComp = app.icon;
          return (
            <button
              key={app.id}
              type="button"
              onClick={() => handleAppClick(app)}
              aria-label={app.name}
              title={app.name}
              className="flex flex-col items-center gap-1.5 group outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] rounded-xl cursor-pointer"
            >
              {/* Tile Rectangle Rounded 2 cm */}
              <div className="w-[60px] h-[60px] min-[390px]:w-[66px] min-[390px]:h-[66px] rounded-[15px] min-[390px]:rounded-[15px] bg-white dark:bg-[#1A1C1B] border border-black/[0.08] dark:border-white/[0.08] backdrop-blur-xl text-[#121312] dark:text-[#EEF1EE] shadow-sm dark:shadow-[0_2px_10px_rgba(0,0,0,0.4)] flex items-center justify-center transition-transform duration-150 group-active:scale-[0.92] group-hover:border-black/20 dark:group-hover:border-white/20 p-0">
                <IconComp size={22} strokeWidth={1.8} className="text-[#121312] dark:text-[#EEF1EE] m-auto" />
              </div>
              {/* Nama Aplikasi */}
              <span className="text-[11px] min-[390px]:text-[11.5px] font-medium text-[#121312] dark:text-[#EEF1EE]/90 tracking-tight font-sans text-center truncate max-w-[68px] leading-tight">
                {app.name}
              </span>
            </button>
          );
        })}
      </nav>

      {/* 3. Garis Indikator Gesture / Home (Ketuk atau Geser ke Atas untuk Buka Laci Aplikasi) */}
      <button
        type="button"
        onClick={handleOpenDrawer}
        aria-label={t('dock.open_drawer_bar')}
        className="pt-2.5 pb-1 flex justify-center w-full cursor-pointer active:opacity-60 transition-opacity outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D]"
      >
        <div className="w-[120px] h-[4px] rounded-full bg-black/40 dark:bg-white/70 shadow-sm pointer-events-none" />
      </button>
    </footer>
  );
};

export default AppDrawerDock;
