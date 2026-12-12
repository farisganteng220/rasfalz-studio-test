import { create } from 'zustand';

interface HistoryStack {
  past: string[];
  current: string;
  future: string[];
}

export type LocationModalType = 'recents' | 'shared' | 'cloud-drive' | 'contact-airdrop' | null;

interface SidebarStoreState {
  // Width persisted per app
  sidebarWidths: Record<string, number>;
  // Collapsed to 64px icon rail
  isCollapsed: boolean;
  // Tablet overlay drawer state
  isOverlayOpen: boolean;
  // Collapsible section headers state
  collapsedSections: Record<string, boolean>;
  // Multi-select active tags
  activeTags: string[];
  // Navigation history stacks per app
  navHistory: Record<string, HistoryStack>;
  // Active contextual item ID per app
  activeContextualItem: Record<string, string>;
  // Toolbar view toggle
  viewMode: 'grid' | 'list';
  // Search query in toolbar
  searchQuery: string;
  // Active location action modal
  activeLocationModal: LocationModalType;
  // List of recent visits for Recents modal
  recentVisits: { appId: string; title: string; timestamp: number }[];

  // Actions
  setWidth: (appId: string, width: number) => void;
  resetWidth: (appId: string) => void;
  getWidth: (appId: string) => number;
  toggleCollapsed: (force?: boolean) => void;
  setOverlayOpen: (open: boolean) => void;
  toggleSection: (sectionId: string) => void;
  isSectionCollapsed: (sectionId: string) => boolean;
  toggleTag: (tagId: string) => void;
  clearTags: () => void;
  isTagActive: (tagId: string) => boolean;
  setActiveContextual: (appId: string, itemId: string) => void;
  pushHistory: (appId: string, target: string) => void;
  goBack: (appId: string) => string | null;
  goForward: (appId: string) => string | null;
  canGoBack: (appId: string) => boolean;
  canGoForward: (appId: string) => boolean;
  setViewMode: (mode: 'grid' | 'list') => void;
  setSearchQuery: (query: string) => void;
  setActiveLocationModal: (modal: LocationModalType) => void;
  addRecentVisit: (appId: string, title: string) => void;
}

const WIDTH_STORAGE_KEY = 'rasfalz_sidebar_widths';
const SECTIONS_STORAGE_KEY = 'rasfalz_sidebar_sections';

