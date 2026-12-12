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
      className="md:hidden relative w-full h-dvh min-h-dvh max-h-dvh overflow-hidden select-none bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-300"
    >
      {/* 1. Latar Pola Wallpaper Geometris (Fixed di belakang paling bawah, z-0) */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <WallpaperPattern opacity={0.30} />
      </div>

      {/* 2. Status Bar Ringkas di Bagian Paling Atas */}
      <div className="relative z-20 w-full shrink-0">
        <StatusBar />
      </div>

      {/* 3. Kontainer Vertikal Tunggal Widget Home (Tanpa animasi pop-in saat buka/tutup app) */}
      <div className="relative z-10 w-full h-[calc(100dvh-32px)] overflow-hidden select-none">
        <main
          style={{
            '--gap': 'clamp(16px, 2.2vh, 20px)',
          }}
          className="w-full max-w-[420px] mx-auto px-7 min-[390px]:px-8 pt-7 min-[390px]:pt-8 pb-28 min-[390px]:pb-32 flex flex-col justify-start gap-[var(--gap)]"
        >
          {/* C.1. Jam Digital: komponen 4 cm (~150px), tanggal di bawah jam */}
          <div className="w-full h-[148px] min-[390px]:h-[152px] shrink-0">
            <DigitalClockWidget />
          </div>

          {/* C.2. Blok Tengah: 2 Kolom (Kiri dan Kanan), tinggi kiri dan kanan sama persis */}
          <div className="w-full grid grid-cols-2 gap-[var(--gap)] items-stretch shrink-0">
            {/* Kolom Kiri: Donation & Contact di atas (tile 2 cm) + Photo persegi 4 cm di bawah */}
            <div className="flex flex-col gap-[var(--gap)] w-full h-full">
              {/* Baris tile Donation dan Contact 2 cm (~70-74px) */}
              <div className="w-full h-[68px] min-[390px]:h-[74px] grid grid-cols-2 gap-[var(--gap)] shrink-0">
                <DonationShortcut onOpenApp={handleOpenApp} />
                <ProfileShortcut onOpenApp={handleOpenApp} />
              </div>

              {/* Widget Photo persegi 4 cm selebar kolom kiri */}
              <div className="w-full aspect-square">
                <PhotoWidget />
              </div>
            </div>

            {/* Kolom Kanan: Pemutar Musik 4 cm di atas + Shortcut Shop & Aksesibilitas 2 cm di bawah */}
            <div className="flex flex-col gap-[var(--gap)] w-full h-full">
              {/* Widget Pemutar Musik */}
              <div className="w-full aspect-square">
                <MusicPlayerWidget onOpenApp={handleOpenApp} />
              </div>

              {/* Baris tile Shop dan Aksesibilitas 2 cm (~70-74px) */}
              <div className="w-full h-[68px] min-[390px]:h-[74px] shrink-0">
                <ShortcutGrid2x2 onOpenApp={handleOpenApp} />
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* C.4. Handle Chevron + Dock 4 Ikon Bulat Menempel di Bawah (Safe Area Aman) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 pointer-events-auto bg-gradient-to-t from-[#F4F4F6]/95 via-[#F4F4F6]/85 dark:from-black dark:via-black/85 to-transparent transition-colors duration-300">
        <AppDrawerDock onOpenApp={handleOpenApp} />
      </div>
    </div>
  );
};

export default HomeMobile;
