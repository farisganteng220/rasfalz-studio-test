import { create } from 'zustand';
import { SettingsState, ThemeMode, WallpaperKey, ColorBlindMode, CursorSpeed } from '../types';

interface SettingsActions {
  setTheme: (theme: ThemeMode) => void;
  setAccentColor: (color: string) => void;
  setWallpaper: (wallpaper: WallpaperKey) => void;
  setFontSize: (size: 'sm' | 'md' | 'lg' | 'xl') => void;
  setTextScale: (scale: '100%' | '115%' | '130%') => void;
  setDyslexiaFont: (enabled: boolean) => void;
  setHighContrast: (enabled: boolean) => void;
  setGrayscale: (enabled: boolean) => void;
  setReduceMotion: (enabled: boolean) => void;
  setEnhancedFocusRing: (enabled: boolean) => void;
  setLineSpacing: (spacing: 'normal' | 'relaxed' | 'loose') => void;
  setCursorSize: (size: 'normal' | 'large' | 'xl') => void;
  setCursorSpeed: (speed: CursorSpeed) => void;
  setLanguage: (lang: 'id' | 'en') => void;
  setColorBlindMode: (mode: ColorBlindMode) => void;
  setTtsEnabled: (enabled: boolean) => void;
  setWindowControlsPosition: (pos: 'left' | 'right') => void;
  resetDefaults: () => void;
}

const STORAGE_KEY = 'rasfalz_os_settings';

const defaultSettings: SettingsState = {
  theme: 'dark',
  accentColor: '#C9B8FF', // Soft lavender default
  wallpaper: 'void',
  fontSize: 'md',
  textScale: '100%',
  dyslexiaFont: false,
  highContrast: false,
  grayscale: false,
  reduceMotion: false,
  enhancedFocusRing: false,
  lineSpacing: 'normal',
  cursorSize: 'normal',
  cursorSpeed: 'fast',
  language: 'id',
  colorBlindMode: 'none',
  ttsEnabled: false,
  windowControlsPosition: 'left',
};

const getInitialSettings = (): SettingsState => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const savedLang = localStorage.getItem('rasfalz_lang');
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect initial language: saved -> navigator.language -> default 'id'
    let initialLang: 'id' | 'en' = 'id';
    if (savedLang === 'id' || savedLang === 'en') {
      initialLang = savedLang;
    } else if (typeof navigator !== 'undefined' && navigator.language) {
      initialLang = navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en';
    }

    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.wallpaper === 'pixel_bulb') {
        parsed.wallpaper = 'rainbow';
      }
      return {
        ...defaultSettings,
        language: parsed.language || initialLang,
        reduceMotion: prefersReducedMotion || parsed.reduceMotion || false,
        ...parsed,
      };
    }

    return {
      ...defaultSettings,
      language: initialLang,
      reduceMotion: prefersReducedMotion,
    };
  } catch (e) {
    console.error('Failed to read settings from localStorage', e);
  }
  return defaultSettings;
};

