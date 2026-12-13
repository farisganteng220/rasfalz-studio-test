/**
 * Pembacaan konten langsung dari Supabase (anon key + RLS baca publik).
 * Dipakai halaman Berita, Portfolio, Shop, Music, dan notifikasi.
 */
const URL = ((import.meta.env.VITE_SUPABASE_URL as string | undefined) || '')
  .trim()
  .replace(/\/+$/, '');
const KEY = ((import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '').trim();

export const hasSupabase = Boolean(URL && KEY);

const toCamel = (key: string) => key.replace(/_([a-z])/g, (_, char: string) => char.toUpperCase());

function normalize(table: string, row: Record<string, unknown>): Record<string, unknown> {
  const item: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    item[toCamel(key)] = value;
  }

  if (table === 'products') {
    const label = typeof item.formattedPrice === 'string' ? item.formattedPrice.trim() : '';
    const number = typeof item.price === 'number' ? item.price : Number(item.price) || 0;
    item.price = label || `Rp ${number.toLocaleString('id-ID')}`;
    if (!item.coverImage) item.coverImage = item.image || '';
  }

  if (table === 'projects') {
    if (!item.description) item.description = item.problem || item.subtitle || '';
  }

  return item;
}

/** Baris tabel terbaru (created_at desc). Array kosong bila env kosong atau gagal. */
export async function selectContent(table: string): Promise<Record<string, unknown>[]> {
  if (!hasSupabase) return [];
  try {
    const response = await fetch(`${URL}/rest/v1/${table}?select=*&order=created_at.desc`, {
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
      cache: 'no-store',
    });
    if (!response.ok) return [];
    const rows = await response.json();
    if (!Array.isArray(rows)) return [];
    return (rows as Record<string, unknown>[]).map((row) => normalize(table, row));
  } catch {
    return [];
  }
}
