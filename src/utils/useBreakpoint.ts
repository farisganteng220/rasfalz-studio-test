import { useState, useEffect } from 'react';

const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

/**
 * Hook to detect whether the viewport width is at or above a given Tailwind breakpoint.
 * Defaults to 'md' (768px). Returns true if window width >= 768px, false if mobile (< 768px).
 */
export function useBreakpoint(breakpoint: keyof typeof breakpoints = 'md'): boolean {
  const [isAbove, setIsAbove] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= breakpoints[breakpoint];
  });

  useEffect(() => {
    const checkBreakpoint = () => {
      setIsAbove(window.innerWidth >= breakpoints[breakpoint]);
    };

    checkBreakpoint();
    window.addEventListener('resize', checkBreakpoint);
    return () => window.removeEventListener('resize', checkBreakpoint);
  }, [breakpoint]);

  return isAbove;
}
