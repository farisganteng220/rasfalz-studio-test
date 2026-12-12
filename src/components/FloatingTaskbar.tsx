import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Layers,
  ShoppingBag,
  Newspaper,
  Disc,
  Camera,
  MessageSquare,
  Sliders,
} from 'lucide-react';
import { Dock, type DockItemData } from './Dock';
import { AppLauncher } from './AppLauncher';
import { useWindowStore } from '../store/useWindowStore';
import { useDeviceStore } from '../store/useDeviceStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useTranslation } from '../i18n';

export const FloatingTaskbar: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { theme } = useSettingsStore();
  const { playHapticClick } = useDeviceStore();
  const {
    windows,
    activeWindowId,
    openWindow,
    closeWindow,
    minimizeAll,
    toggleLauncher,
    isLauncherOpen,
    toggleWallpaperPicker,
  } = useWindowStore();

  const closeAppWindow = (appId: string) => {
    const win = windows.find((w) => w.appId === appId);
    if (win) {
      closeWindow(win.id);
    }
  };

  const getAppRoute = (id: string) => {
    switch (id) {
      case 'portfolio':
        return '/portfolio';
      case 'news':
        return '/news';
      case 'shop':
        return '/shop';
      case 'music':
        return '/music';
      case 'camera':
        return '/camera';
      case 'community':
        return '/community';
      case 'settings':
      case 'accessibility':
        return '/accessibility';
      default:
        return `/${id}`;
    }
  };

  const isAppActive = (id: string) => {
    const isWinOpen = windows.some((w) => w.appId === id && !w.isMinimized);
    const activeWin = windows.find((w) => w.id === activeWindowId);
    const route = getAppRoute(id);
    return isWinOpen || activeWin?.appId === id || location.pathname === route;
  };

  const handleLaunchApp = (id: string, name: string) => {
    playHapticClick?.();
    openWindow(id, name);
    const route = getAppRoute(id);
    if (location.pathname !== route) {
      navigate(route);
    }
  };

  const dockItems: (DockItemData | { separator: true })[] = [
    {
      icon: <LayoutGrid size={22} strokeWidth={1.8} />,
      label: t('dock.launcher_title'),
      active: isLauncherOpen,
      onClick: () => {
        playHapticClick?.();
        toggleLauncher();
      },
      menu: [
        {
          label: isLauncherOpen ? t('dock.launcher_title') : t('dock.all_apps'),
          onClick: () => toggleLauncher(),
        },
        {
          label: t('dock.minimize_all'),
          onClick: () => minimizeAll(),
        },
        { separator: true },
        {
          label: t('dock.change_wallpaper'),
          onClick: () => toggleWallpaperPicker(),
        },
      ],
    },
    { separator: true },
    {
      icon: <Layers size={22} strokeWidth={1.8} />,
      label: t('apps.portfolio.name'),
      active: isAppActive('portfolio'),
      onClick: () => handleLaunchApp('portfolio', t('apps.portfolio.name')),
      menu: [
        {
          label: t('dock.open_app', { name: t('apps.portfolio.name') }),
          onClick: () => handleLaunchApp('portfolio', t('apps.portfolio.name')),
        },
        { separator: true },
        {
          label: t('dock.close_window', { name: t('apps.portfolio.name') }),
          disabled: !isAppActive('portfolio'),
          onClick: () => closeAppWindow('portfolio'),
        },
      ],
    },
    {
      icon: <Newspaper size={22} strokeWidth={1.8} />,
      label: t('apps.news.name'),
      active: isAppActive('news'),
      badge: 3,
      onClick: () => handleLaunchApp('news', t('apps.news.name')),
      menu: [
        {
          label: t('dock.open_app', { name: t('apps.news.name') }),
          onClick: () => handleLaunchApp('news', t('apps.news.name')),
        },
        { separator: true },
        {
          label: t('dock.close_window', { name: t('apps.news.name') }),
          disabled: !isAppActive('news'),
          onClick: () => closeAppWindow('news'),
        },
      ],
    },
    {
      icon: <ShoppingBag size={22} strokeWidth={1.8} />,
      label: t('apps.shop.name'),
      active: isAppActive('shop'),
      onClick: () => handleLaunchApp('shop', t('apps.shop.name')),
      menu: [
        {
          label: t('dock.open_app', { name: t('apps.shop.name') }),
          onClick: () => handleLaunchApp('shop', t('apps.shop.name')),
        },
        { separator: true },
        {
          label: t('dock.close_window', { name: t('apps.shop.name') }),
          disabled: !isAppActive('shop'),
          onClick: () => closeAppWindow('shop'),
        },
      ],
    },
    {
      icon: (
        <div className="relative flex items-center justify-center">
          <Disc size={22} strokeWidth={1.8} />
          <span className="absolute w-1.5 h-1.5 rounded-full bg-[#D71920]" />
        </div>
      ),
      label: t('apps.music.name'),
      active: isAppActive('music'),
      onClick: () => handleLaunchApp('music', t('apps.music.name')),
      menu: [
        {
          label: t('dock.open_app', { name: t('apps.music.name') }),
          onClick: () => handleLaunchApp('music', t('apps.music.name')),
        },
        { separator: true },
        {
          label: t('dock.close_window', { name: t('apps.music.name') }),
          disabled: !isAppActive('music'),
          onClick: () => closeAppWindow('music'),
        },
      ],
    },
    {
      icon: <Camera size={22} strokeWidth={1.8} />,
      label: t('apps.camera.name'),
      active: isAppActive('camera'),
      onClick: () => handleLaunchApp('camera', t('apps.camera.name')),
      menu: [
        {
          label: t('dock.open_app', { name: t('apps.camera.name') }),
          onClick: () => handleLaunchApp('camera', t('apps.camera.name')),
        },
        { separator: true },
        {
          label: t('dock.close_window', { name: t('apps.camera.name') }),
          disabled: !isAppActive('camera'),
          onClick: () => closeAppWindow('camera'),
        },
      ],
    },
    {
      icon: <MessageSquare size={22} strokeWidth={1.8} />,
      label: t('apps.community.name'),
      active: isAppActive('community'),
      onClick: () => handleLaunchApp('community', t('apps.community.name')),
      menu: [
        {
          label: t('dock.open_app', { name: t('apps.community.name') }),
          onClick: () => handleLaunchApp('community', t('apps.community.name')),
        },
        { separator: true },
        {
          label: t('dock.close_window', { name: t('apps.community.name') }),
          disabled: !isAppActive('community'),
          onClick: () => closeAppWindow('community'),
        },
      ],
    },
    { separator: true },
    {
      icon: <Sliders size={22} strokeWidth={1.8} />,
      label: t('apps.accessibility.name'),
      active: isAppActive('accessibility'),
      onClick: () => handleLaunchApp('accessibility', t('apps.accessibility.name')),
      menu: [
        {
          label: t('apps.accessibility.name'),
          onClick: () => handleLaunchApp('accessibility', t('apps.accessibility.name')),
        },
        {
          label: t('dock.change_wallpaper'),
          onClick: () => toggleWallpaperPicker(),
        },
        { separator: true },
        {
          label: t('dock.close_window', { name: t('apps.accessibility.name') }),
          disabled: !isAppActive('accessibility'),
          onClick: () => closeAppWindow('accessibility'),
        },
      ],
    },
  ];

  return (
    <>
      <Dock
        items={dockItems}
        baseItemSize={48}
        magnification={68}
        distance={180}
        panelHeight={64}
        gap={10}
        roundness={0.65}
        theme={theme === 'light' ? 'light' : 'dark'}
        accentColor="#D71920"
        badgeColor="#D71920"
        bounce={true}
        showBadges={true}
        showIndicators={true}
        showLabels={true}
        className="z-30"
      />
      <AppLauncher
        isOpen={isLauncherOpen}
        onClose={() => toggleLauncher(false)}
      />
    </>
  );
};

export default FloatingTaskbar;
