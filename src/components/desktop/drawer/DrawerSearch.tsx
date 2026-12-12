import React, { useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';

export interface DrawerSearchProps {
  value: string;
  onChange: (val: string) => void;
  onClear: () => void;
  isFocused?: boolean;
  onFocusChange?: (focused: boolean) => void;
}

export const DrawerSearch: React.FC<DrawerSearchProps> = ({
  value,
  onChange,
  onClear,
  isFocused,
  onFocusChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input automatically on keyboard shortcuts if drawer opens
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If typing printable character while not already focused
      if (
        document.activeElement !== inputRef.current &&
        e.key.length === 1 &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div
      style={{
        borderRadius: '15px',
        background: 'rgba(255, 255, 255, 0.18)',
        border: '1px solid rgba(255, 255, 255, 0.25)',
        boxShadow:
          value || isFocused
            ? '0 0 18px rgba(255, 255, 255, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
            : '0 2px 8px rgba(0, 0, 0, 0.15)',
        backdropFilter: 'blur(16px)',
      }}
      className="h-[32px] w-[280px] md:w-[380px] flex items-center px-3.5 gap-2 relative transition-shadow"
    >
      <Search size={14} className="text-white/70 shrink-0 pointer-events-none" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => onFocusChange?.(true)}
        onBlur={() => onFocusChange?.(false)}
        placeholder="Search"
        className="w-full bg-transparent outline-none text-[13px] text-white placeholder-white/70 font-sans leading-none"
        aria-label="Pencarian aplikasi Launchpad"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Hapus teks pencarian"
          className="p-0.5 rounded-full hover:bg-white/20 text-white/70 hover:text-white transition-colors cursor-pointer"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
};
