import { create } from 'zustand';

export interface DeviceStoreState {
  // Lock screen
  isLocked: boolean;
  unlock: () => void;
  lock: () => void;

  // Drawer & Shade
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  isNotificationShadeOpen: boolean;
  setNotificationShadeOpen: (open: boolean) => void;

  // Toggles & Controls
  masterVolume: number; // 0 to 1
  setMasterVolume: (val: number) => void;
  isWifiOn: boolean;
  toggleWifi: () => void;
  isAirplaneMode: boolean;
  toggleAirplaneMode: () => void;
  isBluetoothOn: boolean;
  toggleBluetooth: () => void;
  isDataActive: boolean;
  toggleData: () => void;
  brightness: number; // 0 to 1
  setBrightness: (val: number) => void;

  // System & Real Hardware Telemetry
  batteryLevel: number;
  isBatteryCharging: boolean;
  isBatterySupported: boolean;
  isOnline: boolean;
  networkType: 'wifi' | 'cellular' | 'ethernet' | 'offline' | 'unknown';
  effectiveConnectionType: '5g' | '4g' | '3g' | '2g' | 'offline';
  deviceType: 'mobile' | 'tablet' | 'desktop';
  deviceName: string;
  networkSpeed: string;
  updateNetworkSpeed: () => void;
  weatherTemp: number;
  weatherCondition: string;
  weatherHumidity: number;

  // Wallpaper ('default' = the built-in Nothing pattern)
  wallpaper: string;
  setWallpaper: (wp: string) => void;
  resetWallpaper: () => void;
  isWallpaperSheetOpen: boolean;
  setWallpaperSheetOpen: (open: boolean) => void;

  // UI Edit Mode (Wiggle)
  isEditMode: boolean;
  setEditMode: (edit: boolean) => void;

  // DND & Glyphs features
  isDndActive: boolean;
  toggleDnd: () => void;
  isGlyphLightsActive: boolean;
  toggleGlyphLights: () => void;

  // Sheets
  isStatsSheetOpen: boolean;
  setStatsSheetOpen: (open: boolean) => void;
  isWeatherSheetOpen: boolean;
  setWeatherSheetOpen: (open: boolean) => void;
  isGlyphStatusOpen: boolean;
  setGlyphStatusOpen: (open: boolean) => void;
  isCalendarSheetOpen: boolean;
  setCalendarSheetOpen: (open: boolean) => void;
  isWorldClockSheetOpen: boolean;
  setWorldClockSheetOpen: (open: boolean) => void;

  // Mobile home page index (0 = page 1, 1 = page 2)
  activeHomePage: number;
  setActiveHomePage: (page: number) => void;

  // Audio / Haptic Click
  playHapticClick: () => void;
}

// Mobile wallpaper persistence
export const MOBILE_DEFAULT_WALLPAPER = 'default';
export const MOBILE_WALLPAPER_KEY = 'rasfalz_mobile_wallpaper';

const readMobileWallpaper = (): string => {
  try {
    return localStorage.getItem(MOBILE_WALLPAPER_KEY) || MOBILE_DEFAULT_WALLPAPER;
  } catch {
    return MOBILE_DEFAULT_WALLPAPER;
  }
};

const writeMobileWallpaper = (wp: string) => {
  try {
    localStorage.setItem(MOBILE_WALLPAPER_KEY, wp);
  } catch {
    // Storage blocked
  }
};

// Web Audio subtle mechanical click - disabled per user request
export const triggerMechanicalClick = () => {
  // Silent - click sound effects and vibration disabled
};

if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
  try {
    (navigator as unknown as { vibrate: (pattern: unknown) => boolean }).vibrate = () => false;
  } catch {
    // Read-only or blocked
  }
}

