import React from 'react';
import { DrawerGrid } from './DrawerGrid';
import { AppDefinition } from '../../../types';

export interface DrawerPageProps {
  apps: AppDefinition[];
  onOpenApp: (app: AppDefinition) => void;
  onContextMenuApp?: (app: AppDefinition, e: React.MouseEvent) => void;
}

export const DrawerPage: React.FC<DrawerPageProps> = ({
  apps,
  onOpenApp,
  onContextMenuApp,
}) => {
  return (
    <div className="w-full flex items-center justify-center px-6 sm:px-12">
      <DrawerGrid
        apps={apps}
        onOpenApp={onOpenApp}
        onContextMenuApp={onContextMenuApp}
      />
    </div>
  );
};
