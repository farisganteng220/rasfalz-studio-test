import React, { useEffect, useState, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';

// Desktop & Tablet Shell UI components
import { Wallpaper } from './components/Wallpaper';
import { StatusBar } from './components/StatusBar';
import { FloatingTaskbar } from './components/FloatingTaskbar';
import { AppDrawer } from './components/AppDrawer';
import { GlobalSearch } from './components/GlobalSearch';
import { NotificationShade } from './components/NotificationShade';
import { NotificationManager } from './components/NotificationManager';
import { QuickSettings } from './components/QuickSettings';
import { DesktopScreen } from './components/DesktopScreen';
import { WindowFrame } from './components/WindowFrame';
import { WallpaperSwitcher } from './components/WallpaperSwitcher';
import { LoadingScreen } from './components/LoadingScreen';

// Mobile Nothing OS Shell components
import { PhoneShell } from './components/PhoneShell';
import { NothingStatusBar } from './components/NothingStatusBar';
import { NothingAppDrawer } from './components/NothingAppDrawer';
import { MobileHome } from './components/mobile/MobileHome';
import { MobileAppDrawer } from './components/mobile/MobileAppDrawer';
import { MobileWallpaperSheet } from './components/mobile/WallpaperSheet';
import { QuickSettings as MobileQuickSettings } from './components/mobile/quicksettings/QuickSettings';
import { NothingModalSheets } from './components/NothingModalSheets';
import { NothingAppShell } from './components/NothingAppShell';
import { GlobalYouTubePlayer } from './components/GlobalYouTubePlayer';
import { DataCheck } from './apps/DataCheck';

// Stores & Data
import { useWindowStore } from './store/useWindowStore';
import { useSettingsStore, applySettingsToDOM } from './store/useSettingsStore';
import { useDeviceStore, setupDeviceTelemetry } from './store/useDeviceStore';
import { useNotificationStore } from './store/useNotificationStore';
import { APPS } from './data/apps';
import { useTranslation } from './i18n';

// 11 Apps
import { SocialApp } from './apps/SocialApp';
import { ProfileApp } from './apps/ProfileApp';
import { CameraApp } from './apps/CameraApp';
import { PortfolioApp } from './apps/PortfolioApp';
import { MusicApp } from './apps/MusicApp';
import { AccessibilityApp } from './apps/AccessibilityApp';
import { NewsApp } from './apps/NewsApp';
import { CommunityApp } from './apps/CommunityApp';
import { ShopApp } from './apps/ShopApp';
import { DonationApp } from './apps/DonationApp';
import { IdentityApp } from './apps/IdentityApp';

// Loading Spinner for App Views (Fallback if needed)
const AppLoader: React.FC = () => (
  <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center gap-3 p-8 text-neutral-400 select-none">
    <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
    <span className="font-mono text-xs tracking-widest uppercase">
      LAUNCHING APP...
    </span>
  </div>
);

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-white font-mono text-sm bg-[#161718] border border-[#E8212B]/40 rounded-[15px] m-4 space-y-3">
          <div className="text-[#E8212B] font-bold uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E8212B] animate-pulse" />
            APPLICATION ERROR RECOVERED
          </div>
          <p className="text-xs text-neutral-400 font-sans">
            {this.state.error?.message || 'Unknown runtime error occurred.'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono text-white transition-all"
          >
            RETRY APPLICATION
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// App Renderer for Desktop Window Frames
const renderAppContent = (appId: string) => {
  return (
    <ErrorBoundary>
      {(() => {
        switch (appId) {
          case 'social':
            return <SocialApp />;
          case 'profile':
          case 'about':
            return <ProfileApp />;
          case 'camera':
            return <CameraApp />;
          case 'portfolio':
            return <PortfolioApp />;
          case 'music':
            return <MusicApp />;
          case 'accessibility':
            return <AccessibilityApp />;
          case 'news':
            return <NewsApp />;
          case 'community':
            return <CommunityApp />;
          case 'shop':
            return <ShopApp />;
          case 'donation':
            return <DonationApp />;
          case 'identity':
            return <IdentityApp />;
          default:
            return <ProfileApp />;
        }
      })()}
    </ErrorBoundary>
  );
};

// ==========================================
// 0. BROWSER TITLE & META REACTIVE SYNC
// ==========================================
const TitleAndMetaSync: React.FC = () => {
  const location = useLocation();
  const { t, language } = useTranslation();

  useEffect(() => {
    let path = location.pathname.replace(/^\/+|\/+$/g, '');
    if (path === 'about') path = 'profile';

    if (path) {
      const matchedApp = APPS.find((a) => a.id === path);
      if (matchedApp) {
        const appName = t(`apps.${matchedApp.id}.name`);
        document.title = t('meta.title_app', { name: appName });
      } else {
        document.title = t('meta.title_default');
      }
    } else {
      document.title = t('meta.title_default');
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t('meta.desc_default'));
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
      document.documentElement.setAttribute('lang', language);
    }
  }, [location.pathname, language, t]);

  return null;
};

// ==========================================
// 1. DESKTOP & TABLET OS VIEWPORT (>= 768px)
// ==========================================
const DesktopOSContainer: React.FC = () => {
  const location = useLocation();
  const { windows, openWindow } = useWindowStore();
  const settings = useSettingsStore();
  const lastPathRef = React.useRef<string | null>(null);

  useEffect(() => {
    applySettingsToDOM(settings);
  }, [settings]);

  // Synchronize route changes to open floating windows on desktop
  useEffect(() => {
    let path = location.pathname.replace(/^\/+|\/+$/g, '');
    if (path === 'about') path = 'profile';

    if (path) {
      if (path !== lastPathRef.current) {
        lastPathRef.current = path;
        const matchedApp = APPS.find((a) => a.id === path);
        if (matchedApp) {
          openWindow(matchedApp.id, matchedApp.name);
        }
      }
    } else {
      lastPathRef.current = '';
    }
  }, [location.pathname, openWindow]);

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none font-sans bg-[#F4F5F8] dark:bg-black text-neutral-900 dark:text-neutral-100 transition-colors duration-300">
      {/* Dynamic Background Wallpaper */}
      <Wallpaper />

      {/* Top Status Bar */}
      <StatusBar />

      {/* Desktop Canvas (2x2 Widgets Stack on Left, Shortcuts on Right) */}
      <main className="absolute inset-0 pt-8 pb-14 md:pb-16 z-10 overflow-hidden pointer-events-none">
        <ErrorBoundary>
          <DesktopScreen />
        </ErrorBoundary>
      </main>

      {/* Multi-Window Floating Workspace */}
      <div className="pointer-events-none fixed inset-0 z-20">
        {windows.map((win) => (
          <div key={win.id} className="pointer-events-auto">
            <WindowFrame windowInstance={win}>
              {renderAppContent(win.appId)}
            </WindowFrame>
          </div>
        ))}
      </div>

      {/* Desktop App Drawer */}
      <AppDrawer />

      {/* Notification Shade */}
      <NotificationShade />
      <NotificationManager />

      {/* Quick Settings Dialog */}
      <QuickSettings />

      {/* Global Search Dialog (Ctrl+K) */}
      <GlobalSearch />

      {/* Wallpaper Switcher Popover (Desktop) */}
      <WallpaperSwitcher />

      {/* Floating Pill Dock / Taskbar (Desktop/Tablet) */}
      <FloatingTaskbar />
    </div>
  );
};

// ==========================================
// 2. MOBILE NOTHING OS VIEWPORT (< 768px)
// ==========================================
const HomescreenView: React.FC = () => {
  return (
    <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
      <MobileHome />
      <NothingModalSheets />
    </div>
  );
};

const MobileNothingContainer: React.FC = () => {
  return (
    <PhoneShell>
      <ErrorBoundary>
        <Routes>
        {/* Main Homescreen & Lockscreen */}
        <Route path="/" element={<HomescreenView />} />

        {/* 1. Social Media App (/social) */}
        <Route
          path="/social"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="SOCIAL // FEED" category="CONNECT" appId="social">
                <Suspense fallback={<AppLoader />}>
                  <SocialApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />

        {/* 2. Profile / About Us App (/profile & /about) */}
        <Route
          path="/profile"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="PROFILE // ME" category="ME" appId="profile">
                <Suspense fallback={<AppLoader />}>
                  <ProfileApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />
        <Route
          path="/about"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="PROFILE // ME" category="ME" appId="profile">
                <Suspense fallback={<AppLoader />}>
                  <ProfileApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />

        {/* 3. Camera & EXIF Gallery App (/camera) */}
        <Route
          path="/camera"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="CAMERA // VAULT" category="CREATE" appId="camera">
                <Suspense fallback={<AppLoader />}>
                  <CameraApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />

        {/* 4. Portfolio Showcase App (/portfolio) */}
        <Route
          path="/portfolio"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="PORTFOLIO // WORK" category="WORK" appId="portfolio">
                <Suspense fallback={<AppLoader />}>
                  <PortfolioApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />

        {/* 5. Music Lab App (/music) */}
        <Route
          path="/music"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="MUSIC LAB // YT" category="MEDIA" appId="music">
                <Suspense fallback={<AppLoader />}>
                  <MusicApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />

        {/* 6. Accessibility & Settings App (/accessibility) */}
        <Route
          path="/accessibility"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="SETTINGS // A11Y" category="SYSTEM" appId="accessibility">
                <Suspense fallback={<AppLoader />}>
                  <AccessibilityApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />

        {/* 7. News & Journal App (/news) */}
        <Route
          path="/news"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="JOURNAL // ESSAYS" category="MEDIA" appId="news">
                <Suspense fallback={<AppLoader />}>
                  <NewsApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />

        {/* 8. Community Hub App (/community) */}
        <Route
          path="/community"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="COMMUNITY // HUB" category="CONNECT" appId="community">
                <Suspense fallback={<AppLoader />}>
                  <CommunityApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />

        {/* 9. Shop & Orders App (/shop) */}
        <Route
          path="/shop"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="STUDIO SHOP // ASSETS" category="COMMERCE" appId="shop">
                <Suspense fallback={<AppLoader />}>
                  <ShopApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />

        {/* 10. Donation App (/donation) */}
        <Route
          path="/donation"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="DONATION // SUPPORT" category="COMMERCE" appId="donation">
                <Suspense fallback={<AppLoader />}>
                  <DonationApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />

        {/* 11. Visual Identity App (/identity) */}
        <Route
          path="/identity"
          element={
            <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] transition-colors duration-200">
              <NothingStatusBar />
              <NothingAppShell title="BRAND IDENTITY // SPECS" category="WORK" appId="identity">
                <Suspense fallback={<AppLoader />}>
                  <IdentityApp />
                </Suspense>
              </NothingAppShell>
            </div>
          }
        />
        {/* Fallback & Catch-All */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </ErrorBoundary>
      <MobileQuickSettings />
      <MobileWallpaperSheet />
      <MobileAppDrawer />
      <NotificationManager />
    </PhoneShell>
  );
};

// ==========================================
// 3. MAIN APPLICATION COMPONENT
// ==========================================
export const App: React.FC = () => {
  const settings = useSettingsStore();
  const hydrateNotifications = useNotificationStore((state) => state.hydrateFromServer);
  const [isBooting, setIsBooting] = useState(() => {
    if (typeof window !== 'undefined') {
      return !sessionStorage.getItem('rasfalz_booted');
    }
    return false;
  });

  // Screen width detection (< 768px smartphone, >= 768px desktop/tablet)
  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    applySettingsToDOM(settings);
  }, [settings]);

  useEffect(() => {
    return setupDeviceTelemetry();
  }, []);

  // Load shared notifications (Telegram bot) when an API is configured.
  // Refresh on an interval and when the tab becomes active again so new
  // bot messages show up without a page reload.
  useEffect(() => {
    void hydrateNotifications();
    const interval = window.setInterval(() => void hydrateNotifications(), 60000);
    const handleFocus = () => {
      if (document.visibilityState === 'visible') void hydrateNotifications();
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, [hydrateNotifications]);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Failsafe timer: guarantee boot screen clears even if RAF throttles
  useEffect(() => {
    if (isBooting) {
      const timer = setTimeout(() => {
        setIsBooting(false);
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('rasfalz_booted', '1');
        }
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [isBooting]);

  const isMobile = windowWidth < 768;

  const handleBootLoaded = React.useCallback(() => {
    setIsBooting(false);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('rasfalz_booted', '1');
    }
  }, []);

  return (
    <ErrorBoundary>
      {isBooting && <LoadingScreen onLoaded={handleBootLoaded} duration={400} />}
      <BrowserRouter>
        <TitleAndMetaSync />
        {/* Persistent background YouTube Audio Player */}
        <GlobalYouTubePlayer />

        {window.location.pathname === '/cek' ? (
          <DataCheck />
        ) : isMobile ? (
          <MobileNothingContainer />
        ) : (
          <DesktopOSContainer />
        )}
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
