import React from 'react';
import * as LucideIcons from 'lucide-react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  size?: number;
  className?: string;
}

export const AppIcon: React.FC<IconProps> = ({ name, size = 20, className = '', ...props }) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconComponent = (LucideIcons as any)[name] || LucideIcons.AppWindow;
  return <IconComponent size={size} className={className} {...props} />;
};

export { AppSquircleIcon, renderMacGlyph } from './common/AppSquircleIcon';

