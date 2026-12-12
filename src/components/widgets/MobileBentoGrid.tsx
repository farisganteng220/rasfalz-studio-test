import React from 'react';
import { ClockWidget } from './ClockWidget';
import { QuotesWidget } from './QuotesWidget';
import { GalleryWidget } from './GalleryWidget';
import { MusicWidget } from './MusicWidget';

export interface MobileBentoGridProps {
  onOpenApp?: (appId: string) => void;
  className?: string;
}

export const MobileBentoGrid: React.FC<MobileBentoGridProps> = ({
  onOpenApp,
  className = '',
}) => {
  return (
    <div className={`grid grid-cols-2 gap-3 w-full px-4 py-2 ${className}`.trim()}>
      <ClockWidget />
      <QuotesWidget />
      <GalleryWidget onOpenPortfolio={() => onOpenApp?.('portfolio')} />
      <MusicWidget />
    </div>
  );
};

export default MobileBentoGrid;
