import React from 'react';

/**
 * DotIcon
 * Pixel/dot-matrix SVG icon renderer (cloud, cup)
 * Formed from discrete circular dots in Nothing OS hardware language
 */
export const DotIcon = ({
  type = 'cloud',
  size = 48,
  color = 'currentColor',
  isBlinking = false,
  className = '',
}) => {
  // Cloud Dot Grid Matrix (approx 12 x 8)
  const cloudDots = [
    // Top center bump
    { cx: 20, cy: 10 }, { cx: 24, cy: 10 }, { cx: 28, cy: 10 },
    { cx: 16, cy: 14 }, { cx: 20, cy: 14 }, { cx: 24, cy: 14 }, { cx: 28, cy: 14 }, { cx: 32, cy: 14 },
    // Left & right puffy bulges
    { cx: 12, cy: 18 }, { cx: 16, cy: 18 }, { cx: 20, cy: 18 }, { cx: 24, cy: 18 }, { cx: 28, cy: 18 }, { cx: 32, cy: 18 }, { cx: 36, cy: 18 },
    { cx: 8, cy: 22 }, { cx: 12, cy: 22 }, { cx: 16, cy: 22 }, { cx: 20, cy: 22 }, { cx: 24, cy: 22 }, { cx: 28, cy: 22 }, { cx: 32, cy: 22 }, { cx: 36, cy: 22 }, { cx: 40, cy: 22 },
    // Flat bottom row
    { cx: 8, cy: 26 }, { cx: 12, cy: 26 }, { cx: 16, cy: 26 }, { cx: 20, cy: 26 }, { cx: 24, cy: 26 }, { cx: 28, cy: 26 }, { cx: 32, cy: 26 }, { cx: 36, cy: 26 }, { cx: 40, cy: 26 },
    { cx: 12, cy: 30 }, { cx: 16, cy: 30 }, { cx: 20, cy: 30 }, { cx: 24, cy: 30 }, { cx: 28, cy: 30 }, { cx: 32, cy: 30 }, { cx: 36, cy: 30 },
  ];

  // Drink/Coffee Cup Dot Grid Matrix
  const cupDots = [
    // Steam
    { cx: 18, cy: 6 }, { cx: 26, cy: 6 },
    { cx: 22, cy: 10 }, { cx: 30, cy: 10 },
    // Cup rim
    { cx: 14, cy: 15 }, { cx: 18, cy: 15 }, { cx: 22, cy: 15 }, { cx: 26, cy: 15 }, { cx: 30, cy: 15 }, { cx: 34, cy: 15 },
    // Cup upper body
    { cx: 14, cy: 19 }, { cx: 18, cy: 19 }, { cx: 22, cy: 19 }, { cx: 26, cy: 19 }, { cx: 30, cy: 19 }, { cx: 34, cy: 19 }, { cx: 38, cy: 19 },
    // Cup mid body & handle
    { cx: 14, cy: 23 }, { cx: 18, cy: 23 }, { cx: 22, cy: 23 }, { cx: 26, cy: 23 }, { cx: 30, cy: 23 }, { cx: 34, cy: 23 }, { cx: 42, cy: 23 },
    { cx: 16, cy: 27 }, { cx: 20, cy: 27 }, { cx: 24, cy: 27 }, { cx: 28, cy: 27 }, { cx: 32, cy: 27 }, { cx: 42, cy: 27 },
    // Cup lower body & handle connect
    { cx: 18, cy: 31 }, { cx: 22, cy: 31 }, { cx: 26, cy: 31 }, { cx: 30, cy: 31 }, { cx: 38, cy: 31 },
    // Cup base
    { cx: 20, cy: 35 }, { cx: 24, cy: 35 }, { cx: 28, cy: 35 },
  ];

  const dots = type === 'cup' ? cupDots : cloudDots;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none transition-all duration-150 ${isBlinking ? 'animate-pulse opacity-40' : 'opacity-100'} ${className}`}
    >
      {dots.map((dot, idx) => (
        <circle
          key={idx}
          cx={dot.cx}
          cy={dot.cy}
          r={1.65}
          fill={color}
          className={isBlinking ? 'transition-opacity duration-100' : ''}
          style={
            isBlinking
              ? {
                  animation: `nothingDotFlicker 0.35s ease-in-out infinite alternate ${
                    (idx % 5) * 0.05
                  }s`,
                }
              : {}
          }
        />
      ))}
    </svg>
  );
};

export default DotIcon;