export const applySettingsToDOM = (settings: SettingsState) => {
  const root = document.documentElement;

  // Language
  const lang = settings.language || 'id';
  root.lang = lang;
  root.setAttribute('lang', lang);

  // Theme
  const isDark =
    settings.theme === 'dark' ||
    (settings.theme !== 'light' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  if (isDark) {
    root.classList.add('dark');
    root.classList.remove('light');
    root.setAttribute('data-theme', 'dark');
    if (typeof document !== 'undefined' && document.body) {
      document.body.style.backgroundColor = '#0A0A0C';
      document.body.style.color = '#EDEDED';
    }
  } else {
    root.classList.add('light');
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
    if (typeof document !== 'undefined' && document.body) {
      document.body.style.backgroundColor = '#F4F4F6';
      document.body.style.color = '#121312';
    }
  }

  if (typeof document !== 'undefined') {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#161718' : '#F4F4F6');
    }
  }

  // Accent color variables
  root.style.setProperty('--accent', settings.accentColor);
  // Calculate slightly lighter/darker
  root.style.setProperty('--accent-hover', adjustHexColor(settings.accentColor, -15));
  root.style.setProperty('--accent-light', adjustHexColor(settings.accentColor, 40));
  root.style.setProperty('--accent-dark', adjustHexColor(settings.accentColor, -40));

  // Font scale (Text Scaler)
  const fontMap = { sm: '0.9rem', md: '1rem', lg: '1.125rem', xl: '1.25rem' };
  const scaleMap: Record<string, string> = { '100%': '1rem', '115%': '1.15rem', '130%': '1.3rem' };
  const chosenFontScale =
    (settings.textScale && scaleMap[settings.textScale]) ||
    fontMap[settings.fontSize] ||
    '1rem';
  root.style.setProperty('--font-scale', chosenFontScale);

  // Line height scale
  const lineMap = { normal: '1.5', relaxed: '1.75', loose: '2' };
  root.style.setProperty('--line-height-scale', lineMap[settings.lineSpacing] || '1.5');

  // Cursor scale
  const cursorMap = { normal: '1', large: '1.35', xl: '1.7' };
  root.style.setProperty('--cursor-size', cursorMap[settings.cursorSize] || '1');

  // High contrast (WCAG AAA border & text contrast)
  root.classList.toggle('high-contrast', !!settings.highContrast);

  // Grayscale monochrome mode
  root.classList.toggle('a11y-grayscale', !!settings.grayscale);

  // Reduce motion
  root.classList.toggle('reduce-motion', !!settings.reduceMotion);

  // Dyslexia-friendly font
  root.classList.toggle('dyslexia-font', !!settings.dyslexiaFont);

  // Enhanced keyboard focus ring
  root.classList.toggle('enhanced-focus-ring', !!settings.enhancedFocusRing);

  // Color Blindness
  root.classList.remove('filter-protanopia', 'filter-deuteranopia', 'filter-tritanopia');
  if (settings.colorBlindMode !== 'none') {
    root.classList.add(`filter-${settings.colorBlindMode}`);
  }
};

function adjustHexColor(hex: string, amount: number): string {
  try {
    let cleanHex = hex.replace('#', '');
    if (cleanHex.length === 3) {
      cleanHex = cleanHex.split('').map(c => c + c).join('');
    }
    const num = parseInt(cleanHex, 16);
    let r = (num >> 16) + amount;
    let g = ((num >> 8) & 0x00ff) + amount;
    let b = (num & 0x0000ff) + amount;
    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  } catch {
    return hex;
  }
}

export const useSettingsStore = create<SettingsState & SettingsActions>((set, get) => {
  const initial = getInitialSettings();
  applySettingsToDOM(initial);

  const saveAndApply = (updater: Partial<SettingsState>) => {
    const next = { ...get(), ...updater };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
    applySettingsToDOM(next);
    set(updater);
  };

  return {
    ...initial,
    setTheme: (theme) => saveAndApply({ theme }),
    setAccentColor: (accentColor) => saveAndApply({ accentColor }),
    setWallpaper: (wallpaper) => saveAndApply({ wallpaper }),
    setFontSize: (fontSize) => saveAndApply({ fontSize }),
    setTextScale: (textScale) => saveAndApply({ textScale }),
    setDyslexiaFont: (dyslexiaFont) => saveAndApply({ dyslexiaFont }),
    setHighContrast: (highContrast) => saveAndApply({ highContrast }),
    setGrayscale: (grayscale) => saveAndApply({ grayscale }),
    setReduceMotion: (reduceMotion) => saveAndApply({ reduceMotion }),
    setEnhancedFocusRing: (enhancedFocusRing) => saveAndApply({ enhancedFocusRing }),
    setLineSpacing: (lineSpacing) => saveAndApply({ lineSpacing }),
    setCursorSize: (cursorSize) => saveAndApply({ cursorSize }),
    setCursorSpeed: (cursorSpeed) => saveAndApply({ cursorSpeed }),
    setLanguage: (language) => saveAndApply({ language }),
    setColorBlindMode: (colorBlindMode) => saveAndApply({ colorBlindMode }),
    setTtsEnabled: (ttsEnabled) => saveAndApply({ ttsEnabled }),
    setWindowControlsPosition: (windowControlsPosition) => saveAndApply({ windowControlsPosition }),
    resetDefaults: () => saveAndApply(defaultSettings),
  };
});
