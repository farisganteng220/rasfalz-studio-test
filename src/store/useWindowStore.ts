import { create } from 'zustand';
import { WindowInstance, WidgetItem } from '../types';
import { APPS } from '../data/apps';

interface WindowStoreState {
  windows: WindowInstance[];
  activeWindowId: string | null;
  highestZIndex: number;
  
  // OS Shell states
  isLocked: boolean;
  isFlashlightOn: boolean;
  isLauncherOpen: boolean;
  isSearchOpen: boolean;
  isNotificationShadeOpen: boolean;
  isQuickSettingsOpen: boolean;
  isWallpaperPickerOpen: boolean;

  // Custom Widgets (Reference Image 3)
  widgets: WidgetItem[];

  // Actions
  openWindow: (appId: string, title?: string, initialSize?: { width: number; height: number }) => void;
  closeWindow: (id: string) => void;
  closeAllWindows: () => void;
  minimizeWindow: (id: string) => void;
  minimizeAll: () => void;
  toggleMaximizeWindow: (id: string) => void;
  snapWindow: (id: string, side: 'left' | 'right' | 'full') => void;
  focusWindow: (id: string) => void;
  updatePosition: (id: string, pos: { x: number; y: number }) => void;
  updateSize: (id: string, size: { width: number; height: number }) => void;
  updateWindowApp: (id: string, appId: string) => void;

  // OS toggles
  unlockPhone: () => void;
  lockPhone: () => void;
  toggleFlashlight: () => void;
  toggleLauncher: (open?: boolean) => void;
  toggleSearch: (open?: boolean) => void;
  toggleNotificationShade: (open?: boolean) => void;
  toggleQuickSettings: (open?: boolean) => void;
  toggleWallpaperPicker: (open?: boolean) => void;

  // Widget management
  addWidget: (widget: Omit<WidgetItem, 'id'>) => void;
  removeWidget: (id: string) => void;
  toggleWidget: (id: string) => void;
}

const DEFAULT_WIDGETS: WidgetItem[] = [
  {
    id: 'w-upnext',
    type: 'upNext',
    title: 'Up next',
    category: 'Daily habits',
    description: 'Upcoming projects, events countdown and quick notes',
    shape: 'card',
    enabled: true,
  },
  {
    id: 'w-events',
    type: 'events',
    title: 'London & Global Events',
    category: 'Events & Travel',
    description: 'Design exhibitions, talks and studio office hours',
    shape: 'card',
    enabled: true,
  },
  {
    id: 'w-weather',
    type: 'weather',
    title: 'Weather & Atmosphere',
    category: 'Weather',
    description: 'Live temperatures, feels like, and hourly forecast',
    shape: 'card',
    enabled: true,
  },
  {
    id: 'w-watchlist',
    type: 'watchlist',
    title: 'Studio Watchlist & Analytics',
    category: 'Finance & Stats',
    description: 'Live metrics, active visits, repository stars and engagement',
    shape: 'card',
    enabled: true,
  },
  {
    id: 'w-photo',
    type: 'photo',
    title: 'Visual Inspirations Photo',
    category: 'Tools & Tips',
    description: 'Organic flower masked inspirational capture',
    shape: 'flower',
    enabled: true,
  },
];

const loadWidgets = (): WidgetItem[] => {
  try {
    const saved = localStorage.getItem('rasfalz_os_widgets');
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Failed to load widgets', e);
  }
  return DEFAULT_WIDGETS;
};

