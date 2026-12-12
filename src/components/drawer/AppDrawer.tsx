import React from 'react';
import { useBreakpoint } from '../../utils/useBreakpoint';
import { MobileAppDrawer } from './MobileAppDrawer';
import { DesktopAppDrawer, type DesktopAppDrawerProps } from './DesktopAppDrawer';

// Re-export subcomponents for modular usage as outlined in Section 9
export { DrawerTrigger } from './DrawerTrigger';
export { DrawerSearch } from './DrawerSearch';
export { DrawerSuggested } from './DrawerSuggested';
export { DrawerGroup } from './DrawerGroup';
export { AppIcon } from './AppIcon';
export { DrawerPagination } from './DrawerPagination';
export { DRAWER_APPS, DRAWER_GROUPS, type DrawerAppItem } from './drawerApps';
export { MobileAppDrawer } from './MobileAppDrawer';
export { DesktopAppDrawer } from './DesktopAppDrawer';

export interface AppDrawerProps extends DesktopAppDrawerProps {}

export const AppDrawer: React.FC<AppDrawerProps> = (props) => {
  const isDesktop = useBreakpoint('md');

  if (isDesktop) {
    return <DesktopAppDrawer {...props} />;
  }

  return <MobileAppDrawer />;
};

export default AppDrawer;
