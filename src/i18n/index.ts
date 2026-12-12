import { useMemo } from 'react';
import { useSettingsStore } from '../store/useSettingsStore';
import { id } from './locales/id';
import { en } from './locales/en';

export type Language = 'id' | 'en';
export const DEFAULT_LANGUAGE: Language = 'id';

export const translations = {
  id,
  en,
} as const;

export type TranslationDict = typeof id;
export type TranslationKey = string;

/**
 * Validates that both language dictionaries have identical key structures.
 * Emits console.warn with exact paths for any discrepancies.
 */
export function validateTranslations(): { valid: boolean; missingInEn: string[]; missingInId: string[] } {
  const missingInEn: string[] = [];
  const missingInId: string[] = [];

  function compareKeys(obj1: Record<string, any>, obj2: Record<string, any>, path = '', target: 'en' | 'id') {
    for (const key of Object.keys(obj1)) {
      const currentPath = path ? `${path}.${key}` : key;
      if (!(key in obj2)) {
        if (target === 'en') missingInEn.push(currentPath);
        else missingInId.push(currentPath);
      } else if (
        typeof obj1[key] === 'object' &&
        obj1[key] !== null &&
        typeof obj2[key] === 'object' &&
        obj2[key] !== null
      ) {
        compareKeys(obj1[key], obj2[key], currentPath, target);
      }
    }
  }

  compareKeys(id, en, '', 'en');
  compareKeys(en, id, '', 'id');

  const valid = missingInEn.length === 0 && missingInId.length === 0;

  if (!valid) {
    if (missingInEn.length > 0) {
      console.warn(`[i18n] Keys missing in English (en.ts):`, missingInEn);
    }
    if (missingInId.length > 0) {
      console.warn(`[i18n] Keys missing in Indonesian (id.ts):`, missingInId);
    }
  }

  return { valid, missingInEn, missingInId };
}

// Run key validation immediately
if (typeof window !== 'undefined') {
  validateTranslations();
}

/**
 * Resolve a dot-separated key (e.g. "common.ok" or "apps.profile.name") in a dictionary.
 */
function resolvePath(obj: any, path: string): string | undefined {
  if (!obj || !path) return undefined;
  const parts = path.split('.');
  let current = obj;
  for (const part of parts) {
    if (current === undefined || current === null || typeof current !== 'object') {
      return undefined;
    }
    current = current[part];
  }
  return typeof current === 'string' ? current : undefined;
}

/**
 * Pure translate function with parameter interpolation and safe fallback.
 */
export function translate(
  lang: Language,
  key: string,
  params?: Record<string, string | number>
): string {
  const primaryDict = translations[lang] || translations[DEFAULT_LANGUAGE];
  let text = resolvePath(primaryDict, key);

  if (text === undefined) {
    // Fallback to alternate language
    const fallbackLang: Language = lang === 'id' ? 'en' : 'id';
    text = resolvePath(translations[fallbackLang], key);

    if (text === undefined) {
      console.warn(`[i18n] Missing translation key: "${key}" (lang: ${lang})`);
      return key; // Never return empty string
    }
  }

  if (params && typeof text === 'string') {
    Object.keys(params).forEach((paramKey) => {
      const val = String(params[paramKey]);
      text = text!.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), val);
    });
  }

  return text;
}

/**
 * Central setLanguage gatekeeper:
 * - Updates Zustand settings store
 * - Persists to localStorage
 * - Updates <html lang="...">
 * - Updates browser <title> and meta description
 */
export function setLanguage(lang: Language): void {
  if (lang !== 'id' && lang !== 'en') return;

  const store = useSettingsStore.getState();
  store.setLanguage(lang);

  try {
    localStorage.setItem('rasfalz_lang', lang);
  } catch (e) {
    console.error('Failed to save language to localStorage', e);
  }

  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('lang', lang);

    // Update meta description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', translate(lang, 'meta.desc_default'));
    }
  }
}

/**
 * Format date based on active locale using Intl.DateTimeFormat
 */
export function formatDate(
  date: Date | string | number,
  options?: Intl.DateTimeFormatOptions,
  lang: Language = DEFAULT_LANGUAGE
): string {
  try {
    const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
    const locale = lang === 'id' ? 'id-ID' : 'en-US';
    return new Intl.DateTimeFormat(locale, options || {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return String(date);
  }
}

/**
 * Format numbers based on active locale using Intl.NumberFormat
 */
export function formatNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
  lang: Language = DEFAULT_LANGUAGE
): string {
  try {
    const locale = lang === 'id' ? 'id-ID' : 'en-US';
    return new Intl.NumberFormat(locale, options).format(value);
  } catch {
    return String(value);
  }
}

/**
 * Format currency based on active locale
 */
export function formatCurrency(
  amountInIdr: number,
  lang: Language = DEFAULT_LANGUAGE
): string {
  try {
    if (lang === 'id') {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
      }).format(amountInIdr);
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amountInIdr);
  } catch {
    return `Rp ${amountInIdr.toLocaleString()}`;
  }
}

/**
 * Primary React hook for internationalization.
 * Automatically triggers component re-render when language changes.
 */
export function useTranslation() {
  const language = useSettingsStore((state) => state.language || DEFAULT_LANGUAGE) as Language;

  const t = useMemo(() => {
    return (key: string, params?: Record<string, string | number>) => {
      return translate(language, key, params);
    };
  }, [language]);

  const fDate = useMemo(() => {
    return (date: Date | string | number, options?: Intl.DateTimeFormatOptions) => {
      return formatDate(date, options, language);
    };
  }, [language]);

  const fNumber = useMemo(() => {
    return (value: number, options?: Intl.NumberFormatOptions) => {
      return formatNumber(value, options, language);
    };
  }, [language]);

  const fCurrency = useMemo(() => {
    return (amount: number) => {
      return formatCurrency(amount, language);
    };
  }, [language]);

  return {
    t,
    language,
    setLanguage,
    formatDate: fDate,
    formatNumber: fNumber,
    formatCurrency: fCurrency,
    isIndonesian: language === 'id',
  };
}

export default useTranslation;
