import React, { useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { useTranslation } from '../../i18n';

interface DrawerSearchProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  autoFocus?: boolean;
  isDesktop?: boolean;
}

export const DrawerSearch: React.FC<DrawerSearchProps> = ({
  value,
  onChange,
  onClear,
  autoFocus = false,
  isDesktop = false,
}) => {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [autoFocus]);

  const isMac =
    typeof navigator !== 'undefined' &&
    /Mac|iPod|iPhone|iPad/.test(navigator.userAgent);

  const placeholderText = t('dock.search_apps');

  return (
    <div className={`relative w-full ${isDesktop ? 'max-w-[420px] mx-auto' : ''}`}>
      <div className="relative flex items-center w-full h-12 px-4 rounded-full bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.08] dark:border-white/[0.08] focus-within:border-black/25 dark:focus-within:border-white/30 focus-within:bg-black/[0.06] dark:focus-within:bg-white/[0.09] transition-all duration-200">
        {/* Search icon */}
        <Search
          size={18}
          strokeWidth={1.75}
          className="text-neutral-500 dark:text-neutral-400 shrink-0 mr-3 pointer-events-none transition-colors"
        />

        {/* Input Field */}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholderText}
          aria-label={placeholderText}
          className="w-full bg-transparent border-none text-[13px] md:text-sm text-neutral-900 dark:text-neutral-100 placeholder-neutral-500 dark:placeholder-neutral-400 font-sans outline-none focus:outline-none focus:ring-0 shadow-none leading-none"
        />

        {/* Clear Button or Keyboard Shortcut Pill */}
        {value ? (
          <button
            type="button"
            onClick={onClear}
            className="w-6 h-6 rounded-full bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 flex items-center justify-center text-neutral-700 dark:text-neutral-300 ml-2 shrink-0 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-neutral-400"
            aria-label={t('common.clear')}
          >
            <X size={13} strokeWidth={2} />
          </button>
        ) : isDesktop ? (
          <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-[10px] bg-black/[0.06] dark:bg-white/[0.08] text-[10px] font-mono text-neutral-500 dark:text-neutral-400 select-none ml-2 shrink-0 border border-black/[0.04] dark:border-white/[0.04]">
            <span>{isMac ? '⌘' : 'Ctrl'}</span>
            <span>K</span>
          </div>
        ) : null}
      </div>
    </div>
  );
};
