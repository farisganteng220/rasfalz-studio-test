import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  X,
  Megaphone,
  Tag,
  Newspaper,
  Trash2,
  CheckCircle2,
  VolumeX,
  Settings2,
} from 'lucide-react';
import { useWindowStore } from '../store/useWindowStore';
import { useNotificationStore, NotificationCategory } from '../store/useNotificationStore';
import { useTranslation } from '../i18n';
import { formatNotificationTime } from '../utils/notificationTime';

const CATEGORY_ICON: Record<
  NotificationCategory,
  { icon: React.ReactNode; iconBg: string }
> = {
  announcement: {
    icon: <Megaphone size={15} />,
    iconBg: 'bg-[#E8212B]/15 text-[#E8212B] dark:text-[#FF5A5F]',
  },
  promo: {
    icon: <Tag size={15} />,
    iconBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
  news: {
    icon: <Newspaper size={15} />,
    iconBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  },
};

export const NotificationShade: React.FC = () => {
  const { t, language } = useTranslation();
  const { isNotificationShadeOpen, toggleNotificationShade, openWindow } = useWindowStore();
  const {
    notifications,
    dismissedIds,
    dismiss,
    dismissAll,
    openManager,
    isServerMode,
    hydrateFromServer,
  } = useNotificationStore();
  const [dndActive, setDndActive] = useState(false);

  // Refresh shared notifications whenever the center opens.
  useEffect(() => {
    if (isNotificationShadeOpen) void hydrateFromServer();
  }, [isNotificationShadeOpen, hydrateFromServer]);

  if (!isNotificationShadeOpen) return null;

  const activeNotifications = notifications.filter((n) => !dismissedIds.includes(n.id));

  const handleDismiss = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    dismiss(id);
  };

  const handleClearAll = () => {
    dismissAll();
  };

  const handleOpenNotification = (appId?: string) => {
    if (appId) {
      openWindow(appId, t(`apps.${appId}.name`));
    }
    toggleNotificationShade(false);
  };

  const handleManage = () => {
    toggleNotificationShade(false);
    openManager();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 pointer-events-auto">
        {/* Transparent backdrop to click and close */}
        <div
          className="fixed inset-0 bg-black/25 backdrop-blur-[2px] transition-opacity"
          onClick={() => toggleNotificationShade(false)}
        />

        {/* Anchored Notification Panel (Top-Right, Desktop/Tablet Optimized) */}
        <motion.div
          initial={{ opacity: 0, y: -14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -14, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          className="fixed top-10 right-4 sm:right-6 z-50 w-[390px] max-w-[calc(100vw-32px)] rounded-[15px] bg-white/95 dark:bg-[#121315]/95 backdrop-blur-2xl border border-black/10 dark:border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.15)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)] text-neutral-900 dark:text-white p-4 select-none flex flex-col gap-3 font-sans overflow-hidden max-h-[82vh]"
          role="dialog"
          aria-modal="true"
          aria-label={t('notifications.title')}
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between pb-2 border-b border-black/10 dark:border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-neutral-800 dark:text-white">
                <Bell size={13} />
              </div>
              <span className="font-mono text-xs font-bold tracking-wider text-neutral-900 dark:text-white uppercase">
                {t('notifications.title')}
              </span>
              {activeNotifications.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#E8212B] text-white text-[9px] font-mono font-bold leading-none">
                  {activeNotifications.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {activeNotifications.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="px-2 py-1 rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/15 text-neutral-600 hover:text-black dark:text-neutral-400 dark:hover:text-white text-[10px] font-mono flex items-center gap-1 transition-colors"
                  title={t('notifications.clear_all')}
                >
                  <Trash2 size={11} />
                  <span>{t('notifications.clear_all')}</span>
                </button>
              )}

              <button
                onClick={() => toggleNotificationShade(false)}
                className="w-7 h-7 rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/15 text-neutral-600 hover:text-black dark:text-neutral-300 dark:hover:text-white flex items-center justify-center transition-colors focus:outline-none"
                aria-label={t('common.close')}
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Do Not Disturb Toggle Bar */}
          <div className="flex items-center justify-between p-2 rounded-[15px] bg-neutral-100 dark:bg-[#1C1D21] border border-black/5 dark:border-white/5 text-xs">
            <div className="flex items-center gap-2 text-neutral-700 dark:text-neutral-300">
              <VolumeX size={14} className={dndActive ? 'text-amber-500 dark:text-amber-400' : 'text-neutral-400 dark:text-neutral-500'} />
              <span className="text-[11px] font-medium">{t('notifications.dnd_label')}</span>
            </div>
            <button
              onClick={() => setDndActive(!dndActive)}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold transition-colors ${
                dndActive
                  ? 'bg-amber-500 dark:bg-amber-400 text-black'
                  : 'bg-black/5 hover:bg-black/10 dark:bg-white/10 text-neutral-600 dark:text-neutral-400 dark:hover:bg-white/20'
              }`}
            >
              {dndActive ? t('notifications.dnd_active') : t('notifications.dnd_inactive')}
            </button>
          </div>

          {/* Notification Items List */}
          <div className="space-y-2 overflow-y-auto max-h-[50vh] pr-1 scrollbar-thin">
            {activeNotifications.length > 0 ? (
              activeNotifications.map((item) => {
                const meta = CATEGORY_ICON[item.category] || CATEGORY_ICON.announcement;
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => handleOpenNotification(item.appId)}
                    className={`p-3 rounded-[15px] bg-neutral-50 hover:bg-neutral-100/90 dark:bg-[#1C1D21] dark:hover:bg-[#232429] border border-black/5 dark:border-white/5 flex items-start gap-3 transition-all group relative ${
                      item.appId ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    {/* Leading Icon */}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${meta.iconBg}`}
                    >
                      {meta.icon}
                    </div>

                    {/* Body Content */}
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[9px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex-shrink-0">
                          {t(`notifications.category_${item.category}`)}
                        </span>
                        <span className="font-mono text-[9px] text-neutral-500 dark:text-neutral-400 flex-shrink-0">
                          {formatNotificationTime(item.createdAt, language)}
                        </span>
                      </div>
                      <p className="font-sans text-xs font-bold text-neutral-900 dark:text-white mt-0.5 leading-snug">
                        {item.title}
                      </p>
                      <p className="font-sans text-[11px] text-neutral-600 dark:text-neutral-300 mt-0.5 leading-snug line-clamp-2">
                        {item.message}
                      </p>
                    </div>

                    {/* Hover Dismiss Button */}
                    <button
                      onClick={(e) => handleDismiss(e, item.id)}
                      className="absolute top-2.5 right-2.5 p-1 rounded-full text-neutral-400 hover:text-neutral-900 hover:bg-black/5 dark:text-neutral-500 dark:hover:text-white dark:hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"
                      title={t('notifications.dismiss')}
                      aria-label={t('notifications.dismiss')}
                    >
                      <X size={12} />
                    </button>
                  </motion.div>
                );
              })
            ) : (
              /* Empty State */
              <div className="py-8 flex flex-col items-center justify-center text-center text-neutral-500 dark:text-neutral-400 space-y-2">
                <div className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-1">
                  <CheckCircle2 size={20} />
                </div>
                <span className="font-mono text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider">
                  {t('notifications.no_notifications')}
                </span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400 max-w-[220px]">
                  {t('notifications.no_notifications')}
                </span>
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="pt-1.5 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[10px] font-mono text-neutral-500 dark:text-neutral-400">
            <span>{t('notifications.title')}</span>
            {!isServerMode && (
              <button
                onClick={handleManage}
                className="flex items-center gap-1 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
              >
                <Settings2 size={11} />
                {t('notifications.manage')}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default NotificationShade;
