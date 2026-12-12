import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { useDeviceStore } from '../../../store/useDeviceStore';
import { useMobileDrawerStore } from '../../../store/useMobileDrawerStore';

import { WallpaperPattern } from './WallpaperPattern';
import { StatusBar } from './StatusBar';
import { DigitalClockWidget } from './DigitalClockWidget';
import { DonationShortcut, ProfileShortcut } from './ContactShortcut';
import { PhotoWidget } from './PhotoWidget';
import { MusicPlayerWidget } from './MusicPlayerWidget';
import { ShortcutGrid2x2 } from './ShortcutGrid2x2';
import { AppDrawerDock } from './AppDrawerDock';

/**
 * HomeMobile
 * Halaman Beranda smartphone (lebar <= 767px / md:hidden) Nothing OS Dark Mode:
 * - SATU kontainer vertikal presisi dengan token jarak konsisten (--gap)
 * - Widget Cuaca & Slider Volume dihapus dari smartphone
 * - Kolom Kiri: Shortcut Donasi & Kontak (2 cm) + Widget Foto (4 cm)
 * - Kolom Kanan: Widget Pemutar Musik (4 cm) + Shortcut Shop & Aksesibilitas (2 cm)
 * - Presisi simetri tinggi kiri-kanan seimbang dan zero scroll pada layar smartphone
 */
export const HomeMobile = () => {
  const navigate = useNavigate();
  const { setDrawerOpen, playHapticClick } = useDeviceStore();
  const { setIsOpen: setMobileDrawerOpen } = useMobileDrawerStore();

  const touchStartY = useRef(null);

  // Global swipe gesture (Swipe up dari dock / area home untuk membuka App Drawer)
  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (touchStartY.current !== null) {
      const deltaY = touchStartY.current - e.changedTouches[0].clientY;
      if (deltaY > 30) {
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try { navigator.vibrate(8); } catch (_) {}
        }
        playHapticClick?.();
        setDrawerOpen(true);
        setMobileDrawerOpen(true);
      }
    }
    touchStartY.current = null;
  };

  // Langsung navigasi instan tanpa animasi delay / ripple
  const handleOpenApp = (appId, route) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    playHapticClick?.();

    const targetRoute = route || `/${appId}`;
    navigate(targetRoute);
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="md:hidden relative w-full h-full overflow-hidden select-none flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-300"
    >
      {/* 1. Latar Pola Wallpaper Geometris (Fixed di belakang paling bawah, z-0) */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <WallpaperPattern opacity={0.22} />
      </div>

      {/* 2. Status Bar Ringkas di Bagian Paling Atas */}
      <div className="relative z-20 w-full shrink-0">
        <StatusBar />
      </div>

      {/* 3. Kontainer Vertikal Tunggal Widget Home (Tanpa animasi pop-in saat buka/tutup app) */}
      <div className="relative z-10 w-full flex-1 min-h-0 overflow-y-auto overflow-x-hidden no-scrollbar select-none">
        <main
          style={{
            '--gap': 'calc(clamp(10px, 1.8dvh, 20px) + 2px)',
          }}
          className="w-full min-h-full max-w-[420px] mx-auto px-7 min-[390px]:px-8 pt-[clamp(12px,2.4dvh,32px)] pb-[clamp(8px,1.6dvh,16px)] flex flex-col gap-[var(--gap)]"
        >
          {/* C.1. Jam Digital: tinggi mengikuti layar, tanggal di bawah jam */}
          <div className="w-full h-[calc(clamp(112px,17dvh,152px)+2px)] shrink-0">
            <DigitalClockWidget />
          </div>

          {/* C.2. Blok Tengah: 2 Kolom (Kiri dan Kanan), tinggi kiri dan kanan sama persis */}
          <div className="w-full grid grid-cols-2 gap-[var(--gap)] items-start shrink-0">
            {/* Kolom Kiri: Donation & Contact di atas (tile 2 cm) + Photo di bawah */}
            <div className="flex flex-col gap-[var(--gap)] w-full">
              {/* Baris tile Donation dan Contact */}
              <div className="w-full h-[calc(clamp(56px,8.5dvh,74px)+2px)] grid grid-cols-2 gap-[var(--gap)] shrink-0">
                <DonationShortcut onOpenApp={handleOpenApp} />
                <ProfileShortcut onOpenApp={handleOpenApp} />
              </div>

              {/* Widget Photo persegi selebar kolom kiri */}
              <div className="w-[calc(100%+2px)] -ml-[2px] aspect-square">
                <PhotoWidget />
              </div>
            </div>

            {/* Kolom Kanan: Pemutar Musik di atas + Shortcut Shop & Aksesibilitas di bawah */}
            <div className="flex flex-col gap-[var(--gap)] w-full">
              {/* Widget Pemutar Musik */}
              <div className="w-[calc(100%+2px)] -mr-[2px] aspect-square">
                <MusicPlayerWidget onOpenApp={handleOpenApp} />
              </div>

              {/* Baris tile Shop dan Aksesibilitas */}
              <div className="w-full h-[calc(clamp(56px,8.5dvh,74px)+2px)] shrink-0">
                <ShortcutGrid2x2 onOpenApp={handleOpenApp} />
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* C.4. Handle Chevron + Dock 4 Ikon Bulat, ikut alur layout agar tidak menutupi widget */}
      <div className="relative z-30 w-full shrink-0 bg-gradient-to-t from-[#F4F4F6]/95 via-[#F4F4F6]/85 dark:from-black dark:via-black/85 to-transparent transition-colors duration-300">
        <AppDrawerDock onOpenApp={handleOpenApp} />
      </div>
    </div>
  );
};

export default HomeMobile;
