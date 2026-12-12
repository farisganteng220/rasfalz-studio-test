import React from 'react';

interface DrawerPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const DrawerPagination: React.FC<DrawerPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  return (
    <div
      role="tablist"
      aria-label="Halaman Aplikasi"
      className="flex items-center justify-center gap-2 pt-2 pb-1 select-none"
    >
      {Array.from({ length: totalPages }).map((_, index) => {
        const isActive = index === currentPage;
        return (
          <button
            key={`page-dot-${index}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`Buka halaman ${index + 1}`}
            onClick={() => onPageChange(index)}
            className={`transition-all duration-200 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 ${
              isActive
                ? 'w-6 h-1.5 bg-neutral-900 dark:bg-white'
                : 'w-1.5 h-1.5 bg-neutral-400/40 dark:bg-neutral-600/40 hover:bg-neutral-600 dark:hover:bg-neutral-400'
            }`}
          />
        );
      })}
    </div>
  );
};
