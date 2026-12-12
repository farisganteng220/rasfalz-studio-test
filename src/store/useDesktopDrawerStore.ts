import { create } from 'zustand';

export interface FolderDefinition {
  id: string;
  name: string;
  appIds: string[];
}

export interface DesktopDrawerState {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggleOpen: () => void;

  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;

  viewMode: 'all' | 'groups';
  setViewMode: (mode: 'all' | 'groups') => void;

  isEditMode: boolean;
  setEditMode: (edit: boolean) => void;

  searchQuery: string;
  setSearchQuery: (query: string) => void;

  activeFolderId: string | null;
  setActiveFolderId: (id: string | null) => void;

  folders: Record<string, FolderDefinition>;
  updateFolderName: (folderId: string, name: string) => void;
  addAppToFolder: (folderId: string, appId: string) => void;
  removeAppFromFolder: (folderId: string, appId: string) => void;

  page1Order: string[];
  setPage1Order: (order: string[]) => void;

  hiddenAppIds: string[];
  hideApp: (appId: string) => void;
  restoreApps: () => void;
}

const STORAGE_KEY_FOLDERS = 'rasfalz_desktop_drawer_folders';
const STORAGE_KEY_PAGE1_ORDER = 'rasfalz_desktop_drawer_page1_order';
const STORAGE_KEY_VIEW_MODE = 'rasfalz_desktop_drawer_view_mode';

const DEFAULT_FOLDERS: Record<string, FolderDefinition> = {
  me: { id: 'me', name: 'ME', appIds: ['profile'] },
  work: { id: 'work', name: 'WORK', appIds: ['portfolio', 'identity'] },
  create: { id: 'create', name: 'CREATE', appIds: ['camera'] },
  media: { id: 'media', name: 'MEDIA', appIds: ['music', 'news'] },
  connect: { id: 'connect', name: 'CONNECT', appIds: ['social', 'community'] },
  commerce: { id: 'commerce', name: 'COMMERCE', appIds: ['shop', 'donation'] },
  system: { id: 'system', name: 'SYSTEM', appIds: ['accessibility'] },
};

// Default Page 1 includes all 11 apps plus the 7 Launchpad folders
const DEFAULT_PAGE1_ORDER: string[] = [
  'profile',
  'portfolio',
  'camera',
  'music',
  'social',
  'news',
  'community',
  'shop',
  'donation',
  'identity',
  'accessibility',
  'folder:me',
  'folder:work',
  'folder:create',
  'folder:media',
  'folder:connect',
  'folder:commerce',
  'folder:system',
];

const getStoredFolders = (): Record<string, FolderDefinition> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FOLDERS);
    if (raw) return JSON.parse(raw);
  } catch {}
  return DEFAULT_FOLDERS;
};

const getStoredPage1Order = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PAGE1_ORDER);
    if (raw) return JSON.parse(raw);
  } catch {}
  return DEFAULT_PAGE1_ORDER;
};

const getStoredViewMode = (): 'all' | 'groups' => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VIEW_MODE);
    if (raw === 'all' || raw === 'groups') return raw;
  } catch {}
  return 'all';
};

export const useDesktopDrawerStore = create<DesktopDrawerState>((set) => ({
  isOpen: false,
  setIsOpen: (open) => set({ isOpen: open }),
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),

  currentPage: 0,
  setCurrentPage: (page) => set({ currentPage: Math.max(0, Math.min(page, 1)) }),
  totalPages: 2,

  viewMode: getStoredViewMode(),
  setViewMode: (mode) => {
    try {
      localStorage.setItem(STORAGE_KEY_VIEW_MODE, mode);
    } catch {}
    set({ viewMode: mode });
  },

  isEditMode: false,
  setEditMode: (edit) => set({ isEditMode: edit }),

  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  activeFolderId: null,
  setActiveFolderId: (id) => set({ activeFolderId: id }),

  folders: getStoredFolders(),
  updateFolderName: (folderId, name) => {
    set((state) => {
      const folder = state.folders[folderId];
      if (!folder) return state;
      const updated = {
        ...state.folders,
        [folderId]: { ...folder, name },
      };
      try {
        localStorage.setItem(STORAGE_KEY_FOLDERS, JSON.stringify(updated));
      } catch {}
      return { folders: updated };
    });
  },

  addAppToFolder: (folderId, appId) => {
    set((state) => {
      const folder = state.folders[folderId];
      if (!folder || folder.appIds.includes(appId)) return state;
      const updated = {
        ...state.folders,
        [folderId]: { ...folder, appIds: [...folder.appIds, appId] },
      };
      try {
        localStorage.setItem(STORAGE_KEY_FOLDERS, JSON.stringify(updated));
      } catch {}
      return { folders: updated };
    });
  },

  removeAppFromFolder: (folderId, appId) => {
    set((state) => {
      const folder = state.folders[folderId];
      if (!folder) return state;
      const updated = {
        ...state.folders,
        [folderId]: {
          ...folder,
          appIds: folder.appIds.filter((id) => id !== appId),
        },
      };
      try {
        localStorage.setItem(STORAGE_KEY_FOLDERS, JSON.stringify(updated));
      } catch {}
      return { folders: updated };
    });
  },

  page1Order: getStoredPage1Order(),
  setPage1Order: (order) => {
    try {
      localStorage.setItem(STORAGE_KEY_PAGE1_ORDER, JSON.stringify(order));
    } catch {}
    set({ page1Order: order });
  },

  hiddenAppIds: [],
  hideApp: (appId) => {
    set((state) => ({
      hiddenAppIds: [...state.hiddenAppIds, appId],
    }));
  },
  restoreApps: () => set({ hiddenAppIds: [] }),
}));
