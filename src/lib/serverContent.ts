import type { ProjectItem, ShopProduct } from '../config/siteConfig';
import type { MusicTrack } from '../types';
import { fetchContentList, resolveMediaUrl } from './serverApi';
import { selectContent } from './supabaseContent';

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function toProject(value: unknown): ProjectItem | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  const id = text(item.id);
  const title = text(item.title);
  if (!id || !title) return null;

  return {
    id,
    title,
    description: text(item.description),
    category: text(item.category) || 'Studio',
    year: text(item.year) || String(new Date().getFullYear()),
    coverImage: resolveMediaUrl(item.coverImage) || '',
    videoUrl: resolveMediaUrl(item.videoUrl),
    liveUrl: text(item.liveUrl) || undefined,
  };
}

function toProduct(value: unknown): ShopProduct | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  const id = text(item.id);
  const name = text(item.name);
  if (!id || !name) return null;

  return {
    id,
    name,
    category: text(item.category) || 'Digital Assets',
    price: text(item.price) || '-',
    coverImage: resolveMediaUrl(item.coverImage) || '',
    videoUrl: resolveMediaUrl(item.videoUrl),
    description: text(item.description),
  };
}

function toTrack(value: unknown): MusicTrack | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  const id = text(item.id);
  const title = text(item.title);
  const youtubeId = text(item.youtubeId);
  if (!id || !title || !youtubeId) return null;

  return {
    id,
    title,
    artist: text(item.artist) || 'YouTube Music',
    album: text(item.album) || 'Custom Playlist',
    duration: 0,
    youtubeId,
    youtubeUrl: text(item.youtubeUrl) || `https://music.youtube.com/watch?v=${youtubeId}`,
    coverUrl:
      resolveMediaUrl(item.coverUrl) || `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
    lyrics: [{ time: 0, text: '♪ Diputar langsung dari YouTube Music ♪' }],
  };
}

/** Supabase dulu; bot API jadi cadangan. */
export async function fetchServerPortfolio(): Promise<ProjectItem[]> {
  const rows = await selectContent('projects');
  const items = rows.length ? rows : await fetchContentList('/api/portfolio');
  return items
    .map(toProject)
    .filter((project): project is ProjectItem => project !== null);
}

export async function fetchServerProducts(): Promise<ShopProduct[]> {
  const rows = await selectContent('products');
  const items = rows.length ? rows : await fetchContentList('/api/products');
  return items
    .map(toProduct)
    .filter((product): product is ShopProduct => product !== null);
}

export async function fetchServerMusic(): Promise<MusicTrack[]> {
  const rows = await selectContent('music');
  const items = rows.length ? rows : await fetchContentList('/api/music');
  return items.map(toTrack).filter((track): track is MusicTrack => track !== null);
}
