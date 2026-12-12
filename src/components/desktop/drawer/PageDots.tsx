import React from 'react';
import { motion } from 'framer-motion';

export interface PageDotsProps {
  currentPage: number;
  totalPages: number;
  onSelectPage: (page: number) => void;
}

export const PageDots: React.FC<PageDotsProps> = ({
  currentPage,
  totalPages,
  onSelectPage,
}) => {
  return (
    <div className="flex items-center justify-center gap-[10px] select-none py-2">
      {Array.from({ length: totalPages }).map((_, index) => {
        const isActive = currentPage === index;
        return (
          <button
            key={index}
            type="button"
            onClick={() => onSelectPage(index)}
            aria-label={`Beralih ke halaman ${index + 1}`}
            className="w-2 h-2 rounded-full transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white p-0 relative"
            style={{
              backgroundColor: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)',
              transform: isActive ? 'scale(1.25)' : 'scale(1)',
              boxShadow: isActive ? '0 0 8px rgba(255, 255, 255, 0.6)' : 'none',
            }}
          />
        );
      })}
    </div>
  );
};
