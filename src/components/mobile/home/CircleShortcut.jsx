import React from 'react';

/**
 * CircleShortcut
 * Tombol tile shortcut bulat kecil berdiameter ±54-56px
 * Berlatar gelap #161A18 dengan ikon putih tulang #EEF1EE
 */
export const CircleShortcut = ({
  id,
  name,
  icon: IconComponent,
  route,
  onOpenApp,
}) => {
  const handleClick = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    if (onOpenApp) {
      onOpenApp(id, route);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={name}
      title={name}
      className="w-full h-full rounded-[15px] min-[390px]:rounded-[15px] bg-white dark:bg-[#1A1C1B] border border-black/[0.08] dark:border-white/[0.08] backdrop-blur-xl text-[#121312] dark:text-[#EEF1EE] flex items-center justify-center transition-all duration-150 active:scale-[0.93] outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] shadow-sm hover:border-black/15 dark:hover:border-white/10 shrink-0 p-0"
    >
      {IconComponent && <IconComponent size={22} strokeWidth={1.8} className="text-[#121312] dark:text-[#EEF1EE] m-auto" />}
    </button>
  );
};

export default CircleShortcut;
