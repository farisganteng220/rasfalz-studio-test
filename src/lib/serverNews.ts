import type { NewsArticle } from '../config/siteConfig';
import { CONTENT_API_BASE, resolveMediaUrl } from './serverApi';

const CATEGORIES = new Set<NewsArticle['category']>([
  'STUDIO',
  'DESIGN',
  'SYSTEM',
  'AUDIO',
  'PENGUMUMAN',
  'PROMOSI',
]);

const BENTO_TYPES = new Set<NewsArticle['bentoType']>([
  'hero-2x2',
  'square-1x1',
  'vertical-log',
  'wide-2x1',
]);

function toNewsArticle(value: unknown): NewsArticle | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;

  if (typeof item.id !== 'string' || typeof item.title !== 'string') return null;
  const excerpt = typeof item.excerpt === 'string' ? item.excerpt : '';
  const contentSource = item.content;
  const content = Array.isArray(contentSource)
    ? contentSource.filter((part): part is string => typeof part === 'string').join('\n\n')
    : typeof contentSource === 'string'
      ? contentSource
      : excerpt;

  const rawCategory = String(item.category || '').toUpperCase();
  const category = CATEGORIES.has(rawCategory as NewsArticle['category'])
    ? (rawCategory as NewsArticle['category'])
    : 'STUDIO';

  const rawBento = String(item.bentoType || '');
  const bentoType = BENTO_TYPES.has(rawBento as NewsArticle['bentoType'])
    ? (rawBento as NewsArticle['bentoType'])
    : 'square-1x1';

  const createdAt = typeof item.createdAt === 'string' ? item.createdAt : '';
  const date =
    typeof item.date === 'string' && item.date
      ? item.date
      : createdAt
        ? new Date(createdAt)
            .toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
            .toUpperCase()
        : '';

  return {
    id: item.id,
    title: item.title,
    excerpt,
    category,
    date,
    timestamp: createdAt || undefined,
    readTime:
      typeof item.readTime === 'string' && item.readTime ? item.readTime : '3 MIN READ',
    coverImage: resolveMediaUrl(item.coverImage),
    bentoType,
    isFresh: true,
    content,
  };
}

/** Empty array when no content API is configured or the server is unreachable. */
export async function fetchServerNews(): Promise<NewsArticle[]> {
  if (!CONTENT_API_BASE) return [];
  try {
    // Cache buster: keep the list fresh after a Telegram post.
    const response = await fetch(`${CONTENT_API_BASE}/api/news?_=${Date.now()}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!response.ok) return [];
    const payload = await response.json();
    const items = Array.isArray(payload) ? payload : payload?.news;
    if (!Array.isArray(items)) return [];
    return items
      .map(toNewsArticle)
      .filter((article): article is NewsArticle => article !== null)
      .sort(
        (a, b) =>
          new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime()
      );
  } catch {
    return [];
  }
}
