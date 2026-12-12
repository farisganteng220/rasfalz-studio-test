import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Search } from 'lucide-react';
import { DRAWER_APPS, DRAWER_GROUPS, type DrawerAppItem } from './drawerApps';
import { DrawerSearch } from './DrawerSearch';
import { DrawerPagination } from './DrawerPagination';
import { AppIcon } from './AppIcon';
import { useWindowStore } from '../../store/useWindowStore';
import { useDeviceStore } from '../../store/useDeviceStore';
import { useTranslation } from '../../i18n';

export interface DesktopAppDrawerProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSelectApp?: (appId: string) => void;
}

export const DesktopAppDrawer: React.FC<DesktopAppDrawerProps> = ({
  isOpen: propIsOpen,
  onClose: propOnClose,
  onSelectApp,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const storeIsOpen = useWindowStore((s) => s.isLauncherOpen);
  const toggleLauncher = useWindowStore((s) => s.toggleLauncher);
  const openWindow = useWindowStore((s) => s.openWindow);
  const windows = useWindowStore((s) => s.windows);
  const focusWindow = useWindowStore((s) => s.focusWindow);

  const playHapticClick = useDeviceStore((s) => s.playHapticClick);

  // Is drawer open? (Either from prop or from store)
  const isDrawerOpen = propIsOpen !== undefined ? propIsOpen : storeIsOpen;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [currentPage, setCurrentPage] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  const getCategoryLabel = (group: string) => {
    switch (group) {
      case 'Semua':
        return t('drawer.all');
      case 'Kreatif':
        return t('drawer.group_kreatif');
      case 'Sosial':
        return t('drawer.group_sosial');
      case 'Media':
        return t('drawer.group_media');
      case 'Layanan':
        return t('drawer.group_layanan');
      default:
        return group;
    }
  };

  const handleClose = () => {
    playHapticClick?.();
    if (propOnClose) {
      propOnClose();
    } else {
      toggleLauncher(false);
    }
    setSearchQuery('');
    setSelectedCategory('Semua');
    setCurrentPage(0);
  };

  const handleLaunchApp = (app: DrawerAppItem) => {
    playHapticClick?.();
    if (onSelectApp) {
      onSelectApp(app.id);
    } else {
      const existing = windows.find((w) => w.appId === app.id);
      const localizedName = t(`apps.${app.id}.name` as any) || app.name;
      if (existing) {
        focusWindow(existing.id);
      } else {
        openWindow(app.id, localizedName);
      }
      if (app.route) {
        navigate(app.route);
      }
    }
    handleClose();
  };

  // Keyboard shortcut listener:
  // "/" or "Ctrl+K" / "Cmd+K" to open launcher, "Esc" to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F4') {
        e.preventDefault();
        if (isDrawerOpen) handleClose();
        else toggleLauncher(true);
        return;
      }

      // Open with "/" or Ctrl+K / Cmd+K when not typing in another input
      if (
        (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) &&
        !isDrawerOpen &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        toggleLauncher(true);
        return;
      }

      if (!isDrawerOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (searchQuery) {
          setSearchQuery('');
        } else {
          handleClose();
        }
      }

      // Arrow keys for pagination
      if (e.key === 'ArrowRight' && !searchQuery) {
        setCurrentPage((prev) => Math.min(prev + 1, 1));
      } else if (e.key === 'ArrowLeft' && !searchQuery) {
        setCurrentPage((prev) => Math.max(prev - 1, 0));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, searchQuery, toggleLauncher]);

  // Lock body scroll while open
  useEffect(() => {
    if (isDrawerOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isDrawerOpen]);

  // Real-time live filtering
  const filteredApps = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return DRAWER_APPS;
    return DRAWER_APPS.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        app.group.toLowerCase().includes(q) ||
        (app.description && app.description.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  // Group apps by category
  const appsByGroup = useMemo(() => {
    const map = new Map<string, DrawerAppItem[]>();
    for (const group of DRAWER_GROUPS) {
      map.set(group, []);
    }
    for (const app of DRAWER_APPS) {
      const list = map.get(app.group) || [];
      list.push(app);
      map.set(app.group, list);
    }
    return map;
  }, []);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('dock.launcher_title')}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 select-none"
        >
          {/* Frosted Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.1 : 0.2 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-md cursor-pointer"
            aria-hidden="true"
          />

          {/* Floating Centered Panel (Max 880px, 30px corner radius) */}
          <motion.div
            ref={panelRef}
            initial={{
              opacity: 0,
              scale: shouldReduceMotion ? 1 : 0.96,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              scale: shouldReduceMotion ? 1 : 0.96,
              transition: { duration: 0.2 },
            }}
            transition={{
              duration: 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-[880px] max-h-[88vh] flex flex-col rounded-[15px] md:rounded-[15px] overflow-hidden border border-black/[0.08] dark:border-white/[0.08] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)]"
            style={{
              backgroundColor: 'var(--drawer-bg-fallback)',
              backdropFilter: 'blur(32px) saturate(140%)',
              WebkitBackdropFilter: 'blur(32px) saturate(140%)',
              boxShadow:
                'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 24px 60px -12px rgba(0, 0, 0, 0.55)',
            }}
          >
            {/* Inner Top Highlight */}
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />

            {/* Header: Search Bar Centered + Category Filter Pills */}
            <div className="px-6 md:px-10 pt-7 pb-4 shrink-0 flex flex-col items-center gap-4">
              <DrawerSearch
                value={searchQuery}
                onChange={(val) => {
                  setSearchQuery(val);
                  if (val) setSelectedCategory('Semua');
                }}
                onClear={() => setSearchQuery('')}
                autoFocus={true}
                isDesktop={true}
              />

              {/* Minimalist Category Tabs */}
              {!searchQuery && (
                <div className="flex items-center gap-1.5 p-1 rounded-full bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06]">
                  {['Semua', ...DRAWER_GROUPS].map((cat) => {
                    const isSelected = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          playHapticClick?.();
                          setSelectedCategory(cat);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-sans font-medium transition-all duration-180 ${
                          isSelected
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm'
                            : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                        }`}
                      >
                        {getCategoryLabel(cat)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto px-6 md:px-10 py-2 scrollbar-none">
              {searchQuery.trim() ? (
                /* Search Results View (6-Col Grid) */
                <div className="py-2">
                  <div className="flex items-center justify-between mb-4 px-1">
                    <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.08em] text-neutral-800/60 dark:text-neutral-200/60 select-none">
                      {t('drawer.search_results')}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-500/50 uppercase tracking-widest select-none">
                      {t('drawer.apps_count', { count: filteredApps.length })}
                    </span>
                  </div>

                  {filteredApps.length === 0 ? (
                    <div className="py-20 text-center space-y-2">
                      <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.05] text-neutral-400">
                        <Search size={22} strokeWidth={1.75} />
                      </div>
                      <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200 font-sans">
                        {t('drawer.no_apps')}
                      </p>
                      <p className="text-xs text-neutral-500 font-sans max-w-xs mx-auto">
                        {t('drawer.no_apps_desc', { query: searchQuery })}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-x-4 gap-y-7 justify-items-center">
                      {filteredApps.map((app, index) => (
                        <AppIcon
                          key={app.id}
                          app={app}
                          isDesktop={true}
                          onLaunch={handleLaunchApp}
                          index={index}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ) : selectedCategory !== 'Semua' ? (
                /* Single Filtered Category View */
                <div className="py-6">
                  <div className="flex items-center gap-2 mb-6 px-1">
                    <h3 className="text-[11px] font-sans font-semibold uppercase tracking-[0.08em] text-neutral-800/60 dark:text-neutral-200/60">
                      {getCategoryLabel(selectedCategory)}
                    </h3>
                    <div className="flex-1 h-[1px] bg-black/[0.04] dark:bg-white/[0.06]" />
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-x-6 gap-y-6 justify-items-center">
                    {(appsByGroup.get(selectedCategory as any) || []).map((app, index) => (
                      <AppIcon
                        key={app.id}
                        app={app}
                        isDesktop={true}
                        onLaunch={handleLaunchApp}
                        index={index}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                /* Balanced 2-Column Group Grid (Left: Kreatif & Media, Right: Sosial & Layanan) */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 py-2">
                  {/* Left Column: Kreatif (3) + Media (2) */}
                  <div className="space-y-6">
                    {/* Kreatif */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 px-1">
                        <h3 className="text-[11px] font-sans font-semibold uppercase tracking-[0.08em] text-neutral-800/60 dark:text-neutral-200/60">
                          {getCategoryLabel('Kreatif')}
                        </h3>
                        <div className="flex-1 h-[1px] bg-black/[0.04] dark:bg-white/[0.06]" />
                      </div>
                      <div className="grid grid-cols-3 gap-x-3 justify-items-center">
                        {(appsByGroup.get('Kreatif') || []).map((app, index) => (
                          <AppIcon
                            key={app.id}
                            app={app}
                            isDesktop={true}
                            onLaunch={handleLaunchApp}
                            index={index}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Media */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 px-1">
                        <h3 className="text-[11px] font-sans font-semibold uppercase tracking-[0.08em] text-neutral-800/60 dark:text-neutral-200/60">
                          {getCategoryLabel('Media')}
                        </h3>
                        <div className="flex-1 h-[1px] bg-black/[0.04] dark:bg-white/[0.06]" />
                      </div>
                      <div className="grid grid-cols-3 gap-x-3 justify-items-center">
                        {(appsByGroup.get('Media') || []).map((app, index) => (
                          <AppIcon
                            key={app.id}
                            app={app}
                            isDesktop={true}
                            onLaunch={handleLaunchApp}
                            index={3 + index}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Sosial (3) + Layanan (3) */}
                  <div className="space-y-6">
                    {/* Sosial */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 px-1">
                        <h3 className="text-[11px] font-sans font-semibold uppercase tracking-[0.08em] text-neutral-800/60 dark:text-neutral-200/60">
                          {getCategoryLabel('Sosial')}
                        </h3>
                        <div className="flex-1 h-[1px] bg-black/[0.04] dark:bg-white/[0.06]" />
                      </div>
                      <div className="grid grid-cols-3 gap-x-3 justify-items-center">
                        {(appsByGroup.get('Sosial') || []).map((app, index) => (
                          <AppIcon
                            key={app.id}
                            app={app}
                            isDesktop={true}
                            onLaunch={handleLaunchApp}
                            index={5 + index}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Layanan */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 px-1">
                        <h3 className="text-[11px] font-sans font-semibold uppercase tracking-[0.08em] text-neutral-800/60 dark:text-neutral-200/60">
                          {getCategoryLabel('Layanan')}
                        </h3>
                        <div className="flex-1 h-[1px] bg-black/[0.04] dark:bg-white/[0.06]" />
                      </div>
                      <div className="grid grid-cols-3 gap-x-3 justify-items-center">
                        {(appsByGroup.get('Layanan') || []).map((app, index) => (
                          <AppIcon
                            key={app.id}
                            app={app}
                            isDesktop={true}
                            onLaunch={handleLaunchApp}
                            index={8 + index}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Bar: Subtle Info & Controls */}
            <div className="px-6 md:px-10 py-3.5 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-neutral-500 select-none shrink-0">
              <span className="tracking-wider">RASFALZ OS // 11 APPS</span>

              <DrawerPagination
                currentPage={currentPage}
                totalPages={1}
                onPageChange={setCurrentPage}
              />

              <span className="hidden sm:inline-block tracking-wider">
                {t('drawer.esc_to_close')}
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DesktopAppDrawer;
