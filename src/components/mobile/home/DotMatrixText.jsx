import React from 'react';

/**
 * DotMatrixText
 * Reusable dot-matrix typography wrapper
 * Uses 'Doto' or 'DotGothic16' from Google Fonts with 'Space Mono' fallback
 */
export const DotMatrixText = ({
  children,
  as: Component = 'span',
  className = '',
  tabular = true,
  style = {},
  ...props
}) => {
  return (
    <Component
      className={`tracking-normal ${tabular ? 'tabular-nums' : ''} ${className}`}
      style={{
        fontFamily: '"Doto", "DotGothic16", "Space Mono", monospace',
        fontFeatureSettings: tabular ? '"tnum"' : 'normal',
        ...style,
      }}
      {...props}
    >
      {children}
    </Component>
  );
};

export default DotMatrixText;
