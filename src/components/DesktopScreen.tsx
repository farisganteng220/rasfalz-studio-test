import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  User,
  Camera,
  MessageCircle,
  Music,
  ShoppingBag,
  Sliders,
  Newspaper,
  HeartHandshake,
  Palette,
  Users,
  Image as ImageIcon,
} from 'lucide-react';
import { ClockWidget } from './widgets/ClockWidget';
import { WeatherWidget } from './widgets/WeatherWidget';
import { MusicWidget } from './widgets/MusicWidget';
import { PhotoBlobWidget } from './widgets/PhotoBlobWidget';
import { DesktopHomeAppIcon } from './desktop/DesktopHomeAppIcon';
import { useWindowStore } from '../store/useWindowStore';
import { useTranslation } from '../i18n';
import { APPS } from '../data/apps';

class WidgetErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackTitle?: string },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallbackTitle?: string }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-[210px] rounded-card bg-[#121215]/80 border border-white/10 p-4 flex flex-col items-center justify-center text-neutral-400 font-mono text-xs">
          <span>{this.props.fallbackTitle || 'Widget'} unavailable</span>
        </div>
      );
    }
    return this.props.children;
  }
}

export const DesktopScreen: React.FC = () => {
  const { t } = useTranslation();
  const { openWindow, toggleWallpaperPicker } = useWindowStore();
  const navigate = useNavigate();
  const [contextMenu, setContextMenu] = React.useState<{ x: number; y: number } | null>(null);

  React.useEffect(() => {
    const handleClose = () => setContextMenu(null);
    window.addEventListener('click', handleClose);
    return () => window.removeEventListener('click', handleClose);
  }, []);

  // Right column desktop app shortcuts & folders (Reference Image 2)
  const desktopShortcuts = [
    { id: 'portfolio', nameKey: 'apps.portfolio.name', icon: Briefcase, route: '/portfolio' },
    { id: 'profile', nameKey: 'apps.profile.name', icon: User, route: '/profile' },
    { id: 'identity', nameKey: 'apps.identity.name', icon: Palette, route: '/identity' },
    { id: 'camera', nameKey: 'apps.camera.name', icon: Camera, route: '/camera' },
    { id: 'social', nameKey: 'apps.social.name', icon: MessageCircle, route: '/social' },
    { id: 'community', nameKey: 'apps.community.name', icon: Users, route: '/community' },
    { id: 'music', nameKey: 'apps.music.name', icon: Music, route: '/music' },
    { id: 'news', nameKey: 'apps.news.name', icon: Newspaper, route: '/news' },
    { id: 'shop', nameKey: 'apps.shop.name', icon: ShoppingBag, route: '/shop' },
    { id: 'donation', nameKey: 'apps.donation.name', icon: HeartHandshake, route: '/donation' },
    { id: 'accessibility', nameKey: 'apps.accessibility.name', icon: Sliders, route: '/accessibility' },
  ];

  const handleLaunch = (appId: string, route: string) => {
    const target = APPS.find((a) => a.id === appId);
    const localizedName = t(`apps.${appId}.name` as any) || target?.name;
    openWindow(appId, localizedName);
    navigate(route);
  };

  return (
    <div
      onContextMenu={(e) => {
        e.preventDefault();
        setContextMenu({
          x: Math.min(e.clientX, window.innerWidth - 220),
          y: Math.min(e.clientY, window.innerHeight - 220),
        });
      }}
      className="relative w-full h-full flex justify-between p-6 pt-12 pb-24 overflow-hidden select-none pointer-events-auto"
    >
      {/* 2x2 Desktop Grid: 2 Horizontal Rows & 2 Vertical Columns (Jam, Cuaca, Musik, Galeri) */}
      <div className="hidden md:grid grid-cols-2 gap-3.5 sm:gap-4 md:w-[480px] lg:w-[580px] xl:w-[620px] shrink-0 pointer-events-auto h-fit">
        {/* Row 1: Jam & Cuaca / Terminal */}
        <WidgetErrorBoundary fallbackTitle="Clock">
          <ClockWidget variant="card" />
        </WidgetErrorBoundary>
        <WidgetErrorBoundary fallbackTitle="Terminal">
          <WeatherWidget />
        </WidgetErrorBoundary>

        {/* Row 2: Musik & Galeri */}
        <WidgetErrorBoundary fallbackTitle="Music">
          <MusicWidget variant="card" />
        </WidgetErrorBoundary>
        <WidgetErrorBoundary fallbackTitle="Photo">
          <PhotoBlobWidget />
        </WidgetErrorBoundary>
      </div>

      {/* Center Area: Spacious canvas where app windows float */}
      <div
        className="flex-1 pointer-events-auto cursor-default"
        onContextMenu={(e) => {
          e.preventDefault();
          setContextMenu({
            x: Math.min(e.clientX, window.innerWidth - 220),
            y: Math.min(e.clientY, window.innerHeight - 220),
          });
        }}
      />

      {/* Right Column: App Shortcuts (2-column vertical icon grid) */}
      <div className="w-56 h-full overflow-y-auto space-y-3 pointer-events-auto scrollbar-none hidden lg:flex flex-col items-end">
        <div className="grid grid-cols-2 gap-3 p-3 rounded-card bg-white/70 dark:bg-black/50 backdrop-blur-xl border border-black/10 dark:border-white/10 shadow-sm">
          {desktopShortcuts.map((sc) => {
            const localizedName = t(sc.nameKey as any);

            return (
              <DesktopHomeAppIcon
                key={sc.id}
                id={sc.id}
                name={localizedName}
                icon={sc.icon}
                onClick={() => handleLaunch(sc.id, sc.route)}
              />
            );
          })}
        </div>
      </div>

      {/* Desktop Context Menu (Right-Click) */}
      {contextMenu && (
        <div
          style={{ top: contextMenu.y, left: contextMenu.x }}
          className="fixed z-50 w-52 p-1.5 rounded-[15px] bg-white/95 dark:bg-[#1E1F24]/95 border border-black/10 dark:border-white/10 shadow-2xl backdrop-blur-2xl text-neutral-900 dark:text-white select-none pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-1.5 border-b border-black/5 dark:border-white/5 text-[10px] font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
            {t('context_menu.title')}
          </div>
          <button
            onClick={() => {
              toggleWallpaperPicker(true);
              setContextMenu(null);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs hover:bg-black/5 dark:hover:bg-white/10 text-neutral-700 hover:text-black dark:text-neutral-200 dark:hover:text-white transition-colors text-left cursor-pointer"
          >
            <ImageIcon size={14} className="text-neutral-600 dark:text-white/80" />
            <span>{t('context_menu.change_wallpaper')}</span>
          </button>
          <button
            onClick={() => {
              handleLaunch('accessibility', '/accessibility');
              setContextMenu(null);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs hover:bg-black/5 dark:hover:bg-white/10 text-neutral-700 hover:text-black dark:text-neutral-200 dark:hover:text-white transition-colors text-left cursor-pointer"
          >
            <Sliders size={14} className="text-violet-500 dark:text-violet-400" />
            <span>{t('context_menu.settings')}</span>
          </button>
        </div>
      )}
    </div>
  );
};