const loadSavedWidths = (): Record<string, number> => {
  try {
    const saved = localStorage.getItem(WIDTH_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Failed to load sidebar widths', e);
  }
  return {};
};

const loadSavedSections = (): Record<string, boolean> => {
  try {
    const saved = localStorage.getItem(SECTIONS_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Failed to load collapsed sections', e);
  }
  return {};
};

export const useSidebarStore = create<SidebarStoreState>((set, get) => ({
  sidebarWidths: loadSavedWidths(),
  isCollapsed: false,
  isOverlayOpen: false,
  collapsedSections: loadSavedSections(),
  activeTags: [],
  navHistory: {},
  activeContextualItem: {},
  viewMode: 'grid',
  searchQuery: '',
  activeLocationModal: null,
  recentVisits: [
    { appId: 'portfolio', title: 'Portfolio Showcase', timestamp: Date.now() - 3600000 },
    { appId: 'camera', title: 'Camera & Gallery', timestamp: Date.now() - 7200000 },
    { appId: 'music', title: 'Music Player', timestamp: Date.now() - 10800000 },
    { appId: 'news', title: 'News & Journal', timestamp: Date.now() - 14400000 },
  ],

  setWidth: (appId: string, width: number) => {
    const clamped = Math.min(320, Math.max(180, Math.round(width)));
    const updated = { ...get().sidebarWidths, [appId]: clamped };
    try {
      localStorage.setItem(WIDTH_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    set({ sidebarWidths: updated });
  },

  resetWidth: (appId: string) => {
    const isTablet = typeof window !== 'undefined' && window.innerWidth < 1024;
    const defaultW = isTablet ? 200 : 240;
    const updated = { ...get().sidebarWidths, [appId]: defaultW };
    try {
      localStorage.setItem(WIDTH_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    set({ sidebarWidths: updated });
  },

  getWidth: (appId: string) => {
    const isTablet = typeof window !== 'undefined' && window.innerWidth < 1024;
    const fallback = isTablet ? 200 : 240;
    return get().sidebarWidths[appId] || fallback;
  },

  toggleCollapsed: (force?: boolean) => {
    set((state) => ({
      isCollapsed: force !== undefined ? force : !state.isCollapsed,
      isOverlayOpen: false,
    }));
  },

  setOverlayOpen: (open: boolean) => {
    set({ isOverlayOpen: open });
  },

  toggleSection: (sectionId: string) => {
    const current = get().collapsedSections[sectionId] || false;
    const updated = { ...get().collapsedSections, [sectionId]: !current };
    try {
      localStorage.setItem(SECTIONS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    set({ collapsedSections: updated });
  },

  isSectionCollapsed: (sectionId: string) => {
    return !!get().collapsedSections[sectionId];
  },

  toggleTag: (tagId: string) => {
    set((state) => {
      const exists = state.activeTags.includes(tagId);
      return {
        activeTags: exists
          ? state.activeTags.filter((t) => t !== tagId)
          : [...state.activeTags, tagId],
      };
    });
  },

  clearTags: () => set({ activeTags: [] }),

  isTagActive: (tagId: string) => {
    return get().activeTags.includes(tagId);
  },

  setActiveContextual: (appId: string, itemId: string) => {
    set((state) => ({
      activeContextualItem: {
        ...state.activeContextualItem,
        [appId]: itemId,
      },
    }));
  },

  pushHistory: (appId: string, target: string) => {
    const currentStack = get().navHistory[appId] || { past: [], current: target, future: [] };
    if (currentStack.current === target) return;

    set((state) => ({
      navHistory: {
        ...state.navHistory,
        [appId]: {
          past: [...currentStack.past, currentStack.current],
          current: target,
          future: [],
        },
      },
    }));
  },

  goBack: (appId: string) => {
    const stack = get().navHistory[appId];
    if (!stack || stack.past.length === 0) return null;

    const previous = stack.past[stack.past.length - 1];
    const newPast = stack.past.slice(0, -1);

    set((state) => ({
      navHistory: {
        ...state.navHistory,
        [appId]: {
          past: newPast,
          current: previous,
          future: [stack.current, ...stack.future],
        },
      },
    }));

    return previous;
  },

  goForward: (appId: string) => {
    const stack = get().navHistory[appId];
    if (!stack || stack.future.length === 0) return null;

    const next = stack.future[0];
    const newFuture = stack.future.slice(1);

    set((state) => ({
      navHistory: {
        ...state.navHistory,
        [appId]: {
          past: [...stack.past, stack.current],
          current: next,
          future: newFuture,
        },
      },
    }));

    return next;
  },

  canGoBack: (appId: string) => {
    const stack = get().navHistory[appId];
    return !!(stack && stack.past.length > 0);
  },

  canGoForward: (appId: string) => {
    const stack = get().navHistory[appId];
    return !!(stack && stack.future.length > 0);
  },

  setViewMode: (viewMode: 'grid' | 'list') => set({ viewMode }),

  setSearchQuery: (searchQuery: string) => set({ searchQuery }),

  setActiveLocationModal: (activeLocationModal: LocationModalType) => set({ activeLocationModal }),

  addRecentVisit: (appId: string, title: string) => {
    set((state) => {
      const filtered = state.recentVisits.filter((v) => v.appId !== appId);
      return {
        recentVisits: [{ appId, title, timestamp: Date.now() }, ...filtered].slice(0, 8),
      };
    });
  },
}));
