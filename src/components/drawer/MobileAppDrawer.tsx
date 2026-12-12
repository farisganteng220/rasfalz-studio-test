import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Search } from 'lucide-react';
import { DRAWER_APPS, DRAWER_GROUPS, type DrawerAppItem } from './drawerApps';
import { DrawerSearch } from './DrawerSearch';
import { DrawerSuggested } from './DrawerSuggested';
import { DrawerGroup } from './DrawerGroup';
import { AppIcon } from './AppIcon';
import { useDeviceStore } from '../../store/useDeviceStore';
import { useMobileDrawerStore } from '../../store/useMobileDrawerStore';
import { useTranslation } from '../../i18n';

export const MobileAppDrawer: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  // Support both device store and mobile drawer store
  const isDeviceDrawerOpen = useDeviceStore((s) => s.isDrawerOpen);
  const setDeviceDrawerOpen = useDeviceStore((s) => s.setDrawerOpen);
  const playHapticClick = useDeviceStore((s) => s.playHapticClick);

  const isMobileStoreOpen = useMobileDrawerStore((s) => s.isOpen);
  const setMobileStoreOpen = useMobileDrawerStore((s) => s.setIsOpen);

  const isOpen = isDeviceDrawerOpen || isMobileStoreOpen;

  const [searchQuery, setSearchQuery] = useState('');
  const touchStartY = useRef<number | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Close helper
  const handleClose = () => {
    playHapticClick?.();
    setDeviceDrawerOpen(false);
    setMobileStoreOpen(false);
    setSearchQuery('');
  };

  // Launch helper
  const handleLaunch = (app: DrawerAppItem) => {
    playHapticClick?.();
    handleClose();
    if (app.route) {
      navigate(app.route);
    }
  };

  // Lock body scroll while open
  useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);

  // Keyboard navigation: Escape key to clear search or close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (searchQuery) {
          setSearchQuery('');
        } else {
          handleClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, searchQuery]);

  // Swipe-down to dismiss gesture
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchEndY - touchStartY.current;

    // Close only when the list is at the top, so scrolling never closes it.
    const atTop = scrollRef.current ? scrollRef.current.scrollTop <= 4 : true;
    if (deltaY > 60 && atTop) {
      handleClose();
    }
    touchStartY.current = null;
  };

  // Filtered applications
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

  // Group apps for non-search view
  const groupedApps = useMemo(() => {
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
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="App Drawer"
          className="fixed inset-0 z-50 flex flex-col justify-end select-none"
        >
          {/* Dimmed & Frosted Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.1 : 0.2 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-md cursor-pointer"
            aria-hidden="true"
          />

          {/* Full Bottom Sheet Container */}
          <motion.div
            ref={drawerRef}
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : '100%' }}
            transition={{
              duration: isOpen ? 0.28 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-h-[88dvh] flex flex-col rounded-t-[15px] md:rounded-t-[15px] overflow-hidden border-t border-black/[0.08] dark:border-white/[0.08] shadow-[0_-20px_48px_rgba(0,0,0,0.4)]"
            style={{
              backgroundColor: 'var(--drawer-bg-fallback)',
              backgroundImage: 'none',
              backdropFilter: 'blur(32px) saturate(140%)',
              WebkitBackdropFilter: 'blur(32px) saturate(140%)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 -16px 40px rgba(0,0,0,0.3)',
            }}
          >
            {/* Grab Handle */}
            <div
              onClick={handleClose}
              className="pt-3 pb-2 flex justify-center shrink-0 cursor-pointer active:opacity-70 transition-opacity"
              aria-label="Tutup drawer"
            >
              <div className="w-10 h-1.5 rounded-full bg-neutral-400/40 dark:bg-neutral-600/60" />
            </div>

            {/* Top Search Bar (H: 48px, Pill) */}
            <div className="px-5 pt-1 pb-3 shrink-0">
              <DrawerSearch
                value={searchQuery}
                onChange={setSearchQuery}
                onClear={() => setSearchQuery('')}
                autoFocus={false}
              />
            </div>

            {/* Scrollable Content Area */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-10 space-y-6 scrollbar-none"
              style={{ paddingBottom: 'calc(2.5rem + env(safe-area-inset-bottom, 0px))' }}
            >
              {searchQuery.trim() ? (
                /* Search Results View */
                <div>
                  <div className="flex items-center justify-between mb-4 px-1">
                    <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.08em] text-neutral-800/60 dark:text-neutral-200/60 select-none">
                      {t('drawer.search_results')}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-500/50 uppercase tracking-widest select-none">
                      {t('drawer.apps_count', { count: filteredApps.length })}
                    </span>
                  </div>

                  {filteredApps.length === 0 ? (
                    <div className="py-16 text-center space-y-2">
                      <div className="w-10 h-10 rounded-full mx-auto flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.05] text-neutral-400">
                        <Search size={18} strokeWidth={1.75} />
                      </div>
                      <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300 font-sans">
                        {t('drawer.no_apps')}
                      </p>
                      <p className="text-[11px] text-neutral-500 font-sans max-w-[200px] mx-auto">
                        {t('drawer.no_apps_desc', { query: searchQuery })}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-x-2 gap-y-6 justify-items-center">
                      {filteredApps.map((app, index) => (
                        <AppIcon
                          key={app.id}
                          app={app}
                          onLaunch={handleLaunch}
                          index={index}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* Default Categorized View */
                <>
                  {/* Suggested Row (4 Apps) */}
                  <DrawerSuggested
                    apps={DRAWER_APPS}
                    onLaunch={handleLaunch}
                  />

                  {/* Grouped Apps */}
                  <div className="space-y-6">
                    {DRAWER_GROUPS.map((group, groupIdx) => {
                      const appsInGroup = groupedApps.get(group) || [];
                      return (
                        <DrawerGroup
                          key={group}
                          title={group}
                          apps={appsInGroup}
                          onLaunch={handleLaunch}
                          baseIndex={groupIdx * 3}
                        />
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default MobileAppDrawer;
