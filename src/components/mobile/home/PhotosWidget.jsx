import React, { useState, useEffect, useRef } from 'react';
import { photos } from '../../../config/photos';
import { useTranslation } from '../../../i18n';

export const PhotosWidget = ({ onOpenApp }) => {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const touchStartX = useRef(null);

  const totalPhotos = photos.length;
  const currentPhoto = photos[currentIndex] || photos[0];

  // Auto-switch slideshow every 6 seconds, pauses when tab is hidden
  useEffect(() => {
    let intervalId = null;

    const startSlideshow = () => {
      if (intervalId) clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (!document.hidden) {
          setCurrentIndex((prev) => (prev + 1) % totalPhotos);
        }
      }, 6000);
    };

    startSlideshow();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (intervalId) clearInterval(intervalId);
      } else {
        startSlideshow();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (intervalId) clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [totalPhotos]);

  // Touch Swipe Gesture handlers (kiri/kanan)
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = touchStartX.current - e.changedTouches[0].clientX;
    const threshold = 35;

    if (Math.abs(deltaX) > threshold) {
      if (deltaX > 0) {
        // Swipe left -> Foto berikutnya
        setCurrentIndex((prev) => (prev + 1) % totalPhotos);
      } else {
        // Swipe right -> Foto sebelumnya
        setCurrentIndex((prev) => (prev - 1 + totalPhotos) % totalPhotos);
      }
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate(8); } catch (_) {}
      }
    }
    touchStartX.current = null;
  };

  const handleClick = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    if (onOpenApp) {
      onOpenApp(currentPhoto.targetApp || 'portfolio', '/portfolio');
    }
  };

  return (
    <div
      onClick={handleClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="button"
      tabIndex={0}
      aria-label={`${t('apps.portfolio.name')}: ${currentPhoto.title}. ${t('common.open')}`}
      className="col-span-2 row-span-2 aspect-square rounded-[15px] bg-[#E6E6E6] overflow-hidden relative shadow-[0_4px_16px_-2px_rgba(0,0,0,0.07),0_2px_6px_-1px_rgba(0,0,0,0.04)] cursor-pointer select-none transition-transform duration-150 active:scale-[0.96] outline-none focus-visible:ring-2 focus-visible:ring-[#E5202A] isolate"
    >
      {/* Skeleton Loading Placeholder */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-[#E6E6E6] animate-pulse z-0" />
      )}

      {/* Crossfading Photo Slideshow dengan Filter Visual Halus Nothing Monokrom */}
      {photos.map((item, idx) => (
        <img
          key={item.id}
          src={item.url}
          alt={item.title}
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
          style={{ filter: 'saturate(0.9) contrast(1.05)' }}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
            idx === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        />
      ))}
    </div>
  );
};

export default PhotosWidget;
