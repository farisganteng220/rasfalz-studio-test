/**
 * Human-friendly notification timestamp for ID/EN.
 * < 1 minute -> "Baru saja", < 1 hour -> "x menit lalu",
 * < 24 hours -> "x jam lalu", yesterday -> "Kemarin", else a short date.
 */
export const formatNotificationTime = (
  iso: string,
  language: 'id' | 'en'
): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const id = language === 'id';

  if (diffMinutes < 1) return id ? 'Baru saja' : 'Just now';
  if (diffMinutes < 60) {
    return id ? `${diffMinutes} menit lalu` : `${diffMinutes}m ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return id ? `${diffHours} jam lalu` : `${diffHours}h ago`;
  }

  const now = new Date();
  const isYesterday = diffHours < 48 && now.getDate() - date.getDate() === 1;
  if (isYesterday) return id ? 'Kemarin' : 'Yesterday';

  return date.toLocaleDateString(id ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
  });
};

export default formatNotificationTime;
