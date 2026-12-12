import React, { useMemo } from 'react';
import { AppIcon } from './AppIcon';
import { dockApps } from '../../../config/homeApps';
import { useTranslation } from '../../../i18n';

export const Dock = ({ onOpenApp }) => {
  const { t } = useTranslation();

  const localizedDockApps = useMemo(() => {
    return dockApps.map((app) => ({
      ...app,
      name: t(`dock.app_${app.id}`) || t(`apps.${app.id}.name`) || app.name,
    }));
  }, [t]);

  return (
    <nav
      role="navigation"
      aria-label={t('dock.nav_label')}
      className="w-full flex items-center justify-between px-1.5 py-0 select-none z-20 shrink-0"
    >
      {localizedDockApps.map((app) => (
        <AppIcon
          key={app.id}
          id={app.id}
          name={app.name}
          icon={app.icon}
          route={app.route}
          onOpenApp={onOpenApp}
        />
      ))}
    </nav>
  );
};

export default Dock;
