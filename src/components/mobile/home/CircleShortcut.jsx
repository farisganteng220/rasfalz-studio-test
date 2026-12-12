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
      className="w-full h-full rounded-[18px] bg-white/90 dark:bg-[#151716] border border-black/[0.06] dark:border-white/[0.07] text-[#121312] dark:text-[#EEF1EE] flex items-center justify-center transition-all duration-150 active:scale-[0.93] outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] shadow-[0_1px_2px_rgba(0,0,0,0.04)] shrink-0 p-0 group"
    >
      {IconComponent && <IconComponent size={21} strokeWidth={1.7} className="m-auto opacity-85 group-hover:opacity-100 transition-opacity" />}
    </button>
  );
};

export default CircleShortcut;
