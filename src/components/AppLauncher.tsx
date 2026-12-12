import React from 'react';
import { DesktopAppDrawer } from './drawer/DesktopAppDrawer';

export interface AppLauncherProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectApp?: (appId: string) => void;
}

export const AppLauncher: React.FC<AppLauncherProps> = ({
  isOpen,
  onClose,
  onSelectApp,
}) => {
  return (
    <DesktopAppDrawer
      isOpen={isOpen}
      onClose={onClose}
      onSelectApp={onSelectApp}
    />
  );
};

export default AppLauncher;
