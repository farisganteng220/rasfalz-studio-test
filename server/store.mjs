/**
 * Penyimpanan konten bot: Supabase (produksi) atau file JSON (lokal).
 * Kalau SUPABASE_URL + SUPABASE_SERVICE_KEY diisi, semua data masuk Supabase.
 * Kalau tidak, data ditulis ke file JSON seperti sebelumnya.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';

/** Kolom gambar tiap jenis data. */
const MEDIA_FIELDS = {
  news: 'coverImage',
  portfolio: 'coverImage',
  products: 'coverImage',
  music: 'coverUrl',
};

const MEDIA_TYPES = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
};

const TABLES = {
  notifications: 'notifications',
  news: 'articles',
  portfolio: 'projects',
  products: 'products',
  music: 'music',
};

const toSnake = (key) => key.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);

function toCamelRow(row) {
  const out = {};
  for (const [key, value] of Object.entries(row || {})) {
    out[toSnake(key).replace(/_([a-z])/g, (_, char) => char.toUpperCase())] = value;
  }
  return out;
}

function sortByCreated(items) {
  return [...items].sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

/** Item bot (camelCase) menjadi baris tabel (snake_case). */
function toRow(kind, item) {
  const row = {};
  for (const [key, value] of Object.entries(item)) {
    if (value === undefined) continue;
    row[toSnake(key)] = value;
  }

  if (kind === 'news') {
    if (Array.isArray(row.content)) row.content = row.content.filter(Boolean);
    else row.content = row.content ? [String(row.content)] : [];
  }

  if (kind === 'products') {
    const label = String(item.price ?? '').trim();
    const digits = Number.parseInt(label.replace(/[^0-9]/g, ''), 10);
    row.price = Number.isFinite(digits) ? digits : 0;
    row.formatted_price = label;
  }

  return row;
}

/** Baris tabel (snake_case) menjadi item bot (camelCase). */
function fromRow(kind, row) {
  const item = toCamelRow(row);

  if (kind === 'news') {
    if (Array.isArray(item.content)) item.content = item.content.join('\n\n');
    if (!item.coverImage) item.coverImage = '';
  }

  if (kind === 'products') {
    const label = typeof item.formattedPrice === 'string' ? item.formattedPrice.trim() : '';
    const number = typeof item.price === 'number' ? item.price : Number(item.price) || 0;
    item.price = label || `Rp ${number.toLocaleString('id-ID')}`;
    if (!item.coverImage) item.coverImage = item.image || '';
  }

  if (kind === 'portfolio' && !item.description) {
    item.description = item.problem || item.subtitle || '';
  }

  if (kind === 'notifications' && item.appId === null) delete item.appId;

  return item;
}

export function createStore({
  supabaseUrl = '',
  supabaseKey = '',
  files = {},
  mediaDir = process.env.MEDIA_DIR || '',
} = {}) {
  const url = String(supabaseUrl || '').replace(/\/+$/, '');
  const key = String(supabaseKey || '');
  const cloud = Boolean(url && key);
  const mediaRoot = mediaDir ? resolve(mediaDir) : '';
  const bucket = process.env.SUPABASE_MEDIA_BUCKET || 'media';
  let bucketReady = false;

  const readFile = (file) => {
    try {
      if (!file || !existsSync(file)) return [];
      const parsed = JSON.parse(readFileSync(file, 'utf8'));
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error(`[store] gagal membaca ${file}:`, error.message);
      return [];
    }
  };

  const writeFile = (file, items) => {
    if (!file) return;
    mkdirSync(dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    writeFileSync(tmp, JSON.stringify(items, null, 2), 'utf8');
    renameSync(tmp, file);
  };

  async function request(table, { method = 'GET', id, body } = {}) {
    const query =
      method === 'GET'
        ? '?select=*&order=created_at.desc'
        : id
          ? `?id=eq.${encodeURIComponent(id)}`
          : '';
    const response = await fetch(`${url}/rest/v1/${table}${query}`, {
      method,
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`Supabase ${method} ${table} gagal: ${text || response.status}`);
    }
    if (!text) return [];
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : [parsed];
  }

  async function list(kind) {
    if (cloud) {
      const rows = await request(TABLES[kind]);
      return sortByCreated(rows.map((row) => fromRow(kind, row)));
    }
    return sortByCreated(readFile(files[kind]));
  }

  async function insert(kind, item) {
    if (cloud) {
      const rows = await request(TABLES[kind], { method: 'POST', body: toRow(kind, item) });
      return rows.length ? fromRow(kind, rows[0]) : item;
    }
    const items = readFile(files[kind]);
    writeFile(files[kind], sortByCreated([item, ...items]));
    return item;
  }

  async function patch(kind, id, changes) {
    if (cloud) {
      const rows = await request(TABLES[kind], {
        method: 'PATCH',
        id,
        body: toRow(kind, changes),
      });
      return rows.length ? fromRow(kind, rows[0]) : null;
    }
    const items = readFile(files[kind]);
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return null;
    const next = [...items];
    next[index] = { ...items[index], ...changes };
    writeFile(files[kind], sortByCreated(next));
    return next[index];
  }

  async function remove(kind, id) {
    if (cloud) {
      const rows = await request(TABLES[kind], { method: 'DELETE', id });
      return rows.length > 0;
    }
    const items = readFile(files[kind]);
    if (!items.some((item) => item.id === id)) return false;
    writeFile(
      files[kind],
      items.filter((item) => item.id !== id)
    );
    return true;
  }

  /** Bucket publik untuk gambar/video bot. Dibuat sekali, aman kalau sudah ada. */
  async function ensureBucket() {
    if (bucketReady) return;
    bucketReady = true;
    try {
      const response = await fetch(`${url}/storage/v1/bucket`, {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: bucket, name: bucket, public: true }),
      });
      if (!response.ok) {
        const text = await response.text();
        if (!/already exists|Duplicate/i.test(text)) {
          console.warn(`[media] buat bucket gagal (${response.status}): ${text.slice(0, 200)}`);
        }
      }
    } catch (error) {
      console.warn('[media] buat bucket gagal:', error.message);
    }
  }

  /** Upload media ke Supabase Storage; kembalikan URL publik penuh. */
  async function uploadMedia(name, buffer, contentType = 'application/octet-stream') {
    if (!cloud) return '';
    await ensureBucket();
    const response = await fetch(`${url}/storage/v1/object/${bucket}/${name}`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': contentType,
        'x-upsert': 'true',
      },
      body: buffer,
    });
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`Supabase Storage gagal: ${text || response.status}`);
    }
    return `${url}/storage/v1/object/public/${bucket}/${name}`;
  }

  /**
   * Unggah file lama di MEDIA_DIR ke Supabase Storage, lalu kembalikan URL penuh.
   * Jalur lokal seperti /media/media-abc.jpg menjadi URL Supabase.
   * Mengembalikan '' bila file tidak ada atau unggahan gagal.
   */
  async function publishLocalMedia(publicPath) {
    if (!cloud || !mediaRoot) return '';
    const name = String(publicPath).replace(/^\/?media\//, '');
    if (!name) return '';
    const file = resolve(mediaRoot, name);
    try {
      if (!existsSync(file)) return '';
      const ext = basename(file).split('.').pop().toLowerCase();
      const buffer = readFileSync(file);
      return await uploadMedia(`lama-${basename(file)}`, buffer, MEDIA_TYPES[ext] || 'application/octet-stream');
    } catch (error) {
      console.warn(`[store] unggah ${name} gagal:`, error.message);
      return '';
    }
  }

  /**
   * Salin data yang masih ada di file JSON ke Supabase.
   * Hanya baris yang belum ada di Supabase yang dimasukkan. ID lama dipakai ulang.
   */
  async function syncFromFiles(kinds = ['news', 'portfolio', 'products', 'music']) {
    const report = { cloud, tables: {} };
    if (!cloud) return report;

    for (const kind of kinds) {
      const table = TABLES[kind];
      if (!table) continue;
      const items = readFile(files[kind]);
      const info = { lokal: items.length, masuk: 0, lewati: 0, gagal: 0, media: 0 };
      report.tables[kind] = info;
      if (!items.length) continue;

      let existing;
      const rows = await request(table);
      existing = new Set(rows.map((row) => String(row.id)));

      for (const item of items) {
        if (!item || !item.id || existing.has(String(item.id))) {
          info.lewati += 1;
          continue;
        }
        const entry = { ...item };
        const field = MEDIA_FIELDS[kind];
        if (field && typeof entry[field] === 'string' && entry[field].startsWith('/media/')) {
          const newUrl = await publishLocalMedia(entry[field]);
          if (newUrl) {
            entry[field] = newUrl;
            info.media += 1;
          }
        }
        try {
          await request(table, { method: 'POST', body: toRow(kind, entry) });
          info.masuk += 1;
          existing.add(String(item.id));
        } catch (error) {
          info.gagal += 1;
          console.error(`[store] salin ${kind} ${item.id} gagal:`, error.message);
        }
      }
    }

    return report;
  }

  return { cloud, list, insert, patch, remove, uploadMedia, syncFromFiles };
}

export default createStore;