export const useWindowStore = create<WindowStoreState>((set, get) => ({
  windows: [],
  activeWindowId: null,
  highestZIndex: 10,
  
  isLocked: false, // Accessible by default, easy unlock button & lock button
  isFlashlightOn: false,
  isLauncherOpen: false,
  isSearchOpen: false,
  isNotificationShadeOpen: false,
  isQuickSettingsOpen: false,
  isWallpaperPickerOpen: false,

  widgets: loadWidgets(),

  openWindow: (appId: string, title?: string, initialSize?: { width: number; height: number }) => {
    const { windows, highestZIndex } = get();
    const existing = windows.find((w) => w.appId === appId);
    const newZ = highestZIndex + 1;

    if (existing) {
      // If already open, unminimize and bring to front
      set({
        windows: windows.map((w) =>
          w.appId === appId ? { ...w, isMinimized: false, zIndex: newZ } : w
        ),
        activeWindowId: existing.id,
        highestZIndex: newZ,
        isLauncherOpen: false,
      });
      return;
    }

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const screenW = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const screenH = typeof window !== 'undefined' ? window.innerHeight : 800;

    // Ukuran jendela desktop seragam untuk semua aplikasi: 840 x 540.
    // Jika work area tidak muat, ukuran diskalakan dengan rasio tetap (bukan dipotong per sisi).
    const DESKTOP_WINDOW_WIDTH = 840;
    const DESKTOP_WINDOW_HEIGHT = 540;
    const workAreaW = screenW - 24;
    const workAreaH = screenH - 98; // top bar 34px + dock 64px (selaras dengan WindowFrame)
    const fitScale = Math.min(1, workAreaW / DESKTOP_WINDOW_WIDTH, workAreaH / DESKTOP_WINDOW_HEIGHT);

    const defaultW = initialSize?.width || (isMobile ? screenW : Math.round(DESKTOP_WINDOW_WIDTH * fitScale));
    const defaultH = initialSize?.height || (isMobile ? screenH : Math.round(DESKTOP_WINDOW_HEIGHT * fitScale));

    // Perfect Center Alignment di dalam area kerja (tidak tertutup dock bawah atau top bar)
    const centerX = Math.max(12, Math.floor((screenW - defaultW) / 2));
    const centerY = Math.max(34, Math.floor((screenH - 66 - defaultH) / 2));

    const newWindow: WindowInstance = {
      id: `win-${appId}-${Date.now()}`,
      appId,
      title: title || appId.charAt(0).toUpperCase() + appId.slice(1),
      isMinimized: false,
      isMaximized: isMobile, // Maximize by default on mobile/small screens
      position: {
        x: isMobile ? 0 : centerX,
        y: isMobile ? 0 : centerY,
      },
      size: {
        width: defaultW,
        height: defaultH,
      },
      zIndex: newZ,
    };

    set({
      windows: [...windows, newWindow],
      activeWindowId: newWindow.id,
      highestZIndex: newZ,
      isLauncherOpen: false,
    });
  },

  closeWindow: (id: string) => {
    const { windows, activeWindowId } = get();
    const nextWindows = windows.filter((w) => w.id !== id);
    const nextActive = activeWindowId === id
      ? nextWindows.length > 0
        ? nextWindows[nextWindows.length - 1].id
        : null
      : activeWindowId;

    set({ windows: nextWindows, activeWindowId: nextActive });
  },

  closeAllWindows: () => {
    set({ windows: [], activeWindowId: null });
  },

  minimizeWindow: (id: string) => {
    const { windows, activeWindowId } = get();
    const nextWindows = windows.map((w) => (w.id === id ? { ...w, isMinimized: true } : w));
    const visibleWindows = nextWindows.filter((w) => !w.isMinimized);
    const nextActive = activeWindowId === id
      ? visibleWindows.length > 0
        ? visibleWindows[visibleWindows.length - 1].id
        : null
      : activeWindowId;

    set({ windows: nextWindows, activeWindowId: nextActive });
  },

  minimizeAll: () => {
    const { windows } = get();
    set({
      windows: windows.map((w) => ({ ...w, isMinimized: true })),
      activeWindowId: null,
    });
  },

  toggleMaximizeWindow: (id: string) => {
    const { windows, highestZIndex } = get();
    const newZ = highestZIndex + 1;
    set({
      windows: windows.map((w) =>
        w.id === id ? { ...w, isMaximized: !w.isMaximized, zIndex: newZ } : w
      ),
      activeWindowId: id,
      highestZIndex: newZ,
    });
  },

  snapWindow: (id: string, side: 'left' | 'right' | 'full') => {
    const { windows, highestZIndex } = get();
    const screenW = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const screenH = typeof window !== 'undefined' ? window.innerHeight : 800;
    const usableH = screenH - 32;
    const halfW = Math.floor(screenW / 2);
    const newZ = highestZIndex + 1;

    set({
      windows: windows.map((w) => {
        if (w.id !== id) return w;
        if (side === 'full') {
          return { ...w, isMaximized: true, zIndex: newZ };
        }
        return {
          ...w,
          isMaximized: false,
          position: { x: side === 'left' ? 12 : halfW + 6, y: 40 },
          size: { width: halfW - 18, height: screenH - 108 },
          zIndex: newZ,
        };
      }),
      activeWindowId: id,
      highestZIndex: newZ,
    });
  },

  focusWindow: (id: string) => {
    const { windows, highestZIndex, activeWindowId } = get();
    if (activeWindowId === id) return;
    const newZ = highestZIndex + 1;
    set({
      windows: windows.map((w) => (w.id === id ? { ...w, isMinimized: false, zIndex: newZ } : w)),
      activeWindowId: id,
      highestZIndex: newZ,
    });
  },

  updatePosition: (id: string, pos: { x: number; y: number }) => {
    set((state) => ({
      windows: state.windows.map((w) => (w.id === id ? { ...w, position: pos } : w)),
    }));
  },

  updateSize: (id: string, size: { width: number; height: number }) => {
    set((state) => ({
      windows: state.windows.map((w) => (w.id === id ? { ...w, size } : w)),
    }));
  },

  updateWindowApp: (id: string, appId: string) => {
    const appDef = APPS.find((a) => a.id === appId);
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id
          ? {
              ...w,
              appId,
              title: appDef?.name || appId.charAt(0).toUpperCase() + appId.slice(1),
            }
          : w
      ),
      activeWindowId: id,
    }));
  },

  unlockPhone: () => set({ isLocked: false }),
  lockPhone: () => {}, // Lock screen feature disabled
  toggleFlashlight: () => set((state) => ({ isFlashlightOn: !state.isFlashlightOn })),
  toggleLauncher: (open) => set((state) => ({ isLauncherOpen: open !== undefined ? open : !state.isLauncherOpen })),
  toggleSearch: (open) => set((state) => ({ isSearchOpen: open !== undefined ? open : !state.isSearchOpen })),
  toggleNotificationShade: (open) => set((state) => ({ isNotificationShadeOpen: open !== undefined ? open : !state.isNotificationShadeOpen })),
  toggleQuickSettings: (open) => set((state) => ({ isQuickSettingsOpen: open !== undefined ? open : !state.isQuickSettingsOpen })),
  toggleWallpaperPicker: (open) => set((state) => ({ isWallpaperPickerOpen: open !== undefined ? open : !state.isWallpaperPickerOpen })),

  addWidget: (newWidget) => {
    const widget: WidgetItem = {
      ...newWidget,
      id: `w-${Date.now()}`,
    };
    const next = [...get().widgets, widget];
    try {
      localStorage.setItem('rasfalz_os_widgets', JSON.stringify(next));
    } catch (e) {
      console.error(e);
    }
    set({ widgets: next });
  },

  removeWidget: (id: string) => {
    const next = get().widgets.filter((w) => w.id !== id);
    try {
      localStorage.setItem('rasfalz_os_widgets', JSON.stringify(next));
    } catch (e) {
      console.error(e);
    }
    set({ widgets: next });
  },

  toggleWidget: (id: string) => {
    const next = get().widgets.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w));
    try {
      localStorage.setItem('rasfalz_os_widgets', JSON.stringify(next));
    } catch (e) {
      console.error(e);
    }
    set({ widgets: next });
  },
}));
