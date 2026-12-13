import { create } from 'zustand';
import { hasSupabase, selectContent } from '../lib/supabaseContent';

export type NotificationCategory = 'announcement' | 'promo' | 'news';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  /** Optional destination app; notifications can also be purely informational. */
  appId?: string;
  createdAt: string;
}

const STORAGE_KEY = 'rasfalz_os_notifications';
const DISMISSED_KEY = 'rasfalz_os_notifications_dismissed';

/** When set (e.g. https://api.example.com), notifications come from the shared server. */
const API_BASE = ((import.meta.env.VITE_NOTIFICATIONS_API as string | undefined) || '')
  .trim()
  .replace(/\/+$/, '');

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'seed-v2-announcement',
    category: 'announcement',
    title: 'Redesain V2.0 Telah Hadir',
    message: 'Antarmuka Rasfalz Studio kini lebih tenang, minimalis, dan fokus pada karya.',
    appId: 'profile',
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'seed-aetheria-news',
    category: 'news',
    title: 'Studi Kasus Aetheria Dipublikasikan',
    message: 'Rincian design system Aetheria kini tersedia untuk diinspeksi.',
    appId: 'portfolio',
    createdAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'seed-neo-tokyo-promo',
    category: 'promo',
    title: 'Promo Neo-Tokyo UI Kit',
    message: 'Diskon 20% untuk lisensi komersial aset Neo-Tokyo edisi terbatas.',
    appId: 'shop',
    createdAt: '2026-12-10T08:00:00.000Z',
  },
];

const readStoredNotifications = (): AppNotification[] => {
  if (typeof window === 'undefined') return DEFAULT_NOTIFICATIONS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_NOTIFICATIONS));
      return DEFAULT_NOTIFICATIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AppNotification[]) : DEFAULT_NOTIFICATIONS;
  } catch {
    return DEFAULT_NOTIFICATIONS;
  }
};

const readDismissedIds = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(DISMISSED_KEY) || '[]');
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
};

const persistNotifications = (notifications: AppNotification[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  } catch {
    /* storage unavailable – keep in-memory state */
  }
};

const persistDismissed = (dismissedIds: string[]) => {
  try {
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(dismissedIds));
  } catch {
    /* storage unavailable – keep in-memory state */
  }
};

export type NotificationDraft = Omit<AppNotification, 'id' | 'createdAt'>;

const VALID_CATEGORIES: NotificationCategory[] = ['announcement', 'promo', 'news'];

const isAppNotification = (value: unknown): value is AppNotification => {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.message === 'string' &&
    typeof item.createdAt === 'string' &&
    VALID_CATEGORIES.includes(item.category as NotificationCategory)
  );
};

interface NotificationStore {
  notifications: AppNotification[];
  dismissedIds: string[];
  isManagerOpen: boolean;
  /** True when a shared API is configured; local editing is then disabled. */
  isServerMode: boolean;

  hydrateFromServer: () => Promise<void>;
  addNotification: (draft: NotificationDraft) => void;
  updateNotification: (id: string, draft: NotificationDraft) => void;
  removeNotification: (id: string) => void;

  dismiss: (id: string) => void;
  dismissAll: () => void;

  openManager: () => void;
  closeManager: () => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: readStoredNotifications(),
  dismissedIds: readDismissedIds(),
  isManagerOpen: false,
  isServerMode: Boolean(API_BASE) || hasSupabase,

  hydrateFromServer: async () => {
    let items: unknown[] = [];

    // Supabase dulu, lalu bot API sebagai cadangan.
    if (hasSupabase) items = await selectContent('notifications');

    if (!items.length && API_BASE) {
      try {
        const response = await fetch(`${API_BASE}/api/notifications?_=${Date.now()}`, {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        if (response.ok) {
          const payload = await response.json();
          const list = Array.isArray(payload) ? payload : payload?.notifications;
          if (Array.isArray(list)) items = list;
        }
      } catch {
        /* offline / unreachable – keep local fallback */
      }
    }

    if (!items.length) return;
    const notifications = items
      .filter(isAppNotification)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    set({ notifications });
  },

  addNotification: (draft) =>
    set((state) => {
      const notification: AppNotification = {
        ...draft,
        id: `notif-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      const notifications = [notification, ...state.notifications].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      persistNotifications(notifications);
      return { notifications };
    }),

  updateNotification: (id, draft) =>
    set((state) => {
      const notifications = state.notifications.map((item) =>
        item.id === id ? { ...item, ...draft } : item
      );
      // Editing a notification makes it visible again to everyone.
      const dismissedIds = state.dismissedIds.filter((dismissed) => dismissed !== id);
      persistNotifications(notifications);
      persistDismissed(dismissedIds);
      return { notifications, dismissedIds };
    }),

  removeNotification: (id) =>
    set((state) => {
      const notifications = state.notifications.filter((item) => item.id !== id);
      const dismissedIds = state.dismissedIds.filter((dismissed) => dismissed !== id);
      persistNotifications(notifications);
      persistDismissed(dismissedIds);
      return { notifications, dismissedIds };
    }),

  dismiss: (id) =>
    set((state) => {
      const dismissedIds = state.dismissedIds.includes(id)
        ? state.dismissedIds
        : [...state.dismissedIds, id];
      persistDismissed(dismissedIds);
      return { dismissedIds };
    }),

  dismissAll: () =>
    set((state) => {
      const dismissedIds = Array.from(
        new Set([...state.dismissedIds, ...state.notifications.map((item) => item.id)])
      );
      persistDismissed(dismissedIds);
      return { dismissedIds };
    }),

  openManager: () => set({ isManagerOpen: true }),
  closeManager: () => set({ isManagerOpen: false }),
}));

export default useNotificationStore;
