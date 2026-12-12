import React, { useState, useRef } from 'react';
import * as Icons from 'lucide-react';
import { useTranslation } from '../../../i18n';

export const AppIcon = ({
  id,
  name,
  icon,
  url,
  route,
  onOpenApp,
}) => {
  const { t } = useTranslation();
  const [showMenu, setShowMenu] = useState(false);
  const [isPressing, setIsPressing] = useState(false);
  const pressTimer = useRef(null);

  // Dynamic Lucide icon resolution
  // @ts-ignore
  const IconComponent = Icons[icon] || Icons.Circle;

  const handlePressStart = () => {
    setIsPressing(true);
    pressTimer.current = setTimeout(() => {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate(12); } catch (_) {}
      }
      setShowMenu(true);
      setIsPressing(false);
    }, 450);
  };

  const handlePressEnd = () => {
    setIsPressing(false);
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
    }
  };

  const handleClick = () => {
    if (showMenu) {
      setShowMenu(false);
      return;
    }

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }

    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }

    if (onOpenApp) {
      onOpenApp(id, route);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Lingkaran Putih-Es Diameter 58px-60px (52px pada layar <360px) dengan Border Mikro */}
      <button
        type="button"
        onClick={handleClick}
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressEnd}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        aria-label={name}
        title={name}
        className={`w-[52px] h-[52px] min-[360px]:w-[58px] min-[360px]:h-[58px] sm:w-[60px] sm:h-[60px] min-w-[44px] min-h-[44px] rounded-full bg-[#F4F4F6] border border-white/40 shadow-[0_2px_8px_rgba(0,0,0,0.04)] text-[#111111] flex items-center justify-center focus-visible:ring-2 focus-visible:ring-[#E5202A] outline-none transition-transform duration-150 cursor-pointer ${
          isPressing ? 'scale-[0.94]' : 'active:scale-[0.94]'
        }`}
      >
        <IconComponent
          size={23}
          strokeWidth={1.8}
          className="text-[#111111] max-[359px]:w-5 max-[359px]:h-5"
        />
      </button>

      {/* Long-Press (>450ms): Pill Hitam Mikro Berisi "Buka" dengan Frosted Blur */}
      {showMenu && (
        <>
          <div
            onClick={() => setShowMenu(false)}
            className="fixed inset-0 z-40 bg-transparent"
          />
          <div className="absolute -top-10 z-50 bg-[#111111]/95 backdrop-blur-md text-white rounded-full px-3 py-1 shadow-lg border border-white/10 flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => {
                setShowMenu(false);
                if (url) window.open(url, '_blank', 'noopener,noreferrer');
                else if (onOpenApp) onOpenApp(id, route);
              }}
              className="text-[10.5px] font-sans font-semibold tracking-wide text-white hover:text-[#E5202A] transition-colors"
            >
              {t('common.open')}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AppIcon;
