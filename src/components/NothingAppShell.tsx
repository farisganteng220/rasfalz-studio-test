import React, { useRef, useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Play, Pause, SkipForward } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { MobileAppHeader } from './mobile/MobileAppHeader';
import { HomeIndicator } from './HomeIndicator';
import { CurvedNavbar, iNavItem, CustomFooter, defaultNavItems } from './ui/curved-menu';
import { useDeviceStore } from '../store/useDeviceStore';
import { useAudioStore } from '../store/useAudioStore';
import { useSidebarStore } from '../store/useSidebarStore';
import { APP_CONTEXTUAL_SECTIONS } from '../data/sidebar';
import { useTranslation } from '../i18n';

interface NothingAppShellProps {
  title: string;
  category?: string;
  children: React.ReactNode;
  onOverflowClick?: () => void;
  appId?: string;
}

export const NothingAppShell: React.FC<NothingAppShellProps> = ({
  title,
  category,
  children,
  onOverflowClick,
  appId,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { playHapticClick } = useDeviceStore();
  const { isPlaying, togglePlay, nextTrack, currentTrack, currentTime, duration, progress } = useAudioStore();
  const { setActiveContextual } = useSidebarStore();

  const currentProgress = duration > 0
    ? Math.min(100, Math.max(0, (currentTime / duration) * 100))
    : (progress || 0);

  const coverUrl = currentTrack?.coverUrl || 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=120&q=80';

  const displayTitle = useMemo(() => {
    if (appId) {
      const localizedName = t(`apps.${appId}.name`);
      if (localizedName && localizedName !== `apps.${appId}.name`) {
        return localizedName.toUpperCase();
      }
    }
    return title;
  }, [appId, title, t]);

  const displayCategory = useMemo(() => {
    if (appId) {
      const localizedGroup = t(`apps.${appId}.group`);
      if (localizedGroup && localizedGroup !== `apps.${appId}.group`) {
        return localizedGroup.toUpperCase();
      }
    }
    return category;
  }, [appId, category, t]);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const handleBack = () => {
    playHapticClick();
    if (isMenuOpen) {
      setIsMenuOpen(false);
      return;
    }
    navigate('/');
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    // Edge-swipe-back from left edge
    if (touchStartX.current < 50 && diff > 70) {
      handleBack();
    }
    touchStartX.current = null;
  };

  const handleToggleMenu = () => {
    playHapticClick();
    if (onOverflowClick) {
      onOverflowClick();
      return;
    }
    setIsMenuOpen((prev) => !prev);
  };

  // Curved Navigation Menu items tailored for smartphone view
  const curvedNavItems = useMemo<iNavItem[]>(() => {
    if (appId === 'shop') {
      return [
        {
          heading: 'Home',
          href: '/',
          subheading: 'Beranda studio',
          onClick: () => {
            playHapticClick();
            navigate('/');
          },
        },
        {
          heading: 'Products',
          href: '/shop#products',
          subheading: 'Katalog produk & aset resmi',
          onClick: () => {
            playHapticClick();
            setActiveContextual('shop', 'shop-products');
            navigate('/shop#products', { replace: true });
          },
        },
        {
          heading: 'Stores',
          href: '/shop#online-stores',
          subheading: 'SociaBuzz & Payhip resmi',
          onClick: () => {
            playHapticClick();
            setActiveContextual('shop', 'shop-stores');
            navigate('/shop#online-stores', { replace: true });
          },
        },
        {
          heading: 'Services',
          href: '/shop#commission',
          subheading: 'Layanan sprint komisi studio',
          onClick: () => {
            playHapticClick();
            setActiveContextual('shop', 'shop-commission');
            navigate('/shop#commission', { replace: true });
          },
        },
        {
          heading: 'Contact',
          href: '/shop#contact',
          subheading: 'Saluran kontak & dispatch',
          onClick: () => {
            playHapticClick();
            setActiveContextual('shop', 'shop-contact');
            navigate('/shop#contact', { replace: true });
          },
        },
      ];
    }

    const currentSection = appId ? APP_CONTEXTUAL_SECTIONS[appId] : null;
    if (currentSection && currentSection.items && currentSection.items.length > 0) {
      const items: iNavItem[] = [
        {
          heading: 'Home',
          href: '/',
          subheading: 'Beranda studio',
          onClick: () => {
            playHapticClick();
            navigate('/');
          },
        },
      ];

      currentSection.items.forEach((item) => {
        items.push({
          heading: item.label,
          href: item.hash ? `${location.pathname}#${item.hash}` : location.pathname,
          subheading: item.badge ? `${item.label} (${item.badge})` : item.label,
          onClick: () => {
            playHapticClick();
            setActiveContextual(appId!, item.id);
            if (item.hash) {
              navigate(`${location.pathname}#${item.hash}`, { replace: true });
            }
          },
        });
      });

      return items;
    }

    return defaultNavItems;
  }, [appId, location.pathname, navigate, playHapticClick, setActiveContextual]);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full h-full flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-white select-none overflow-hidden relative transition-colors duration-200"
    >
      {/* Top App Header Bar */}
      <MobileAppHeader
        title={displayTitle}
        category={displayCategory}
        onBack={handleBack}
        onMenuToggle={handleToggleMenu}
        isMenuOpen={isMenuOpen}
        backAriaLabel={t('common.back')}
        menuAriaLabel={isMenuOpen ? t('common.close') : t('common.menu')}
      />

      {/* Persistent Mini Media Control Bar (shown on all pages when music is playing in background) */}
      {isPlaying && appId !== 'music' && currentTrack && (
        <div className="w-full relative z-20 flex-shrink-0 bg-white/95 dark:bg-[#141615]/95 border-b border-black/[0.08] dark:border-white/[0.08] backdrop-blur-md transition-colors select-none">
          <div className="w-full px-3.5 py-1.5 flex items-center justify-between gap-3 max-w-[430px] mx-auto">
            {/* Left: Album Cover + Track & Artist Info (Click to open Music App) */}
            <div
              onClick={() => navigate('/music')}
              role="button"
              tabIndex={0}
              aria-label={`Buka Pemutar Musik: ${currentTrack.title} oleh ${currentTrack.artist || 'Artis'}`}
              className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer group"
            >
              {/* Mini Album Cover */}
              <div className="w-7 h-7 rounded-[10px] overflow-hidden flex-shrink-0 bg-neutral-900 border border-black/10 dark:border-white/10 shadow-sm relative">
                <img
                  src={coverUrl}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>

              {/* Title & Artist */}
              <div className="flex flex-col min-w-0 flex-1 justify-center">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E8212B] dark:bg-[#FF2D2D] animate-pulse shrink-0" />
                  <span className="text-[11.5px] font-sans font-semibold text-neutral-900 dark:text-[#EEF1EE] truncate leading-tight group-hover:text-[#E8212B] dark:group-hover:text-[#FF2D2D] transition-colors">
                    {currentTrack.title}
                  </span>
                </div>
                {currentTrack.artist && (
                  <span className="text-[9.5px] font-mono text-neutral-500 dark:text-neutral-400 truncate leading-tight mt-0.5">
                    {currentTrack.artist}
                  </span>
                )}
              </div>
            </div>

            {/* Right: Mini Equalizer + Tactical Controls (Play/Pause + Next) */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Mini Equalizer Waves */}
              <div className="flex items-end gap-[2px] h-3 shrink-0 pointer-events-none px-1" aria-hidden="true">
                <span className="w-[2px] h-2.5 rounded-full bg-neutral-900/60 dark:bg-white/60 animate-wave-1" />
                <span className="w-[2px] h-3.5 rounded-full bg-[#E8212B] dark:bg-[#FF2D2D] animate-wave-2" />
                <span className="w-[2px] h-2 rounded-full bg-neutral-900/60 dark:bg-white/60 animate-wave-3" />
              </div>

              {/* Play/Pause Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
                aria-label={isPlaying ? t('music_app.pause') : t('music_app.play')}
                title={isPlaying ? t('music_app.pause') : t('music_app.play')}
                style={{ width: '28px', height: '28px', minWidth: '28px', minHeight: '28px', padding: 0 }}
                className="no-min-tap w-7 h-7 rounded-full bg-black/[0.06] dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 active:scale-95 text-neutral-900 dark:text-white flex items-center justify-center transition-all outline-none cursor-pointer shrink-0"
              >
                {isPlaying ? (
                  <Pause size={12} strokeWidth={2.4} fill="currentColor" />
                ) : (
                  <Play size={12} strokeWidth={2.4} fill="currentColor" className="ml-0.5" />
                )}
              </button>

              {/* Next Track Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  nextTrack();
                }}
                aria-label={t('music_app.next')}
                title={t('music_app.next')}
                style={{ width: '28px', height: '28px', minWidth: '28px', minHeight: '28px', padding: 0 }}
                className="no-min-tap w-7 h-7 rounded-full hover:bg-black/[0.06] dark:hover:bg-white/10 active:scale-95 text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white flex items-center justify-center transition-all outline-none cursor-pointer shrink-0"
              >
                <SkipForward size={12} strokeWidth={2.2} fill="currentColor" />
              </button>
            </div>
          </div>

          {/* Micro Hairline Progress Line at Bottom Edge */}
          <div className="w-full h-[1.5px] bg-black/[0.04] dark:bg-white/[0.06] overflow-hidden">
            <div
              className="h-full bg-[#E8212B] dark:bg-[#FF2D2D] transition-all duration-150"
              style={{ width: `${currentProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Scrollable Main App Content Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0 scrollbar-thin relative w-full">
        {children}
      </div>

      {/* Bottom Gesture Bar */}
      <div className="flex-shrink-0 pt-1 pb-1 bg-[#F4F4F6] dark:bg-[#000000] z-30 transition-colors">
        <HomeIndicator />
      </div>

      {/* Curved Navigation Menu Overlay (Khusus Tampilan Smartphone) */}
      <AnimatePresence mode="wait">
        {isMenuOpen && (
          <CurvedNavbar
            setIsActive={setIsMenuOpen}
            navItems={curvedNavItems}
            footer={<CustomFooter />}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default NothingAppShell;
