import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSidebarStore } from '../../store/useSidebarStore';

interface NavHistoryButtonsProps {
  appId: string;
  onNavigate?: (target: string) => void;
}

export const NavHistoryButtons: React.FC<NavHistoryButtonsProps> = ({ appId, onNavigate }) => {
  const { canGoBack, canGoForward, goBack, goForward, setActiveContextual } = useSidebarStore();

  const hasBack = canGoBack(appId);
  const hasForward = canGoForward(appId);

  const handleBack = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasBack) return;
    const target = goBack(appId);
    if (target) {
      setActiveContextual(appId, target);
      if (onNavigate) onNavigate(target);
      window.location.hash = target;
    }
  };

  const handleForward = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasForward) return;
    const target = goForward(appId);
    if (target) {
      setActiveContextual(appId, target);
      if (onNavigate) onNavigate(target);
      window.location.hash = target;
    }
  };

  return (
    <div
      className="inline-flex items-center rounded-[10px] border border-black/10 dark:border-white/10 bg-black/[0.04] dark:bg-white/[0.06] p-0.5 shadow-sm select-none shrink-0"
      data-no-drag="true"
      role="group"
      aria-label="Navigation history"
    >
      {/* Back Button */}
      <button
        onClick={handleBack}
        disabled={!hasBack}
        className={`w-6 h-6 rounded-[10px] flex items-center justify-center transition-all ${
          hasBack
            ? 'text-neutral-700 dark:text-neutral-200 hover:bg-black/10 dark:hover:bg-white/10 active:scale-95 cursor-pointer'
            : 'text-neutral-400 dark:text-neutral-600 opacity-40 cursor-not-allowed'
        }`}
        title="Go back (Alt+Left)"
        aria-label="Go back"
      >
        <ChevronLeft size={14} strokeWidth={2.2} />
      </button>

      {/* Segmented Divider */}
      <div className="w-[1px] h-3.5 bg-black/10 dark:bg-white/10 mx-0.5" />

      {/* Forward Button */}
      <button
        onClick={handleForward}
        disabled={!hasForward}
        className={`w-6 h-6 rounded-[10px] flex items-center justify-center transition-all ${
          hasForward
            ? 'text-neutral-700 dark:text-neutral-200 hover:bg-black/10 dark:hover:bg-white/10 active:scale-95 cursor-pointer'
            : 'text-neutral-400 dark:text-neutral-600 opacity-40 cursor-not-allowed'
        }`}
        title="Go forward (Alt+Right)"
        aria-label="Go forward"
      >
        <ChevronRight size={14} strokeWidth={2.2} />
      </button>
    </div>
  );
};
