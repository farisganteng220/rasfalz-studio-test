import React, { useState, useEffect, useRef } from 'react';
import { Download, X } from 'lucide-react';
import { siteConfig, GalleryItem } from '../../config/siteConfig';

const FALLBACK_GALLERY: GalleryItem[] = [
  {
    id: 'photo-1',
    title: 'Architecture Study',
    category: 'Spatial Design',
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85',
    year: '2026',
  },
  {
    id: 'photo-2',
    title: 'Minimalist Geometry',
    category: 'Abstract 3D',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=85',
    year: '2026',
  },
  {
    id: 'photo-3',
    title: 'Ambient Horizon',
    category: 'Digital Art',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=85',
    year: '2025',
  },
  {
    id: 'photo-4',
    title: 'Monochrome Shadows',
    category: 'Photography',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=85',
    year: '2025',
  },
];

interface PhotoBlobWidgetProps {
  className?: string;
}

/**
 * A Living Picture Frame (Desktop Widget)
 * - 100% pure photo canvas with micro hover-zoom
 * - 800ms cinematic dual-layer cross-fade auto-cycle (8s interval)
 * - Clean on-demand hover caption: "Title — Year"
 * - Full-screen lightbox modal with Download & Close actions
 */
export const PhotoBlobWidget: React.FC<PhotoBlobWidgetProps> = ({ className = '' }) => {
  const items = siteConfig?.gallery?.length ? siteConfig.gallery : FALLBACK_GALLERY;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [baseIndex, setBaseIndex] = useState(0);
  const [incomingIndex, setIncomingIndex] = useState<number | null>(null);
  const [incomingVisible, setIncomingVisible] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const transitionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-cycle every 8 seconds
  useEffect(() => {
    if (items.length <= 1 || isLightboxOpen) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 8000);

    return () => clearInterval(interval);
  }, [items.length, isLightboxOpen]);

  // Cinematic 800ms cross-fade transition
  useEffect(() => {
    if (currentIndex === baseIndex) return;

    let active = true;
    const targetItem = items[currentIndex];
    const img = new Image();
    img.src = targetItem.imageUrl;

    const startTransition = () => {
      if (!active) return;
      setIncomingIndex(currentIndex);
      setIncomingVisible(false);

      requestAnimationFrame(() => {
        if (active) setIncomingVisible(true);
      });

      if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current);
      transitionTimeoutRef.current = setTimeout(() => {
        if (!active) return;
        setBaseIndex(currentIndex);
        setIncomingIndex(null);
        setIncomingVisible(false);
      }, 800);
    };

    if (img.complete) {
      startTransition();
    } else {
      img.onload = startTransition;
      img.onerror = startTransition;
    }

    return () => {
      active = false;
      if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current);
    };
  }, [currentIndex, baseIndex, items]);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => (prev + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, items.length]);

  const currentPhoto = items[currentIndex] || items[0];
  const basePhoto = items[baseIndex] || items[0];
  const incomingPhoto = incomingIndex !== null ? items[incomingIndex] : null;

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = currentPhoto.imageUrl;
    link.download = `${currentPhoto.id || 'studio-artwork'}.jpg`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <div
        onClick={() => setIsLightboxOpen(true)}
        className={`w-full h-[210px] rounded-[15px] overflow-hidden relative cursor-pointer group select-none bg-neutral-100 dark:bg-neutral-950 border border-black/10 dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/20 transition-all duration-500 shadow-sm dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] outline-none focus-visible:ring-1 focus-visible:ring-black/20 dark:focus-visible:ring-white/40 ${className}`.trim()}
        title={`${currentPhoto.title} · Klik untuk pratinjau`}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsLightboxOpen(true);
          }
        }}
        aria-label={`Galeri: ${currentPhoto.title}${currentPhoto.year ? ` — ${currentPhoto.year}` : ''}. Klik untuk membuka foto layar penuh.`}
      >
        {/* Layer 1: Base Persistent Canvas */}
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <img
            src={basePhoto.imageUrl}
            alt={basePhoto.title}
            className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-700 ease-out"
          />
        </div>

        {/* Layer 2: Incoming Fading Canvas (800ms ease-in-out) */}
        {incomingPhoto && (
          <div
            className={`absolute inset-0 w-full h-full overflow-hidden transition-opacity duration-800 ease-in-out will-change-[opacity] ${
              incomingVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={incomingPhoto.imageUrl}
              alt={incomingPhoto.title}
              className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-700 ease-out"
            />
          </div>
        )}

        {/* On-Demand Hover Caption: Pure photo default, title on hover */}
        <div className="absolute inset-x-0 bottom-0 p-3.5 pt-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex items-end">
          <p className="text-[11px] font-sans font-medium text-[#EDEDED] tracking-wide truncate">
            {currentPhoto.title}
            {currentPhoto.year && <span className="text-white/50"> — {currentPhoto.year}</span>}
          </p>
        </div>
      </div>

      {/* Full-Screen Lightbox Modal */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentPhoto.title}
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200"
        >
          {/* Top Floating Action Bar: 2 Minimalist Buttons [ ⬇ Unduh Foto ] [ ✕ Tutup ] */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-5 right-5 sm:top-6 sm:right-6 flex items-center gap-2 z-20"
          >
            <button
              onClick={handleDownload}
              className="h-9 px-3.5 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white text-xs font-sans font-medium backdrop-blur-md border border-white/15 transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
              title="Unduh Foto Resolusi Tinggi"
              aria-label="Unduh Foto"
            >
              <Download size={13} />
              <span>Unduh Foto</span>
            </button>

            <button
              onClick={() => setIsLightboxOpen(false)}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white flex items-center justify-center backdrop-blur-md border border-white/15 transition-all cursor-pointer shadow-md"
              title="Tutup (Esc)"
              aria-label="Tutup"
            >
              <X size={15} />
            </button>
          </div>

          {/* High-Resolution Photo Viewer */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl max-h-[85vh] w-full flex flex-col items-center justify-center select-none"
          >
            <img
              src={currentPhoto.imageUrl}
              alt={currentPhoto.title}
              className="max-h-[75vh] w-auto max-w-full object-contain rounded-[15px] shadow-[0_24px_80px_rgba(0,0,0,0.8)] border border-white/10"
            />

            {/* Bottom Caption Pill */}
            <div className="mt-4 px-4 py-1.5 rounded-full bg-white/[0.06] backdrop-blur-md border border-white/10 text-center">
              <span className="text-xs font-sans text-[#EDEDED] font-medium tracking-wide">
                {currentPhoto.title}
              </span>
              {currentPhoto.year && (
                <span className="text-xs font-sans text-neutral-400 font-normal">
                  {' '}
                  — {currentPhoto.year}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PhotoBlobWidget;
