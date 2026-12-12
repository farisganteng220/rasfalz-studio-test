import { create } from 'zustand';

export interface MobileDrawerState {
  // Drawer visibility
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;

  // Tabs: 'groups' or 'az'
  activeTab: 'groups' | 'az';
  setActiveTab: (tab: 'groups' | 'az') => void;

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Recents (top 5 apps)
  recents: string[];
  addRecent: (appId: string) => void;

  // Collapsed Groups
  collapsedGroups: Record<string, boolean>;
  toggleGroupCollapse: (groupKey: string) => void;

  // Group Edit Mode
  isGroupEditMode: boolean;
  setGroupEditMode: (edit: boolean) => void;
  groupCustomOrder: string[];
  setGroupCustomOrder: (order: string[]) => void;
  groupTitles: Record<string, string>;
  updateGroupTitle: (key: string, title: string) => void;

  // Themed Icons Mode
  themedIcons: boolean;
  setThemedIcons: (val: boolean) => void;

  // Scroll Position Persistence
  scrollPosition: number;
  setScrollPosition: (pos: number) => void;
}

const STORAGE_RECENTS = 'rasfalz_mobile_drawer_recents';
const STORAGE_TAB = 'rasfalz_mobile_drawer_tab';
const STORAGE_COLLAPSED = 'rasfalz_mobile_drawer_collapsed';
const STORAGE_THEMED = 'rasfalz_mobile_drawer_themed_icons';
const STORAGE_GROUP_ORDER = 'rasfalz_mobile_drawer_group_order';
const STORAGE_GROUP_TITLES = 'rasfalz_mobile_drawer_group_titles';

const DEFAULT_RECENTS = ['portfolio', 'profile', 'camera', 'music', 'social'];
const DEFAULT_GROUP_ORDER = ['ME', 'WORK', 'CREATE', 'MEDIA', 'CONNECT', 'COMMERCE', 'SYSTEM'];

const getStoredRecents = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_RECENTS);
    if (raw) return JSON.parse(raw);
  } catch {}
  return DEFAULT_RECENTS;
};

const getStoredTab = (): 'groups' | 'az' => {
  try {
    const raw = localStorage.getItem(STORAGE_TAB);
    if (raw === 'groups' || raw === 'az') return raw;
  } catch {}
  return 'groups';
};

const getStoredCollapsed = (): Record<string, boolean> => {
  try {
    const raw = localStorage.getItem(STORAGE_COLLAPSED);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
};

const getStoredThemed = (): boolean => {
  try {
    const raw = localStorage.getItem(STORAGE_THEMED);
    if (raw) return JSON.parse(raw);
  } catch {}
  return false;
};

const getStoredGroupOrder = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_GROUP_ORDER);
    if (raw) return JSON.parse(raw);
  } catch {}
  return DEFAULT_GROUP_ORDER;
};

const getStoredGroupTitles = (): Record<string, string> => {
  try {
    const raw = localStorage.getItem(STORAGE_GROUP_TITLES);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    ME: 'ME',
    WORK: 'WORK',
    CREATE: 'CREATE',
    MEDIA: 'MEDIA',
    CONNECT: 'CONNECT',
    COMMERCE: 'COMMERCE',
    SYSTEM: 'SYSTEM',
  };
};

export const useMobileDrawerStore = create<MobileDrawerState>((set) => ({
  isOpen: false,
  setIsOpen: (open) => set({ isOpen: open }),

  activeTab: getStoredTab(),
  setActiveTab: (tab) => {
    try {
      localStorage.setItem(STORAGE_TAB, tab);
    } catch {}
    set({ activeTab: tab });
  },

  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  recents: getStoredRecents(),
  addRecent: (appId) => {
    set((state) => {
      const filtered = state.recents.filter((id) => id !== appId);
      const updated = [appId, ...filtered].slice(0, 5);
      try {
        localStorage.setItem(STORAGE_RECENTS, JSON.stringify(updated));
      } catch {}
      return { recents: updated };
    });
  },

  collapsedGroups: getStoredCollapsed(),
  toggleGroupCollapse: (groupKey) => {
    set((state) => {
      const updated = {
        ...state.collapsedGroups,
        [groupKey]: !state.collapsedGroups[groupKey],
      };
      try {
        localStorage.setItem(STORAGE_COLLAPSED, JSON.stringify(updated));
      } catch {}
      return { collapsedGroups: updated };
    });
  },

  isGroupEditMode: false,
  setGroupEditMode: (edit) => set({ isGroupEditMode: edit }),

  groupCustomOrder: getStoredGroupOrder(),
  setGroupCustomOrder: (order) => {
    try {
      localStorage.setItem(STORAGE_GROUP_ORDER, JSON.stringify(order));
    } catch {}
    set({ groupCustomOrder: order });
  },

  groupTitles: getStoredGroupTitles(),
  updateGroupTitle: (key, title) => {
    set((state) => {
      const updated = { ...state.groupTitles, [key]: title };
      try {
        localStorage.setItem(STORAGE_GROUP_TITLES, JSON.stringify(updated));
      } catch {}
      return { groupTitles: updated };
    });
  },

  themedIcons: getStoredThemed(),
  setThemedIcons: (val) => {
    try {
      localStorage.setItem(STORAGE_THEMED, JSON.stringify(val));
    } catch {}
    set({ themedIcons: val });
  },

  scrollPosition: 0,
  setScrollPosition: (pos) => set({ scrollPosition: pos }),
}));