export const useDeviceStore = create<DeviceStoreState>((set, get) => ({
  isLocked: false,
  unlock: () => {
    triggerMechanicalClick();
    set({ isLocked: false });
  },
  lock: () => {
    // Lock screen disabled
  },

  isDrawerOpen: false,
  setDrawerOpen: (open) => {
    triggerMechanicalClick();
    set({ isDrawerOpen: open });
  },

  isNotificationShadeOpen: false,
  setNotificationShadeOpen: (open) => {
    triggerMechanicalClick();
    set({ isNotificationShadeOpen: open });
  },

  masterVolume: 0.75,
  setMasterVolume: (val) => set({ masterVolume: Math.max(0, Math.min(1, val)) }),

  isWifiOn: true,
  toggleWifi: () => {
    triggerMechanicalClick();
    set((state) => ({ isWifiOn: !state.isWifiOn }));
  },

  isAirplaneMode: false,
  toggleAirplaneMode: () => {
    triggerMechanicalClick();
    set((state) => ({ isAirplaneMode: !state.isAirplaneMode }));
  },

  isBluetoothOn: true,
  toggleBluetooth: () => {
    triggerMechanicalClick();
    set((state) => ({ isBluetoothOn: !state.isBluetoothOn }));
  },

  isDataActive: true,
  toggleData: () => {
    triggerMechanicalClick();
    set((state) => ({ isDataActive: !state.isDataActive }));
  },

  brightness: 0.9,
  setBrightness: (val) => set({ brightness: Math.max(0.2, Math.min(1, val)) }),

  batteryLevel: 85,
  isBatteryCharging: false,
  isBatterySupported: false,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
  networkType: 'wifi',
  effectiveConnectionType: '5g',
  deviceType: typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop',
  deviceName: 'Device',
  networkSpeed: '1.18KB/S',
  updateNetworkSpeed: () => {
    const speeds = ['1.18KB/S', '0.94KB/S', '2.40KB/S', '1.65KB/S', '3.12KB/S', '0.82KB/S'];
    const random = speeds[Math.floor(Math.random() * speeds.length)];
    set({ networkSpeed: random });
  },

  weatherTemp: 28,
  weatherCondition: 'MCLOUDY',
  weatherHumidity: 86,

  wallpaper: readMobileWallpaper(),
  setWallpaper: (wp) => {
    writeMobileWallpaper(wp);
    set({ wallpaper: wp });
  },
  resetWallpaper: () => {
    writeMobileWallpaper(MOBILE_DEFAULT_WALLPAPER);
    set({ wallpaper: MOBILE_DEFAULT_WALLPAPER });
  },
  isWallpaperSheetOpen: false,
  setWallpaperSheetOpen: (open) => set({ isWallpaperSheetOpen: open }),

  isEditMode: false,
  setEditMode: (edit) => {
    triggerMechanicalClick();
    set({ isEditMode: edit });
  },

  isDndActive: false,
  toggleDnd: () => {
    triggerMechanicalClick();
    set((state) => ({ isDndActive: !state.isDndActive }));
  },

  isGlyphLightsActive: false,
  toggleGlyphLights: () => {
    triggerMechanicalClick();
    set((state) => ({ isGlyphLightsActive: !state.isGlyphLightsActive }));
  },

  isStatsSheetOpen: false,
  setStatsSheetOpen: (open) => set({ isStatsSheetOpen: open }),

  isWeatherSheetOpen: false,
  setWeatherSheetOpen: (open) => set({ isWeatherSheetOpen: open }),

  isGlyphStatusOpen: false,
  setGlyphStatusOpen: (open) => set({ isGlyphStatusOpen: open }),

  isCalendarSheetOpen: false,
  setCalendarSheetOpen: (open) => set({ isCalendarSheetOpen: open }),

  isWorldClockSheetOpen: false,
  setWorldClockSheetOpen: (open) => set({ isWorldClockSheetOpen: open }),

  activeHomePage: 0,
  setActiveHomePage: (page) => set({ activeHomePage: page }),

  playHapticClick: () => triggerMechanicalClick(),
}));

// Hardware & device detection helpers
const getInitialDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent;
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) return 'tablet';
  if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|(hpw|web)OS|Opera M(obi|ini)/i.test(ua) || window.innerWidth < 768) {
    return 'mobile';
  }
  if (window.innerWidth < 1024) return 'tablet';
  return 'desktop';
};

const getInitialDeviceName = (): string => {
  if (typeof navigator === 'undefined') return 'Desktop';
  const ua = navigator.userAgent;
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) return 'Android';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
  if (/Windows/i.test(ua)) return 'Windows PC';
  if (/Linux/i.test(ua)) return 'Linux PC';
  return 'Device';
};

