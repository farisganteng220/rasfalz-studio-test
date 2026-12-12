import React, { useEffect } from 'react';

interface PhoneShellProps {
  children: React.ReactNode;
}

/**
 * Track the visible viewport (visualViewport) so the mobile UI always ends
 * above the browser bottom bar, including browsers without dvh support.
 * Values are written to CSS vars used by the shell and fixed overlays.
 */
const useVisibleViewport = () => {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;

    const apply = () => {
      frame = 0;
      const vv = window.visualViewport;
      const height = vv ? vv.height : window.innerHeight;
      const top = vv ? vv.offsetTop : 0;
      root.style.setProperty('--app-vh', `${Math.round(height)}px`);
      root.style.setProperty('--app-vtop', `${Math.round(top)}px`);
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(apply);
    };

    apply();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', schedule);
    vv?.addEventListener('scroll', schedule);
    window.addEventListener('resize', schedule);
    window.addEventListener('orientationchange', schedule);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      vv?.removeEventListener('resize', schedule);
      vv?.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('orientationchange', schedule);
      root.style.removeProperty('--app-vh');
      root.style.removeProperty('--app-vtop');
    };
  }, []);
};

export const PhoneShell: React.FC<PhoneShellProps> = ({ children }) => {
  useVisibleViewport();

  return (
    <div
      style={{ height: 'var(--app-vh)' }}
      className="w-full max-w-full h-screen h-dvh bg-[#F4F4F6] dark:bg-[#000000] text-[#121312] dark:text-[#EEF1EE] flex flex-col overflow-hidden overflow-x-hidden relative select-none font-sans pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] transition-colors duration-300"
    >
      {children}
    </div>
  );
};

export default PhoneShell;
