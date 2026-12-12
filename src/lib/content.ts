const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

function mapRow(r: Record<string, unknown>): Record<string, unknown> {
  const o: Record<string, unknown> = { ...r };
  for (const [k, v] of Object.entries(r)) {
    const camel = k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
    if (camel !== k) o[camel] = v;
  }
  if (o.authorName || o.authorRole || o.authorAvatar) {
    o.author = { name: o.authorName ?? 'Rasfalz', role: o.authorRole ?? 'Creative Technologist', avatar: o.authorAvatar ?? '' };
  }
  return o;
}

// DB rows only, [] if no env/offline. Caller keeps static fallback.
async function table<T>(name: string): Promise<T[]> {
  if (!URL || !KEY) return [];
  try {
    const r = await fetch(`${URL}/rest/v1/${name}?select=*&order=created_at.desc`, {
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
    });
    if (!r.ok) return [];
    const rows = (await r.json()) as Record<string, unknown>[];
    return rows.map(mapRow) as T[];
  } catch {
    return [];
  }
}

import type { ArticleItem, ProductItem, ProjectItem } from '../types';

export const getArticles = () => table<ArticleItem>('articles');
export const getProducts = () => table<ProductItem>('products');
export const getProjects = () => table<ProjectItem>('projects');
