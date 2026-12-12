import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDeviceStore } from '../../../store/useDeviceStore';
import { siteConfig, GalleryItem } from '../../../config/siteConfig';

export interface WidgetPhotoProps {
  className?: string;
  onClick?: () => void;
}

const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'photo-1',
    title: 'Spatial Architecture & Light',
    category: 'Architecture',
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
    year: '2026',
  },
  {
    id: 'photo-2',
    title: 'Tactile Minimalist Geometry',
    category: 'Industrial Design',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    year: '2026',
  },
  {
    id: 'photo-3',
    title: 'Monochrome Ambient Horizon',
    category: 'Art Direction',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80',
    year: '2025',
  },
  {
    id: 'photo-4',
    title: 'Editorial Silhouette Study',
    category: 'Photography',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    year: '2025',
  },
];

export const WidgetPhoto: React.FC<WidgetPhotoProps> = ({ className = '', onClick }) => {
  const navigate = useNavigate();
  const { playHapticClick } = useDeviceStore();
  const items = siteConfig?.gallery?.length ? siteConfig.gallery : DEFAULT_GALLERY;

  const [currentIndex, setCurrentIndex] = useState(0);

  // Automatic 5-second carousel cross-fade
  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [items.length]);

  const current = items[currentIndex] || items[0];

  const handleClick = () => {
    playHapticClick?.();
    if (onClick) {
      onClick();
    } else {
      navigate('/portfolio');
    }
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      onClick={handleClick}
      aria-label={`Portofolio: ${current.title}. Ketuk untuk melihat karya lengkap.`}
      className={`col-span-2 row-span-2 w-full h-full aspect-square rounded-[15px] relative overflow-hidden select-none outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] bg-neutral-900 border border-black/[0.06] dark:border-white/10 group cursor-pointer ${className}`.trim()}
      style={{
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id || current.imageUrl}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="absolute inset-0 w-full h-full"
        >
          <img
            src={current.imageUrl}
            alt={current.title}
            className="w-full h-full object-cover object-center"
          />
        </motion.div>
      </AnimatePresence>

      {/* Subtle indicator pills inside photo */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
        <div className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[9px] font-mono tracking-wider text-white uppercase flex items-center gap-1.5 border border-white/15">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D71920]" aria-hidden="true" />
          <span>WORKS</span>
        </div>

        {/* Small Carousel Dots */}
        <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md px-2 py-1 rounded-full border border-white/10">
          {items.slice(0, 4).map((_, idx) => (
            <span
              key={idx}
              className={`w-1 h-1 rounded-full transition-all duration-300 ${
                idx === currentIndex % 4 ? 'bg-[#D71920] w-2.5' : 'bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </motion.button>
  );
};

export default WidgetPhoto;
