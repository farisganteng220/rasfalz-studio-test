/** Base URL of the Telegram bot server (Railway/Render/VPS), empty when unset. */
export const CONTENT_API_BASE = (
  (import.meta.env.VITE_CONTENT_API as string | undefined) ||
  (import.meta.env.VITE_NOTIFICATIONS_API as string | undefined) ||
  ''
)
  .trim()
  .replace(/\/+$/, '');

/** Turn a server-relative media path ("/media/x.jpg") into an absolute URL. */
export function resolveMediaUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const raw = value.trim();
  if (!raw) return undefined;
  if (/^(https?:|data:|blob:)/i.test(raw)) return raw;
  if (!CONTENT_API_BASE) return raw;
  return `${CONTENT_API_BASE}${raw.startsWith('/') ? '' : '/'}${raw}`;
}

/** Fetch a JSON array from the bot server; [] when unset or unreachable. */
export async function fetchContentList(path: string): Promise<unknown[]> {
  if (!CONTENT_API_BASE) return [];
  try {
    // Cache buster: browsers/CDNs can keep old API JSON after a bot post.
    const separator = path.includes('?') ? '&' : '?';
    const response = await fetch(`${CONTENT_API_BASE}${path}${separator}_=${Date.now()}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!response.ok) return [];
    const payload = await response.json();
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.items)) return payload.items;
    return [];
  } catch {
    return [];
  }
}