// Telemetry synchronizer with hardware APIs
export const setupDeviceTelemetry = () => {
  if (typeof window === 'undefined') return () => {};

  // 1. Detect device & connection
  const updateNetworkState = () => {
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
    let netType: DeviceStoreState['networkType'] = isOnline ? 'wifi' : 'offline';
    let effType: DeviceStoreState['effectiveConnectionType'] = isOnline ? '5g' : 'offline';
    const devType = getInitialDeviceType();
    const devName = getInitialDeviceName();

    const nav = navigator as unknown as {
      connection?: {
        type?: string;
        effectiveType?: string;
        downlink?: number;
      };
      mozConnection?: {
        type?: string;
        effectiveType?: string;
        downlink?: number;
      };
      webkitConnection?: {
        type?: string;
        effectiveType?: string;
        downlink?: number;
      };
    };
    const conn = nav.connection || nav.mozConnection || nav.webkitConnection;

    if (!isOnline) {
      netType = 'offline';
      effType = 'offline';
    } else if (conn) {
      const rawType = (conn.type || '').toLowerCase();
      if (rawType === 'cellular') {
        netType = 'cellular';
      } else if (rawType === 'ethernet') {
        netType = 'ethernet';
      } else if (rawType === 'wifi') {
        netType = 'wifi';
      } else {
        netType = devType === 'mobile' ? 'cellular' : 'wifi';
      }

      const eff = (conn.effectiveType || '').toLowerCase();
      if (eff === 'slow-2g' || eff === '2g') effType = '2g';
      else if (eff === '3g') effType = '3g';
      else if (eff === '4g') {
        effType = (conn.downlink && conn.downlink >= 15) ? '5g' : '4g';
      }
    } else {
      netType = devType === 'mobile' ? 'cellular' : 'wifi';
      effType = '5g';
    }

    useDeviceStore.setState({
      isOnline,
      networkType: netType,
      effectiveConnectionType: effType,
      deviceType: devType,
      deviceName: devName,
    });
  };

  // 2. Battery listeners
  const setupBatteryListeners = () => {
    const nav = navigator as unknown as {
      getBattery?: () => Promise<{
        charging: boolean;
        level: number;
        addEventListener: (event: string, fn: () => void) => void;
        removeEventListener?: (event: string, fn: () => void) => void;
      }>;
    };

    if (typeof nav.getBattery === 'function') {
      nav.getBattery()
        .then((battery) => {
          const syncBattery = () => {
            const level = Math.round(battery.level * 100);
            useDeviceStore.setState({
              batteryLevel: level,
              isBatteryCharging: Boolean(battery.charging),
              isBatterySupported: true,
            });
          };

          syncBattery();
          battery.addEventListener('levelchange', syncBattery);
          battery.addEventListener('chargingchange', syncBattery);
        })
        .catch(() => {
          const isMobile = getInitialDeviceType() === 'mobile';
          useDeviceStore.setState({
            batteryLevel: isMobile ? 85 : 100,
            isBatteryCharging: !isMobile,
            isBatterySupported: false,
          });
        });
    } else {
      const isMobile = getInitialDeviceType() === 'mobile';
      useDeviceStore.setState({
        batteryLevel: isMobile ? 85 : 100,
        isBatteryCharging: !isMobile,
        isBatterySupported: false,
      });
    }
  };

  updateNetworkState();
  setupBatteryListeners();

  window.addEventListener('online', updateNetworkState);
  window.addEventListener('offline', updateNetworkState);
  window.addEventListener('resize', updateNetworkState);

  const nav = navigator as unknown as {
    connection?: {
      addEventListener?: (event: string, fn: () => void) => void;
      removeEventListener?: (event: string, fn: () => void) => void;
    };
  };
  if (nav.connection?.addEventListener) {
    nav.connection.addEventListener('change', updateNetworkState);
  }

  return () => {
    window.removeEventListener('online', updateNetworkState);
    window.removeEventListener('offline', updateNetworkState);
    window.removeEventListener('resize', updateNetworkState);
    if (nav.connection?.removeEventListener) {
      nav.connection.removeEventListener('change', updateNetworkState);
    }
  };
};

if (typeof window !== 'undefined') {
  setupDeviceTelemetry();
}
