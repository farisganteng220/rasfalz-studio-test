import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X } from 'lucide-react';
import { siteConfig, GalleryItem } from '../../../config/siteConfig';
import { useDeviceStore } from '../../../store/useDeviceStore';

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

/**
 * Mobile Living Picture Frame
 * - Pure photo canvas filling squircle 100%
 * - Cinematic 800ms cross-fade
 * - Swipe gestures (left/right) to cycle through artwork
 * - Tap-to-expand full-screen lightbox modal
 */
export const PhotoSquircle: React.FC = () => {
  const { playHapticClick } = useDeviceStore();
  const items = siteConfig?.gallery?.length ? siteConfig.gallery : FALLBACK_GALLERY;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // Auto-cycle every 8s when lightbox is closed
  useEffect(() => {
    if (items.length <= 1 || isLightboxOpen) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [items.length, isLightboxOpen]);

  const current = items[currentIndex] || items[0];

  // Touch Swipe Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const deltaX = touchStartX.current - touchEndX;

    if (Math.abs(deltaX) > 40) {
      playHapticClick();
      if (deltaX > 0) {
        // Swipe Left -> Next Photo
        setCurrentIndex((prev) => (prev + 1) % items.length);
      } else {
        // Swipe Right -> Prev Photo
        setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
      }
    }
    touchStartX.current = null;
  };

  const handleCardClick = () => {
    playHapticClick();
    setIsLightboxOpen(true);
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = current.imageUrl;
    link.download = `${current.id || 'studio-artwork'}.jpg`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <motion.div
        whileTap={{ scale: 0.96 }}
        onClick={handleCardClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        role="button"
        tabIndex={0}
        aria-label={`Galeri: ${current.title}. Ketuk untuk layar penuh.`}
        className="col-span-2 row-span-2 w-full h-full rounded-[15px] relative overflow-hidden select-none outline-none focus-visible:ring-2 focus-visible:ring-white group cursor-pointer bg-neutral-950 border border-white/[0.08]"
        style={{
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.25)',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id || current.imageUrl}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full"
          >
            <img
              src={current.imageUrl}
              alt={current.title}
              className="w-full h-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

      </motion.div>

      {/* Full-Screen Mobile Lightbox View */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-5 select-none animate-in fade-in duration-200"
        >
          {/* Top Bar: [ ⬇ Unduh Foto ] [ ✕ ] */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between w-full pt-4"
          >
            <span className="text-xs font-mono text-neutral-400 tracking-wider uppercase">
              Living Frame
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownload}
                className="h-8 px-3 rounded-full bg-white/10 active:bg-white/20 text-white text-xs font-sans font-medium backdrop-blur-md border border-white/15 flex items-center gap-1.5"
                title="Unduh Foto"
                aria-label="Unduh Foto"
              >
                <Download size={13} />
                <span>Unduh</span>
              </button>

              <button
                onClick={() => setIsLightboxOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 active:bg-white/20 text-white flex items-center justify-center backdrop-blur-md border border-white/15"
                title="Tutup"
                aria-label="Tutup"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Vertical Responsive Image Preview */}
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="w-full flex-1 flex items-center justify-center py-4"
          >
            <img
              src={current.imageUrl}
              alt={current.title}
              className="max-h-[70vh] w-auto max-w-full object-contain rounded-[15px] shadow-2xl border border-white/10"
            />
          </div>

          {/* Bottom Title & Swipe Hint */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="text-center pb-6"
          >
            <h3 className="text-white text-sm font-medium tracking-tight">
              {current.title}
            </h3>
            <p className="text-neutral-400 text-xs mt-0.5">
              {current.category || 'Studio Art'}
              {current.year && ` · ${current.year}`}
            </p>
            <p className="text-[10px] text-neutral-500 font-mono mt-2">
              Usap layar untuk foto lain
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default PhotoSquircle;
