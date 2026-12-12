import React from 'react';
import { LayoutGrid } from 'lucide-react';

interface DrawerTriggerProps {
  onClick: () => void;
  className?: string;
  children?: React.ReactNode;
  isOpen?: boolean;
}

export const DrawerTrigger: React.FC<DrawerTriggerProps> = ({
  onClick,
  className = '',
  children,
  isOpen = false,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-label="Buka App Launcher"
      className={`inline-flex items-center justify-center rounded-xl p-2.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 ${className}`}
    >
      {children || <LayoutGrid size={20} strokeWidth={1.75} />}
    </button>
  );
};
