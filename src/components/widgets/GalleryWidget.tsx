import React from 'react';

interface GalleryWidgetProps {
  onOpenPortfolio?: () => void;
  className?: string;
}

export const GalleryWidget: React.FC<GalleryWidgetProps> = ({ onOpenPortfolio, className = '' }) => {
  return (
    <div 
      onClick={onOpenPortfolio}
      className={`aspect-square w-full bg-white/80 dark:bg-[#121212] border border-black/10 dark:border-white/10 rounded-[15px] p-1.5 relative overflow-hidden group cursor-pointer active:scale-[0.98] transition-all select-none shadow-sm dark:shadow-lg dark:shadow-black/40 backdrop-blur-md ${className}`.trim()}
      role="button"
      tabIndex={0}
      aria-label="Studio Portfolio Works. Tap to view gallery."
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenPortfolio?.();
        }
      }}
    >
      {/* Visual Artwork Container */}
      <div className="w-full h-full rounded-[15px] overflow-hidden relative bg-neutral-200 dark:bg-neutral-900">
        <img
          src="https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=85"
          alt="Studio Works"
          className="w-full h-full object-cover grayscale contrast-110 group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              '/images/portfolio/preview-1.webp';
          }}
        />
      </div>
    </div>
  );
};

export default GalleryWidget;
