import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDeviceStore } from '../store/useDeviceStore';

export const HomeIndicator: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setDrawerOpen, setNotificationShadeOpen, playHapticClick } = useDeviceStore();

  const handleHomeClick = () => {
    playHapticClick();
    setDrawerOpen(false);
    setNotificationShadeOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <div
      onClick={handleHomeClick}
      className="w-full h-6 pb-2 flex items-center justify-center cursor-pointer select-none active:scale-95 transition-transform z-50"
      title="Tap to return Home"
      aria-label="Home indicator bar"
    >
      <div className="w-[120px] h-[4px] rounded-full bg-black/40 hover:bg-black/60 dark:bg-white/70 dark:hover:bg-white transition-colors shadow-sm" />
    </div>
  );
};
