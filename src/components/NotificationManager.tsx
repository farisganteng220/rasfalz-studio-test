import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Megaphone, Tag, Newspaper, Pencil, Trash2, X, Check } from 'lucide-react';
import { useNotificationStore, NotificationCategory, NotificationDraft } from '../store/useNotificationStore';
import { APPS } from '../data/apps';
import { useTranslation } from '../i18n';
import { formatNotificationTime } from '../utils/notificationTime';

const CATEGORY_META: Record<
  NotificationCategory,
  { icon: React.ComponentType<{ size?: number; className?: string }>; color: string }
> = {
  announcement: { icon: Megaphone, color: 'text-[#E8212B] bg-[#E8212B]/10' },
  promo: { icon: Tag, color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10' },
  news: { icon: Newspaper, color: 'text-sky-600 dark:text-sky-400 bg-sky-500/10' },
};

const EMPTY_DRAFT: NotificationDraft = {
  category: 'announcement',
  title: '',
  message: '',
  appId: '',
};

const inputClass =
  'w-full rounded-lg bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.08] dark:border-white/[0.08] px-3 py-2 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 outline-none focus:ring-2 focus:ring-[#E8212B]/40 transition-shadow';

export const NotificationManager: React.FC = () => {
  const { t, language } = useTranslation();
  const {
    notifications,
    isManagerOpen,
    closeManager,
    addNotification,
    updateNotification,
    removeNotification,
  } = useNotificationStore();

  const [draft, setDraft] = useState<NotificationDraft>(EMPTY_DRAFT);
  const [editingId, setEditingId] = useState<string | null>(null);

  const isEditing = editingId !== null;
  const canSubmit = draft.title.trim().length > 0 && draft.message.trim().length > 0;

  const sortedNotifications = useMemo(
    () =>
      [...notifications].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [notifications]
  );

  const resetForm = () => {
    setDraft(EMPTY_DRAFT);
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const payload: NotificationDraft = {
      ...draft,
      title: draft.title.trim(),
      message: draft.message.trim(),
      appId: draft.appId || undefined,
    };

    if (isEditing) updateNotification(editingId, payload);
    else addNotification(payload);

    resetForm();
  };

  const handleEdit = (id: string) => {
    const item = notifications.find((notification) => notification.id === id);
    if (!item) return;
    setEditingId(item.id);
    setDraft({
      category: item.category,
      title: item.title,
      message: item.message,
      appId: item.appId || '',
    });
  };

  return (
    <AnimatePresence>
      {isManagerOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeManager}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={t('notifications.manager_title')}
            className="relative z-10 w-full max-w-lg max-h-[88dvh] overflow-y-auto rounded-xl bg-white dark:bg-[#151517] border border-black/[0.08] dark:border-white/[0.08] shadow-2xl text-neutral-900 dark:text-[#EDEDED] p-4 sm:p-5 space-y-4"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <h2 className="font-sans text-base font-semibold tracking-tight">
                  {t('notifications.manager_title')}
                </h2>
                <p className="font-sans text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  {t('notifications.manager_desc')}
                </p>
              </div>
              <button
                type="button"
                onClick={closeManager}
                aria-label={t('common.close')}
                className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-black/[0.05] dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/[0.06] transition-colors shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                  {t('notifications.field_category')}
                </label>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-black/[0.04] dark:bg-white/[0.04]">
                  {(Object.keys(CATEGORY_META) as NotificationCategory[]).map((category) => {
                    const Icon = CATEGORY_META[category].icon;
                    const active = draft.category === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, category }))}
                        className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md font-mono text-[10px] uppercase tracking-wider transition-colors ${
                          active
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold'
                            : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon size={12} />
                        <span>{t(`notifications.category_${category}`)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="notif-title" className="font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                  {t('notifications.field_title')}
                </label>
                <input
                  id="notif-title"
                  value={draft.title}
                  onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder={t('notifications.field_title_placeholder')}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="notif-message" className="font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                  {t('notifications.field_message')}
                </label>
                <textarea
                  id="notif-message"
                  value={draft.message}
                  onChange={(e) => setDraft((prev) => ({ ...prev, message: e.target.value }))}
                  placeholder={t('notifications.field_message_placeholder')}
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="notif-destination" className="font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                  {t('notifications.field_destination')}
                </label>
                <select
                  id="notif-destination"
                  value={draft.appId || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, appId: e.target.value }))}
                  className={inputClass}
                >
                  <option value="">{t('notifications.destination_none')}</option>
                  {APPS.map((app) => (
                    <option key={app.id} value={app.id}>
                      {t(`apps.${app.id}.name`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="px-4 py-2 rounded-full bg-neutral-900 text-white dark:bg-white dark:text-black font-mono text-[11px] font-medium uppercase tracking-wider flex items-center gap-2 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Check size={13} />
                  <span>{isEditing ? t('notifications.save_changes') : t('notifications.publish')}</span>
                </button>
                {isEditing && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-3.5 py-2 rounded-full font-mono text-[11px] uppercase tracking-wider text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
                  >
                    {t('notifications.cancel_edit')}
                  </button>
                )}
              </div>
            </form>

            {/* Existing notifications */}
            <div className="space-y-2 pt-1 border-t border-black/[0.06] dark:border-white/[0.06]">
              <p className="pt-3 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                {t('notifications.published_list')} ({sortedNotifications.length})
              </p>

              {sortedNotifications.length === 0 ? (
                <p className="py-4 text-center font-sans text-xs text-neutral-500 dark:text-neutral-400">
                  {t('notifications.empty_list')}
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {sortedNotifications.map((item) => {
                    const meta = CATEGORY_META[item.category];
                    const Icon = meta.icon;
                    return (
                      <li
                        key={item.id}
                        className={`flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors ${
                          editingId === item.id
                            ? 'bg-[#E8212B]/[0.06]'
                            : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                        }`}
                      >
                        <span className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${meta.color}`}>
                          <Icon size={13} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-sans text-xs font-medium text-neutral-900 dark:text-neutral-100 truncate">
                            {item.title}
                          </p>
                          <p className="font-mono text-[10px] text-neutral-400 dark:text-neutral-500">
                            {t(`notifications.category_${item.category}`)} ·{' '}
                            {formatNotificationTime(item.createdAt, language)}
                          </p>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEdit(item.id)}
                            aria-label={t('notifications.edit')}
                            title={t('notifications.edit')}
                            className="w-7 h-7 rounded-md flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-black/[0.05] dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/[0.06] transition-colors"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeNotification(item.id)}
                            aria-label={t('notifications.delete')}
                            title={t('notifications.delete')}
                            className="w-7 h-7 rounded-md flex items-center justify-center text-neutral-500 hover:text-[#E8212B] hover:bg-[#E8212B]/10 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default NotificationManager;
