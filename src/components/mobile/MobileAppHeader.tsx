import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion, type Transition } from 'framer-motion';
import { ArrowLeft, Menu, X } from 'lucide-react';

export interface MobileAppHeaderProps {
  /** Judul halaman atau aplikasi (mis. PORTFOLIO, BERITA, dsb.) */
  title: string;
  /** Sub-label kategori opsional (mis. SELECTED WORKS, JOURNAL, dll.) */
  category?: string;
  /** Callback saat tombol kembali ditekan */
  onBack?: () => void;
  /** Callback toggle navigasi menu */
  onMenuToggle?: () => void;
  /** Status menu aktif/terbuka */
  isMenuOpen?: boolean;
  /** Aksesibilitas: label tombol back */
  backAriaLabel?: string;
  /** Aksesibilitas: label tombol menu */
  menuAriaLabel?: string;
  /** Slot opsional untuk aksi kanan kustom (menggantikan tombol menu jika diisi) */
  rightAction?: React.ReactNode;
  /** Elevasi visual paksa (atau deteksi scroll otomatis jika tidak disuplai) */
  isScrolled?: boolean;
  /** Kelas styling tambahan */
  className?: string;
}

/**
 * MobileAppHeader
 * Top app bar khusus smartphone: tipografi tenang, tombol ghost,
 * satu hairline pemisah, dan elevasi halus saat konten digulir.
 */
export const MobileAppHeader: React.FC<MobileAppHeaderProps> = ({
  title,
  category,
  onBack,
  onMenuToggle,
  isMenuOpen = false,
  backAriaLabel = 'Kembali ke homescreen',
  menuAriaLabel = 'Buka menu navigasi',
  rightAction,
  isScrolled: externalIsScrolled,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [internalScrolled, setInternalScrolled] = useState(false);

  // Deteksi scroll otomatis untuk elevasi adaptif
  useEffect(() => {
    if (externalIsScrolled !== undefined) return;

    const handleScroll = () => {
      const offset = window.scrollY || document.documentElement.scrollTop;
      setInternalScrolled(offset > 12);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [externalIsScrolled]);

  const hasElevation = externalIsScrolled !== undefined ? externalIsScrolled : internalScrolled;

  const tapSpring: Transition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: [0.2, 0.8, 0.2, 1] };

  const iconButtonClass =
    'w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#E8212B]/60 shrink-0';

  return (
    <header
      role="banner"
      aria-label={`${title} Header Navigation`}
      className={`mobile-app-header-container w-full sticky top-0 z-40 select-none backdrop-blur-xl border-b transition-all duration-200 ${
        hasElevation
          ? 'bg-white/90 dark:bg-[#121214]/90 border-black/[0.08] dark:border-white/[0.10] shadow-[0_4px_16px_-10px_rgba(0,0,0,0.35)]'
          : 'bg-white/80 dark:bg-[#121214]/80 border-black/[0.05] dark:border-white/[0.06]'
      } ${className}`.trim()}
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 8px)' }}
    >
      <div className="w-full h-[48px] px-2 flex items-center justify-between gap-2 max-w-[430px] mx-auto">
        {/* Kiri: kembali */}
        {onBack ? (
          <motion.button
            type="button"
            onClick={onBack}
            whileTap={{ scale: shouldReduceMotion ? 1 : 0.94 }}
            transition={tapSpring}
            aria-label={backAriaLabel}
            className={`${iconButtonClass} text-neutral-700 dark:text-neutral-200 hover:bg-black/[0.05] dark:hover:bg-white/[0.06]`}
          >
            <ArrowLeft size={19} strokeWidth={2} />
          </motion.button>
        ) : (
          <div className="w-10 h-10 shrink-0" aria-hidden="true" />
        )}

        {/* Tengah: judul + kategori */}
        <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <h1 className="font-sans text-[13px] font-semibold tracking-[0.04em] uppercase truncate w-full text-neutral-900 dark:text-white">
            {title}
          </h1>
          {category && (
            <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-neutral-400 dark:text-neutral-500 leading-tight truncate w-full mt-0.5">
              {category}
            </span>
          )}
        </div>

        {/* Kanan: aksi kustom atau tombol menu */}
        {rightAction ? (
          <div className="shrink-0">{rightAction}</div>
        ) : onMenuToggle ? (
          <motion.button
            type="button"
            onClick={onMenuToggle}
            whileTap={{ scale: shouldReduceMotion ? 1 : 0.94 }}
            transition={tapSpring}
            aria-label={isMenuOpen ? 'Tutup navigasi menu' : menuAriaLabel}
            aria-expanded={isMenuOpen}
            className={`${iconButtonClass} ${
              isMenuOpen
                ? 'bg-[#E8212B] text-white'
                : 'text-neutral-700 dark:text-neutral-200 hover:bg-black/[0.05] dark:hover:bg-white/[0.06]'
            }`}
          >
            {isMenuOpen ? (
              <X size={19} strokeWidth={2} />
            ) : (
              <Menu size={19} strokeWidth={2} />
            )}
          </motion.button>
        ) : (
          <div className="w-10 h-10 shrink-0" aria-hidden="true" />
        )}
      </div>
    </header>
  );
};

export default MobileAppHeader;
