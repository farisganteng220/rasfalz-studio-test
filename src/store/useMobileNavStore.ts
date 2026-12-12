import { create } from 'zustand';

export interface MobileNavItem {
  id: string;
  label: string;
  active?: boolean;
  link?: string;
  onClick?: () => void;
}

interface MobileNavState {
  currentAppId: string | null;
  appTitle: string;
  appCategory: string;
  tabs: MobileNavItem[];
  isMenuOpen: boolean;
  setAppMeta: (meta: { appId?: string; title?: string; category?: string }) => void;
  setTabs: (tabs: MobileNavItem[]) => void;
  clearTabs: () => void;
  setMenuOpen: (open: boolean) => void;
  toggleMenu: () => void;
}

export const useMobileNavStore = create<MobileNavState>((set) => ({
  currentAppId: null,
  appTitle: '',
  appCategory: '',
  tabs: [],
  isMenuOpen: false,
  setAppMeta: (meta) =>
    set((state) => ({
      currentAppId: meta.appId !== undefined ? meta.appId : state.currentAppId,
      appTitle: meta.title !== undefined ? meta.title : state.appTitle,
      appCategory: meta.category !== undefined ? meta.category : state.appCategory,
    })),
  setTabs: (tabs) => set({ tabs }),
  clearTabs: () => set({ tabs: [] }),
  setMenuOpen: (open) => set({ isMenuOpen: open }),
  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
}));
