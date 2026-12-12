import React from 'react';

/**
 * WallpaperPattern
 * SVG repeating geometric pattern (rings, diagonal hatch lines, zig-zags/stairs, dot grid)
 * Opacity: 0.28 - 0.35 over pure black #000000
 * Pure vector, feather-light, static without parallax overhead
 */
export const WallpaperPattern = ({ opacity = 0.32, className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none select-none overflow-hidden z-0 bg-[#F4F4F6] dark:bg-[#000000] transition-colors duration-300 ${className}`}
    >
      <svg
        className="w-full h-full text-black/25 dark:text-[#6B6F6D] transition-colors duration-300"
        xmlns="http://www.w3.org/2000/svg"
        style={{ opacity }}
      >
        <defs>
          {/* Main Nothing OS Geometric Pattern Tile (120px x 120px) */}
          <pattern
            id="nothing-geo-mesh"
            width="120"
            height="120"
            patternUnits="userSpaceOnUse"
          >
            {/* 1. Dot-matrix background points */}
            <circle cx="10" cy="10" r="1" fill="currentColor" />
            <circle cx="30" cy="10" r="1" fill="currentColor" />
            <circle cx="50" cy="10" r="1" fill="currentColor" />
            <circle cx="70" cy="10" r="1" fill="currentColor" />
            <circle cx="90" cy="10" r="1" fill="currentColor" />
            <circle cx="110" cy="10" r="1" fill="currentColor" />

            <circle cx="10" cy="30" r="1" fill="currentColor" />
            <circle cx="110" cy="30" r="1" fill="currentColor" />

            <circle cx="10" cy="50" r="1" fill="currentColor" />
            <circle cx="110" cy="50" r="1" fill="currentColor" />

            <circle cx="10" cy="70" r="1" fill="currentColor" />
            <circle cx="110" cy="70" r="1" fill="currentColor" />

            <circle cx="10" cy="90" r="1" fill="currentColor" />
            <circle cx="110" cy="90" r="1" fill="currentColor" />

            <circle cx="10" cy="110" r="1" fill="currentColor" />
            <circle cx="30" cy="110" r="1" fill="currentColor" />
            <circle cx="50" cy="110" r="1" fill="currentColor" />
            <circle cx="70" cy="110" r="1" fill="currentColor" />
            <circle cx="90" cy="110" r="1" fill="currentColor" />
            <circle cx="110" cy="110" r="1" fill="currentColor" />

            {/* 2. Concentric Rings / Glyph Circles */}
            <circle
              cx="60"
              cy="60"
              r="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
              strokeDasharray="2 3"
            />
            <circle
              cx="60"
              cy="60"
              r="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
            />
            <circle cx="60" cy="60" r="2.5" fill="currentColor" />

            {/* 3. 45° Diagonal Hatch Lines (Top-Right quadrant) */}
            <line x1="88" y1="12" x2="108" y2="32" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
            <line x1="94" y1="12" x2="114" y2="32" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
            <line x1="100" y1="12" x2="120" y2="32" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />

            {/* 4. Stepped / Zig-Zag Staircase Lines (Bottom-Left quadrant) */}
            <path
              d="M 12 88 L 22 88 L 22 98 L 32 98 L 32 108"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeLinejoin="miter"
            />
            <path
              d="M 22 82 L 32 82 L 32 92 L 42 92"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
              strokeLinejoin="miter"
            />
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#nothing-geo-mesh)" />
      </svg>
    </div>
  );
};

export default WallpaperPattern;
