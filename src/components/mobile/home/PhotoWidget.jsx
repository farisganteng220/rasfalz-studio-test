import React, { useState, useEffect, useRef } from 'react';
import { photos } from '../../../config/photos';

/**
 * PhotoWidget (Baris 3 Kiri)
 * Widget foto berbentuk rounded square dengan bingkai tipis gelap
 * Slideshow pelan crossfade 5 detik (3-5 foto) dengan filter monokrom lembut Nothing OS
 * Ketuk membuka halaman galeri foto (/camera atau /portfolio)
 */
export const PhotoWidget = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const touchStartX = useRef(null);

  // Batasi maksimal 4-5 foto
  const displayPhotos = photos.slice(0, 5);
  const total = displayPhotos.length;
  const current = displayPhotos[currentIndex] || displayPhotos[0];

  useEffect(() => {
    let timer = null;

    const start = () => {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        if (!document.hidden) {
          setCurrentIndex((prev) => (prev + 1) % total);
        }
      }, 5000); // 5 detik crossfade
    };

    start();

    const handleVisibility = () => {
      if (document.hidden) {
        if (timer) clearInterval(timer);
      } else {
        start();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [total]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 30) {
      if (delta > 0) setCurrentIndex((p) => (p + 1) % total);
      else setCurrentIndex((p) => (p - 1 + total) % total);
    }
    touchStartX.current = null;
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-label={`Galeri Foto: ${current?.title || 'Foto Portofolio'}`}
      className="w-full aspect-square rounded-[15px] min-[390px]:rounded-[15px] bg-white dark:bg-[#1A1C1B] border border-black/[0.08] dark:border-white/[0.08] backdrop-blur-xl overflow-hidden relative shadow-sm select-none transition-colors isolate"
    >
      {/* Skeleton loading shimmer */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-[#E5E5EA] dark:bg-[#161A18] animate-pulse z-0" />
      )}

      {/* Crossfading monochrome slideshow */}
      {displayPhotos.map((item, idx) => (
        <img
          key={item.id}
          src={item.url}
          alt={item.title}
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
          style={{
            filter: 'grayscale(85%) contrast(1.1) brightness(0.85)',
          }}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
            idx === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        />
      ))}

      {/* Subtle bottom edge gradient for depth */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none z-20" />
    </div>
  );
};

export default PhotoWidget;
