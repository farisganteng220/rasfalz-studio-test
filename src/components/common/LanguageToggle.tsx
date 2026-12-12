import React from 'react';
import { useTranslation, type Language } from '../../i18n';

export interface LanguageToggleProps {
  className?: string;
  size?: 'sm' | 'md';
  variant?: 'pill' | 'segmented';
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({
  className = '',
  size = 'sm',
  variant = 'pill',
}) => {
  const { language, setLanguage } = useTranslation();

  const handleSelect = (lang: Language) => {
    if (language !== lang) {
      setLanguage(lang);
    }
  };

  const isSmall = size === 'sm';

  return (
    <div
      role="group"
      aria-label="Language Switcher (Pilihan Bahasa)"
      className={`inline-flex items-center rounded-full p-0.5 border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 backdrop-blur-md select-none transition-all ${className}`.trim()}
    >
      <button
        type="button"
        onClick={() => handleSelect('id')}
        aria-pressed={language === 'id'}
        aria-label="Pilih Bahasa Indonesia"
        title="Bahasa Indonesia (ID)"
        className={`rounded-full font-mono transition-all cursor-pointer ${
          isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
        } ${
          language === 'id'
            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-bold shadow-sm'
            : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white font-medium'
        }`}
      >
        ID
      </button>

      <span className="w-[1px] h-2.5 bg-black/10 dark:bg-white/10 mx-0.5" />

      <button
        type="button"
        onClick={() => handleSelect('en')}
        aria-pressed={language === 'en'}
        aria-label="Select English language"
        title="English Language (EN)"
        className={`rounded-full font-mono transition-all cursor-pointer ${
          isSmall ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
        } ${
          language === 'en'
            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-bold shadow-sm'
            : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white font-medium'
        }`}
      >
        EN
      </button>
    </div>
  );
};

export default LanguageToggle;
