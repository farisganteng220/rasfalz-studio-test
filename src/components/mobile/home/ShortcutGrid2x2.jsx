import React, { useMemo } from 'react';
import { ShoppingBag, Eye } from 'lucide-react';
import { CircleShortcut } from './CircleShortcut';
import { useTranslation } from '../../../i18n';

/**
 * ShortcutGrid2x2 (Shortcut Homepage Mobile)
 * Tile bulat kecil shortcut aplikasi: Shop/Order dan Aksesibilitas
 * Khusus smartphone: shortcut Musik & Berita telah dihapus.
 */
export const ShortcutGrid2x2 = ({ onOpenApp }) => {
  const { t } = useTranslation();

  const apps = useMemo(() => [
    { id: 'shop', name: t('apps.shop.name'), icon: ShoppingBag, route: '/shop' },
    { id: 'accessibility', name: t('apps.accessibility.name'), icon: Eye, route: '/accessibility' },
  ], [t]);

  return (
    <div className="w-full h-full grid grid-cols-2 gap-[var(--gap)] place-items-stretch bg-transparent border-0 shadow-none overflow-visible p-0">
      {apps.map((app) => (
        <CircleShortcut
          key={app.id}
          id={app.id}
          name={app.name}
          icon={app.icon}
          route={app.route}
          onOpenApp={onOpenApp}
        />
      ))}
    </div>
  );
};

export default ShortcutGrid2x2;
