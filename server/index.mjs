import { createServer } from 'node:http';
import {
  readFileSync,
  writeFileSync,
  renameSync,
  mkdirSync,
  existsSync,
  createReadStream,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Minimal .env loader (no dependency); values already in process.env win. */
function loadEnvFile(path) {
  if (!existsSync(path)) return;
  const content = readFileSync(path, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile(resolve(__dirname, '.env'));

const PORT = Number(process.env.PORT || 8787);
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const API_BASE = (process.env.TELEGRAM_API_BASE || 'https://api.telegram.org').replace(
  /\/+$/,
  ''
);
const DATA_FILE = process.env.NOTIFICATIONS_FILE
  ? resolve(process.env.NOTIFICATIONS_FILE)
  : resolve(__dirname, 'data/notifications.json');
const NEWS_FILE = process.env.NEWS_FILE
  ? resolve(process.env.NEWS_FILE)
  : resolve(__dirname, 'data/news.json');
const PORTFOLIO_FILE = process.env.PORTFOLIO_FILE
  ? resolve(process.env.PORTFOLIO_FILE)
  : resolve(__dirname, 'data/portfolio.json');
const PRODUCTS_FILE = process.env.PRODUCTS_FILE
  ? resolve(process.env.PRODUCTS_FILE)
  : resolve(__dirname, 'data/products.json');
const MUSIC_FILE = process.env.MUSIC_FILE
  ? resolve(process.env.MUSIC_FILE)
  : resolve(__dirname, 'data/music.json');
const MEDIA_DIR = process.env.MEDIA_DIR
  ? resolve(process.env.MEDIA_DIR)
  : resolve(__dirname, 'data/media');

/** Telegram Bot API only allows bots to download files up to 20 MB. */
const MAX_MEDIA_BYTES = 20 * 1024 * 1024;

const MEDIA_CONTENT_TYPES = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  m4v: 'video/x-m4v',
  mkv: 'video/x-matroska',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
};

const MEDIA_URL_RE = /\.(png|jpe?g|webp|gif|avif|mp4|webm|mov|m4v|mkv)(\?.*)?$/i;
const VIDEO_URL_RE = /\.(mp4|webm|mov|m4v|mkv)(\?.*)?$/i;

const ADMIN_IDS = (process.env.ADMIN_TELEGRAM_IDS || '')
  .split(',')
  .map((id) => id.trim())
  .filter(Boolean);

const NOTIFICATION_CATEGORY_ALIASES = {
  pengumuman: 'announcement',
  announcement: 'announcement',
  promo: 'promo',
  promosi: 'promo',
  promotion: 'promo',
};

const NEWS_CATEGORY_ALIASES = {
  pengumuman: 'PENGUMUMAN',
  announcement: 'PENGUMUMAN',
  desain: 'DESIGN',
  design: 'DESIGN',
  promosi: 'PROMOSI',
  promo: 'PROMOSI',
  promotion: 'PROMOSI',
  studio: 'STUDIO',
  sistem: 'SYSTEM',
  system: 'SYSTEM',
  audio: 'AUDIO',
};

const NEWS_CATEGORIES = 'PENGUMUMAN, DESIGN, PROMOSI, STUDIO, SYSTEM, AUDIO';

const HELP_TEXT = [
  'Notifikasi:',
  'pengumuman: Judul | Pesan',
  'promo: Judul | Pesan',
  'Tambahkan "| appId" di akhir untuk membuka aplikasi tertentu, mis:',
  'promo: Diskon 20% | Aset terbatas | shop',
  '',
  'Berita aplikasi Berita:',
  'berita: Judul | Deskripsi | Kategori',
  'Lampirkan foto untuk cover (opsional).',
  'ubah berita: ID | Judul | Deskripsi | Kategori',
  'daftar berita / hapus berita <id>',
  `Kategori: ${NEWS_CATEGORIES}`,
  '',
  'Portofolio aplikasi Portfolio:',
  'portfolio: Judul | Deskripsi | Kategori | Link Akses | Tahun',
  'WAJIB lampirkan foto/video proyek pada pesan yang sama.',
  'contoh: portfolio: Aura OS | Rebranding studio | Web | https://aura.studio | 2026',
  'ubah portfolio: ID | Judul | Deskripsi | Kategori | Link Akses | Tahun',
  'daftar portfolio / hapus portfolio <id>',
  '',
  'Musik aplikasi Music:',
  'musik: Judul Musik | Artis | Album | Link/ID YouTube Music',
  'contoh: musik: Resonance | HOME | Odyssey | https://music.youtube.com/watch?v=8GW6sLrK40k',
  'ubah musik: ID | Judul | Artis | Album | Link/ID YouTube',
  'daftar musik / hapus musik <id>',
  '',
  'Produk & paket aplikasi Shop:',
  'produk: Nama Produk | Kategori | Harga | Deskripsi',
  'WAJIB lampirkan foto/video produk pada pesan yang sama.',
  'ubah produk: ID | Nama | Kategori | Harga | Deskripsi',
  'daftar produk / hapus produk <id>',
  '',
  'Perintah lain:',
  'daftar  — lihat notifikasi terakhir',
  'hapus <id> — hapus notifikasi',
  'id — lihat ID Telegram Anda',
  'bantuan — tampilkan panduan ini',
].join('\n');

/* ------------------------------------------------------------------ */
/* Storage                                                             */
/* ------------------------------------------------------------------ */

function readNotifications() {
  try {
    if (!existsSync(DATA_FILE)) return [];
    const parsed = JSON.parse(readFileSync(DATA_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('[notifications] failed to read store:', error.message);
    return [];
  }
}

function writeNotifications(notifications) {
  mkdirSync(dirname(DATA_FILE), { recursive: true });
  const tmp = `${DATA_FILE}.tmp`;
  writeFileSync(tmp, JSON.stringify(notifications, null, 2), 'utf8');
  renameSync(tmp, DATA_FILE);
}

function sortNotifications(notifications) {
  return [...notifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function createNotification({ category, title, message, appId }) {
  const notifications = readNotifications();
  const notification = {
    id: `notif-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    category,
    title,
    message,
    createdAt: new Date().toISOString(),
    ...(appId ? { appId } : {}),
  };
  writeNotifications(sortNotifications([notification, ...notifications]));
  return notification;
}

function readNews() {
  try {
    if (!existsSync(NEWS_FILE)) return [];
    const parsed = JSON.parse(readFileSync(NEWS_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('[news] failed to read store:', error.message);
    return [];
  }
}

function writeNews(articles) {
  mkdirSync(dirname(NEWS_FILE), { recursive: true });
  const tmp = `${NEWS_FILE}.tmp`;
  writeFileSync(tmp, JSON.stringify(articles, null, 2), 'utf8');
  renameSync(tmp, NEWS_FILE);
}

function sortNews(articles) {
  return [...articles].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function formatNewsDate(date = new Date()) {
  return date
    .toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase();
}

function newsReadTime(excerpt) {
  const words = excerpt.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} MIN READ`;
}

function createNews({ title, excerpt, category, coverImage }) {
  const articles = readNews();
  const now = new Date();
  const article = {
    id: `news-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    excerpt,
    category,
    date: formatNewsDate(now),
    readTime: newsReadTime(excerpt),
    coverImage: coverImage || '',
    bentoType: 'square-1x1',
    isFresh: true,
    content: excerpt,
    createdAt: now.toISOString(),
  };
  writeNews(sortNews([article, ...articles]));
  return article;
}

function updateNews(id, { title, excerpt, category, coverImage }) {
  const articles = readNews();
  const index = articles.findIndex((article) => article.id === id);
  if (index === -1) return null;
  const updated = {
    ...articles[index],
    title,
    excerpt,
    category,
    readTime: newsReadTime(excerpt),
    content: excerpt,
    ...(coverImage ? { coverImage } : {}),
    updatedAt: new Date().toISOString(),
  };
  const next = [...articles];
  next[index] = updated;
  writeNews(sortNews(next));
  return updated;
}

/* ------------------------------------------------------------------ */
/* Generic stores (portfolio, produk, musik)                           */
/* ------------------------------------------------------------------ */

function readStore(file) {
  try {
    if (!existsSync(file)) return [];
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`[store] failed to read ${file}:`, error.message);
    return [];
  }
}

function writeStore(file, items) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, JSON.stringify(items, null, 2), 'utf8');
  renameSync(tmp, file);
}

function sortByCreated(items) {
  return [...items].sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function createPortfolio({ title, description, category, liveUrl, year, mediaUrl, mediaKind }) {
  const items = readStore(PORTFOLIO_FILE);
  const isVideo = mediaKind === 'video';
  const item = {
    id: newId('portfolio'),
    title,
    description,
    category,
    year,
    liveUrl,
    coverImage: isVideo ? '' : mediaUrl,
    ...(isVideo ? { videoUrl: mediaUrl } : {}),
    mediaType: isVideo ? 'video' : 'image',
    createdAt: new Date().toISOString(),
  };
  writeStore(PORTFOLIO_FILE, sortByCreated([item, ...items]));
  return item;
}

function updatePortfolio(id, { title, description, category, liveUrl, year, mediaUrl, mediaKind }) {
  const items = readStore(PORTFOLIO_FILE);
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  const previous = items[index];
  const nextMedia = mediaUrl
    ? { coverImage: mediaKind === 'video' ? '' : mediaUrl, videoUrl: mediaKind === 'video' ? mediaUrl : undefined, mediaType: mediaKind }
    : {};
  const updated = {
    ...previous,
    title,
    description,
    category,
    liveUrl,
    year,
    ...nextMedia,
    updatedAt: new Date().toISOString(),
  };
  if (!updated.videoUrl) delete updated.videoUrl;
  const next = [...items];
  next[index] = updated;
  writeStore(PORTFOLIO_FILE, sortByCreated(next));
  return updated;
}

function createProduct({ name, category, price, description, mediaUrl, mediaKind }) {
  const items = readStore(PRODUCTS_FILE);
  const isVideo = mediaKind === 'video';
  const item = {
    id: newId('produk'),
    name,
    category,
    price,
    description,
    coverImage: isVideo ? '' : mediaUrl,
    ...(isVideo ? { videoUrl: mediaUrl } : {}),
    mediaType: isVideo ? 'video' : 'image',
    createdAt: new Date().toISOString(),
  };
  writeStore(PRODUCTS_FILE, sortByCreated([item, ...items]));
  return item;
}

function updateProduct(id, { name, category, price, description, mediaUrl, mediaKind }) {
  const items = readStore(PRODUCTS_FILE);
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  const previous = items[index];
  const nextMedia = mediaUrl
    ? { coverImage: mediaKind === 'video' ? '' : mediaUrl, videoUrl: mediaKind === 'video' ? mediaUrl : undefined, mediaType: mediaKind }
    : {};
  const updated = {
    ...previous,
    name,
    category,
    price,
    description,
    ...nextMedia,
    updatedAt: new Date().toISOString(),
  };
  if (!updated.videoUrl) delete updated.videoUrl;
  const next = [...items];
  next[index] = updated;
  writeStore(PRODUCTS_FILE, sortByCreated(next));
  return updated;
}

function createMusic({ title, artist, album, youtubeId, coverUrl }) {
  const items = readStore(MUSIC_FILE);
  const item = {
    id: newId('music'),
    title,
    artist,
    album,
    youtubeId,
    youtubeUrl: `https://music.youtube.com/watch?v=${youtubeId}`,
    coverUrl: coverUrl || `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
    duration: 0,
    createdAt: new Date().toISOString(),
  };
  writeStore(MUSIC_FILE, sortByCreated([item, ...items]));
  return item;
}

function updateMusic(id, { title, artist, album, youtubeId, coverUrl }) {
  const items = readStore(MUSIC_FILE);
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  const updated = {
    ...items[index],
    title,
    artist,
    album,
    youtubeId,
    youtubeUrl: `https://music.youtube.com/watch?v=${youtubeId}`,
    coverUrl: coverUrl || items[index].coverUrl || `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
    updatedAt: new Date().toISOString(),
  };
  const next = [...items];
  next[index] = updated;
  writeStore(MUSIC_FILE, sortByCreated(next));
  return updated;
}

function deleteFromStore(file, id) {
  const items = readStore(file);
  if (!items.some((item) => item.id === id)) return false;
  writeStore(
    file,
    items.filter((item) => item.id !== id)
  );
  return true;
}

/* ------------------------------------------------------------------ */
/* Telegram helpers                                                    */
/* ------------------------------------------------------------------ */

async function callTelegram(method, payload) {
  const response = await fetch(`${API_BASE}/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) {
    throw new Error(data.description || `HTTP ${response.status}`);
  }
  return data.result;
}

async function sendTelegramReply(chatId, body) {
  if (!BOT_TOKEN) return;
  try {
    await callTelegram('sendMessage', {
      chat_id: chatId,
      text: body,
      disable_web_page_preview: true,
    });
  } catch (error) {
    console.error('[telegram] reply failed:', error.message);
  }
}

/* ------------------------------------------------------------------ */
/* Media uploads                                                       */
/* ------------------------------------------------------------------ */

/** Pick the photo/video/document attached to a Telegram message. */
function pickMessageMedia(message) {
  if (Array.isArray(message.photo) && message.photo.length) {
    const largest = message.photo[message.photo.length - 1];
    return { fileId: largest.file_id, kind: 'image' };
  }
  if (message.video) return { fileId: message.video.file_id, kind: 'video' };
  if (message.animation) return { fileId: message.animation.file_id, kind: 'video' };
  if (message.document) {
    const mime = String(message.document.mime_type || '');
    if (mime.startsWith('image/')) return { fileId: message.document.file_id, kind: 'image' };
    if (mime.startsWith('video/')) return { fileId: message.document.file_id, kind: 'video' };
  }
  return null;
}

/** Download the attached media to MEDIA_DIR and return its public path. */
async function saveTelegramMedia(message) {
  const candidate = pickMessageMedia(message);
  if (!candidate) return null;

  const file = await callTelegram('getFile', { file_id: candidate.fileId });
  if (!file?.file_path) throw new Error('Telegram tidak mengembalikan file.');
  if (typeof file.file_size === 'number' && file.file_size > MAX_MEDIA_BYTES) {
    throw new Error('Ukuran file lebih dari 20 MB. Kompres dulu atau gunakan URL media.');
  }

  const response = await fetch(`${API_BASE}/file/bot${BOT_TOKEN}/${file.file_path}`);
  if (!response.ok) throw new Error(`Gagal mengunduh media (HTTP ${response.status}).`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength > MAX_MEDIA_BYTES) {
    throw new Error('Ukuran file lebih dari 20 MB. Kompres dulu atau gunakan URL media.');
  }

  const rawExt = (file.file_path.match(/\.([A-Za-z0-9]+)$/)?.[1] || '').toLowerCase();
  const ext = MEDIA_CONTENT_TYPES[rawExt]
    ? rawExt
    : candidate.kind === 'video'
      ? 'mp4'
      : 'jpg';
  const name = `media-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  mkdirSync(MEDIA_DIR, { recursive: true });
  writeFileSync(resolve(MEDIA_DIR, name), buffer);
  return { url: `/media/${name}`, kind: candidate.kind };
}

function mediaKindFromUrl(url) {
  return VIDEO_URL_RE.test(url) ? 'video' : 'image';
}

function extractYouTubeId(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return '';
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /\/embed\/([A-Za-z0-9_-]{11})/,
    /\/shorts\/([A-Za-z0-9_-]{11})/,
    /\/live\/([A-Za-z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match) return match[1];
  }
  return '';
}

function normalizeUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^www\./i.test(trimmed)) return `https://${trimmed}`;
  return '';
}

/** Judul | Deskripsi | Kategori | [media URL] | Link | Tahun (urutan fleksibel untuk 3 field terakhir). */
function parsePortfolioFields(raw) {
  const parts = raw.split('|').map((part) => part.trim());
  if (parts.length < 4) return null;
  const [title, description, category] = parts;
  const extras = parts.slice(3);

  let mediaHint = '';
  const mediaIndex = extras.findIndex((item) => MEDIA_URL_RE.test(item));
  if (mediaIndex !== -1) mediaHint = extras.splice(mediaIndex, 1)[0];

  let year = '';
  const yearIndex = extras.findIndex((item) => /^(19|20)\d{2}$/.test(item));
  if (yearIndex !== -1) year = extras.splice(yearIndex, 1)[0];

  const liveUrl = extras.map(normalizeUrl).find(Boolean) || '';
  if (!title || !description || !category) return null;
  return { title, description, category, year, liveUrl, mediaHint };
}

/** Nama | Kategori | Harga | [media URL] | Deskripsi. */
function parseProductFields(raw) {
  const parts = raw.split('|').map((part) => part.trim());
  if (parts.length < 3) return null;
  const [name, category, price] = parts;
  const extras = parts.slice(3);

  let mediaHint = '';
  const mediaIndex = extras.findIndex((item) => MEDIA_URL_RE.test(item));
  if (mediaIndex !== -1) mediaHint = extras.splice(mediaIndex, 1)[0];

  const description = extras.filter(Boolean).join(' | ');
  if (!name || !category || !price) return null;
  return { name, category, price, description, mediaHint };
}

/** Accept "daftar", "/daftar", and "/daftar@MyBot". */
function normalizeCommand(text) {
  const trimmed = text.trim();
  if (!trimmed.startsWith('/')) return trimmed;
  const withoutSlash = trimmed.slice(1);
  const match = withoutSlash.match(/^(\S+)([\s\S]*)$/);
  if (!match) return '';
  const command = match[1].split('@')[0];
  return `${command}${match[2]}`;
}

function parseCommand(text) {
  const trimmed = normalizeCommand(text);
  const lower = trimmed.toLowerCase();

  if (/^(bantuan|help|start)$/.test(lower)) return { type: 'help' };
  if (/^(daftar|list)$/.test(lower)) return { type: 'list' };
  if (/^id$/.test(lower)) return { type: 'id' };

  const listMatch = trimmed.match(/^daftar\s+(.+)$/i);
  if (listMatch) {
    const target = listMatch[1].trim().toLowerCase();
    if (/^(berita|news)$/.test(target)) return { type: 'news_list' };
    if (/^(portfolio|portofolio|karya)$/.test(target)) return { type: 'portfolio_list' };
    if (/^(produk|product|paket)$/.test(target)) return { type: 'product_list' };
    if (/^(musik|music|lagu)$/.test(target)) return { type: 'music_list' };
  }

  const deleteTarget = trimmed.match(/^hapus\s+(.+)$/i);
  if (deleteTarget) {
    const target = deleteTarget[1].match(
      /^(berita|news|portfolio|portofolio|karya|produk|product|paket|musik|music|lagu)\s+(\S+)$/i
    );
    if (target) {
      const kind = target[1].toLowerCase();
      const id = target[2];
      if (/^(berita|news)$/.test(kind)) return { type: 'news_delete', id };
      if (/^(portfolio|portofolio|karya)$/.test(kind)) return { type: 'portfolio_delete', id };
      if (/^(produk|product|paket)$/.test(kind)) return { type: 'product_delete', id };
      return { type: 'music_delete', id };
    }
    const id = deleteTarget[1].match(/^(\S+)$/);
    if (id) return { type: 'delete', id: id[1] };
  }

  const updateNewsMatch = trimmed.match(/^(?:ubah|edit)\s+berita\s*[:-]?\s*([\s\S]+)$/i);
  if (updateNewsMatch) {
    const [id, title, excerpt, categoryRaw] = updateNewsMatch[1]
      .split('|')
      .map((part) => part.trim());
    const category = NEWS_CATEGORY_ALIASES[String(categoryRaw || '').toLowerCase()];
    if (id && title && excerpt && category) {
      return { type: 'news_update', id, title, excerpt, category };
    }
    return { type: 'news_invalid_update' };
  }

  const updatePortfolioMatch = trimmed.match(
    /^(?:ubah|edit)\s+(?:portfolio|portofolio|karya)\s*[:-]?\s*([\s\S]+)$/i
  );
  if (updatePortfolioMatch) {
    const fields = updatePortfolioMatch[1].split('|').map((part) => part.trim());
    const id = fields.shift();
    const parsed = parsePortfolioFields(fields.join(' | '));
    if (id && parsed) return { type: 'portfolio_update', id, ...parsed };
    return { type: 'portfolio_invalid_update' };
  }

  const updateProductMatch = trimmed.match(
    /^(?:ubah|edit)\s+(?:produk|product|paket)\s*[:-]?\s*([\s\S]+)$/i
  );
  if (updateProductMatch) {
    const fields = updateProductMatch[1].split('|').map((part) => part.trim());
    const id = fields.shift();
    const parsed = parseProductFields(fields.join(' | '));
    if (id && parsed) return { type: 'product_update', id, ...parsed };
    return { type: 'product_invalid_update' };
  }

  const updateMusicMatch = trimmed.match(
    /^(?:ubah|edit)\s+(?:musik|music|lagu)\s*[:-]?\s*([\s\S]+)$/i
  );
  if (updateMusicMatch) {
    const [id, title, artist, album, linkRaw] = updateMusicMatch[1]
      .split('|')
      .map((part) => part.trim());
    const youtubeId = extractYouTubeId(linkRaw);
    if (id && title && artist && album && youtubeId) {
      return { type: 'music_update', id, title, artist, album, youtubeId };
    }
    return { type: 'music_invalid_update' };
  }

  const newsMatch = trimmed.match(/^berita\b\s*[:-]?\s*([\s\S]+)$/i);
  if (newsMatch) {
    const [title, excerpt, categoryRaw] = newsMatch[1]
      .split('|')
      .map((part) => part.trim());
    const category = NEWS_CATEGORY_ALIASES[String(categoryRaw || '').toLowerCase()];
    if (title && excerpt && category) {
      return { type: 'news_publish', title, excerpt, category };
    }
    return { type: 'news_invalid_publish' };
  }

  const portfolioMatch = trimmed.match(/^(?:portfolio|portofolio|karya)\b\s*[:-]?\s*([\s\S]+)$/i);
  if (portfolioMatch) {
    const parsed = parsePortfolioFields(portfolioMatch[1]);
    if (parsed) return { type: 'portfolio_publish', ...parsed };
    return { type: 'portfolio_invalid_publish' };
  }

  const productMatch = trimmed.match(/^(?:produk|product|paket)\b\s*[:-]?\s*([\s\S]+)$/i);
  if (productMatch) {
    const parsed = parseProductFields(productMatch[1]);
    if (parsed) return { type: 'product_publish', ...parsed };
    return { type: 'product_invalid_publish' };
  }

  const musicMatch = trimmed.match(/^(?:musik|music|lagu)\b\s*[:-]?\s*([\s\S]+)$/i);
  if (musicMatch) {
    const [title, artist, album, linkRaw] = musicMatch[1]
      .split('|')
      .map((part) => part.trim());
    const youtubeId = extractYouTubeId(linkRaw);
    if (title && artist && album && youtubeId) {
      return { type: 'music_publish', title, artist, album, youtubeId };
    }
    return { type: 'music_invalid_publish' };
  }

  const publishMatch = trimmed.match(/^([a-zA-Z]+)\s*[:-]\s*([\s\S]+)$/);
  if (publishMatch) {
    const category = NOTIFICATION_CATEGORY_ALIASES[publishMatch[1].toLowerCase()];
    if (category) {
      const [title, message, appId] = publishMatch[2]
        .split('|')
        .map((part) => part.trim());
      if (title && message) {
        return { type: 'publish', category, title, message, appId: appId || undefined };
      }
    }
  }

  return { type: 'unknown' };
}

async function handleAdminMessage({ chatId, userId, text, message }) {
  const command = parseCommand(text);

  if (command.type === 'id') {
    await sendTelegramReply(chatId, `ID Telegram Anda: ${userId}`);
    return;
  }

  if (command.type === 'help' || command.type === 'unknown') {
    await sendTelegramReply(chatId, HELP_TEXT);
    return;
  }

  if (command.type === 'list') {
    const notifications = sortNotifications(readNotifications()).slice(0, 5);
    const body = notifications.length
      ? notifications
          .map((item) => `• [${item.category}] ${item.title} (${item.id})`)
          .join('\n')
      : 'Belum ada notifikasi.';
    await sendTelegramReply(chatId, body);
    return;
  }

  if (command.type === 'news_list') {
    const articles = sortNews(readNews()).slice(0, 5);
    const body = articles.length
      ? articles
          .map((item) => `• [${item.category}] ${item.title} (${item.id})`)
          .join('\n')
      : 'Belum ada berita di aplikasi Berita.';
    await sendTelegramReply(chatId, body);
    return;
  }

  if (command.type === 'portfolio_list') {
    const projects = sortByCreated(readStore(PORTFOLIO_FILE)).slice(0, 5);
    const body = projects.length
      ? projects
          .map((item) => `• ${item.title} (${item.year || '-'}) (${item.id})`)
          .join('\n')
      : 'Belum ada portofolio di aplikasi Portfolio.';
    await sendTelegramReply(chatId, body);
    return;
  }

  if (command.type === 'product_list') {
    const products = sortByCreated(readStore(PRODUCTS_FILE)).slice(0, 5);
    const body = products.length
      ? products
          .map((item) => `• [${item.category}] ${item.name} — ${item.price} (${item.id})`)
          .join('\n')
      : 'Belum ada produk di aplikasi Shop.';
    await sendTelegramReply(chatId, body);
    return;
  }

  if (command.type === 'music_list') {
    const tracks = sortByCreated(readStore(MUSIC_FILE)).slice(0, 5);
    const body = tracks.length
      ? tracks
          .map((item) => `• ${item.title} — ${item.artist} (${item.id})`)
          .join('\n')
      : 'Belum ada musik tambahan di aplikasi Music.';
    await sendTelegramReply(chatId, body);
    return;
  }

  if (command.type === 'news_publish') {
    const media = await saveTelegramMedia(message);
    if (media && media.kind === 'video') {
      await sendTelegramReply(chatId, 'Berita hanya mendukung gambar sebagai cover. Kirim foto, bukan video.');
      return;
    }
    const article = createNews({ ...command, coverImage: media?.url || '' });
    await sendTelegramReply(
      chatId,
      `Berita tersimpan di aplikasi Berita.\n[${article.category}] ${article.title}\nID: ${article.id}`
    );
    return;
  }

  if (command.type === 'portfolio_publish') {
    const media = await saveTelegramMedia(message);
    const mediaUrl = media?.url || command.mediaHint || '';
    if (!mediaUrl) {
      await sendTelegramReply(
        chatId,
        'Portofolio wajib menyertakan foto atau video.\nFormat: portfolio: Judul | Deskripsi | Kategori | Link Akses | Tahun\nLampirkan media pada pesan yang sama.'
      );
      return;
    }
    if (!command.liveUrl) {
      await sendTelegramReply(
        chatId,
        'Link akses portofolio wajib diisi.\nFormat: portfolio: Judul | Deskripsi | Kategori | https://link | Tahun'
      );
      return;
    }
    const project = createPortfolio({
      ...command,
      year: command.year || String(new Date().getFullYear()),
      mediaUrl,
      mediaKind: media?.kind || mediaKindFromUrl(mediaUrl),
    });
    await sendTelegramReply(
      chatId,
      `Portofolio tersimpan.\n${project.title} (${project.year})\nID: ${project.id}`
    );
    return;
  }

  if (command.type === 'product_publish') {
    const media = await saveTelegramMedia(message);
    const mediaUrl = media?.url || command.mediaHint || '';
    if (!mediaUrl) {
      await sendTelegramReply(
        chatId,
        'Produk/paket wajib menyertakan foto atau video.\nFormat: produk: Nama | Kategori | Harga | Deskripsi\nLampirkan media pada pesan yang sama.'
      );
      return;
    }
    const product = createProduct({
      ...command,
      mediaUrl,
      mediaKind: media?.kind || mediaKindFromUrl(mediaUrl),
    });
    await sendTelegramReply(
      chatId,
      `Produk tersimpan di aplikasi Shop.\n[${product.category}] ${product.name} — ${product.price}\nID: ${product.id}`
    );
    return;
  }

  if (command.type === 'music_publish') {
    const media = await saveTelegramMedia(message);
    const track = createMusic({ ...command, coverUrl: media?.url || '' });
    await sendTelegramReply(
      chatId,
      `Musik tersimpan di aplikasi Music.\n${track.title} — ${track.artist}\nYouTube ID: ${track.youtubeId}\nID: ${track.id}`
    );
    return;
  }

  if (command.type === 'portfolio_update') {
    const media = await saveTelegramMedia(message);
    const project = updatePortfolio(command.id, {
      ...command,
      year: command.year || String(new Date().getFullYear()),
      mediaUrl: media?.url || command.mediaHint || '',
      mediaKind: media?.kind || mediaKindFromUrl(command.mediaHint || ''),
    });
    if (!project) {
      await sendTelegramReply(chatId, `Portofolio ${command.id} tidak ditemukan.`);
      return;
    }
    await sendTelegramReply(chatId, `Portofolio diperbarui.\n${project.title} (${project.year})\nID: ${project.id}`);
    return;
  }

  if (command.type === 'product_update') {
    const media = await saveTelegramMedia(message);
    const product = updateProduct(command.id, {
      ...command,
      mediaUrl: media?.url || command.mediaHint || '',
      mediaKind: media?.kind || mediaKindFromUrl(command.mediaHint || ''),
    });
    if (!product) {
      await sendTelegramReply(chatId, `Produk ${command.id} tidak ditemukan.`);
      return;
    }
    await sendTelegramReply(
      chatId,
      `Produk diperbarui.\n[${product.category}] ${product.name} — ${product.price}\nID: ${product.id}`
    );
    return;
  }

  if (command.type === 'music_update') {
    const media = await saveTelegramMedia(message);
    const track = updateMusic(command.id, { ...command, coverUrl: media?.url || '' });
    if (!track) {
      await sendTelegramReply(chatId, `Musik ${command.id} tidak ditemukan.`);
      return;
    }
    await sendTelegramReply(
      chatId,
      `Musik diperbarui.\n${track.title} — ${track.artist}\nYouTube ID: ${track.youtubeId}\nID: ${track.id}`
    );
    return;
  }

  if (command.type === 'portfolio_delete') {
    if (!deleteFromStore(PORTFOLIO_FILE, command.id)) {
      await sendTelegramReply(chatId, `Portofolio ${command.id} tidak ditemukan.`);
      return;
    }
    await sendTelegramReply(chatId, `Portofolio ${command.id} dihapus.`);
    return;
  }

  if (command.type === 'product_delete') {
    if (!deleteFromStore(PRODUCTS_FILE, command.id)) {
      await sendTelegramReply(chatId, `Produk ${command.id} tidak ditemukan.`);
      return;
    }
    await sendTelegramReply(chatId, `Produk ${command.id} dihapus.`);
    return;
  }

  if (command.type === 'music_delete') {
    if (!deleteFromStore(MUSIC_FILE, command.id)) {
      await sendTelegramReply(chatId, `Musik ${command.id} tidak ditemukan.`);
      return;
    }
    await sendTelegramReply(chatId, `Musik ${command.id} dihapus.`);
    return;
  }

  if (command.type === 'portfolio_invalid_publish') {
    await sendTelegramReply(
      chatId,
      'Format: portfolio: Judul | Deskripsi | Kategori | Link Akses | Tahun\nLampirkan foto/video pada pesan yang sama.'
    );
    return;
  }

  if (command.type === 'portfolio_invalid_update') {
    await sendTelegramReply(
      chatId,
      'Format: ubah portfolio: ID | Judul | Deskripsi | Kategori | Link Akses | Tahun'
    );
    return;
  }

  if (command.type === 'product_invalid_publish') {
    await sendTelegramReply(
      chatId,
      'Format: produk: Nama | Kategori | Harga | Deskripsi\nLampirkan foto/video pada pesan yang sama.'
    );
    return;
  }

  if (command.type === 'product_invalid_update') {
    await sendTelegramReply(chatId, 'Format: ubah produk: ID | Nama | Kategori | Harga | Deskripsi');
    return;
  }

  if (command.type === 'music_invalid_publish') {
    await sendTelegramReply(
      chatId,
      'Format: musik: Judul | Artis | Album | Link/ID YouTube Music\nLink YouTube harus valid.'
    );
    return;
  }

  if (command.type === 'music_invalid_update') {
    await sendTelegramReply(
      chatId,
      'Format: ubah musik: ID | Judul | Artis | Album | Link/ID YouTube'
    );
    return;
  }

  if (command.type === 'news_update') {
    const media = await saveTelegramMedia(message);
    const article = updateNews(command.id, {
      ...command,
      ...(media ? { coverImage: media.url } : {}),
    });
    if (!article) {
      await sendTelegramReply(chatId, `Berita ${command.id} tidak ditemukan.`);
      return;
    }
    await sendTelegramReply(
      chatId,
      `Berita diperbarui.\n[${article.category}] ${article.title}\nID: ${article.id}`
    );
    return;
  }

  if (command.type === 'news_delete') {
    const articles = readNews();
    if (!articles.some((item) => item.id === command.id)) {
      await sendTelegramReply(chatId, `Berita ${command.id} tidak ditemukan.`);
      return;
    }
    writeNews(articles.filter((item) => item.id !== command.id));
    await sendTelegramReply(chatId, `Berita ${command.id} dihapus.`);
    return;
  }

  if (command.type === 'news_invalid_publish') {
    await sendTelegramReply(
      chatId,
      `Format: berita: Judul | Deskripsi | Kategori\nKategori: ${NEWS_CATEGORIES}`
    );
    return;
  }

  if (command.type === 'news_invalid_update') {
    await sendTelegramReply(
      chatId,
      `Format: ubah berita: ID | Judul | Deskripsi | Kategori\nKategori: ${NEWS_CATEGORIES}`
    );
    return;
  }

  if (command.type === 'delete') {
    const notifications = readNotifications();
    const exists = notifications.some((item) => item.id === command.id);
    if (!exists) {
      await sendTelegramReply(chatId, `Notifikasi ${command.id} tidak ditemukan.`);
      return;
    }
    writeNotifications(notifications.filter((item) => item.id !== command.id));
    await sendTelegramReply(chatId, `Notifikasi ${command.id} dihapus.`);
    return;
  }

  if (command.type === 'publish') {
    const notification = createNotification(command);
    await sendTelegramReply(
      chatId,
      `Tersimpan: [${notification.category}] ${notification.title}\nID: ${notification.id}`
    );
  }
}

async function handleUpdate(update) {
  const message = update.message;
  const text = message?.text || message?.caption;
  if (!message || !text) return;

  const chatId = message.chat?.id;
  const userId = String(message.from?.id ?? '');
  if (chatId === undefined) return;

  const command = parseCommand(text);

  // /id is safe for anyone and helps the owner find their numeric ID.
  if (command.type === 'id') {
    await sendTelegramReply(chatId, `ID Telegram Anda: ${userId}`);
    return;
  }

  if (!ADMIN_IDS.includes(userId)) {
    console.warn(`[telegram] ignored message from non-admin ${userId}`);
    if (message.chat?.type === 'private') {
      await sendTelegramReply(
        chatId,
        `Akses ditolak. ID Telegram Anda: ${userId}\nMinta pemilik bot menambahkan ID ini ke ADMIN_TELEGRAM_IDS.`
      );
    }
    return;
  }

  try {
    await handleAdminMessage({ chatId, userId, text, message });
  } catch (error) {
    console.error('[telegram] handler error:', error.message);
    await sendTelegramReply(chatId, 'Gagal memproses perintah. Coba lagi.');
  }
}

/* ------------------------------------------------------------------ */
/* Telegram long polling                                               */
/* ------------------------------------------------------------------ */

let updateOffset = 0;
let pollingStopped = false;

function delay(ms) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, ms));
}

async function pollTelegram() {
  console.log('[telegram] bot started (long polling)');
  while (!pollingStopped) {
    try {
      const updates = await callTelegram('getUpdates', {
        offset: updateOffset,
        timeout: 30,
        allowed_updates: ['message'],
      });
      for (const update of updates) {
        updateOffset = update.update_id + 1;
        await handleUpdate(update);
      }
    } catch (error) {
      console.error('[telegram] polling error:', error.message);
      await delay(5000);
    }
  }
}

/* ------------------------------------------------------------------ */
/* HTTP helpers                                                        */
/* ------------------------------------------------------------------ */

function applyCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(res, status, payload) {
  applyCors(res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

/* ------------------------------------------------------------------ */
/* Server                                                              */
/* ------------------------------------------------------------------ */

const server = createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'OPTIONS') {
    applyCors(res);
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && url.pathname === '/health') {
    sendJson(res, 200, { ok: true, telegram: Boolean(BOT_TOKEN) });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/notifications') {
    res.setHeader('Cache-Control', 'no-store');
    sendJson(res, 200, sortNotifications(readNotifications()));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/news') {
    res.setHeader('Cache-Control', 'no-store');
    sendJson(res, 200, sortNews(readNews()));
    return;
  }

  const storeRoutes = {
    '/api/portfolio': PORTFOLIO_FILE,
    '/api/products': PRODUCTS_FILE,
    '/api/music': MUSIC_FILE,
  };
  if (req.method === 'GET' && storeRoutes[url.pathname]) {
    res.setHeader('Cache-Control', 'no-store');
    sendJson(res, 200, sortByCreated(readStore(storeRoutes[url.pathname])));
    return;
  }

  if (req.method === 'GET' && url.pathname.startsWith('/media/')) {
    const name = decodeURIComponent(url.pathname.slice('/media/'.length));
    if (!name || name.includes('/') || name.includes('\\') || name.includes('..')) {
      sendJson(res, 400, { error: 'invalid media path' });
      return;
    }
    const filePath = resolve(MEDIA_DIR, name);
    if (!existsSync(filePath)) {
      sendJson(res, 404, { error: 'media not found' });
      return;
    }
    const ext = name.split('.').pop().toLowerCase();
    res.writeHead(200, {
      'Content-Type': MEDIA_CONTENT_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Access-Control-Allow-Origin': '*',
    });
    createReadStream(filePath).pipe(res);
    return;
  }

  sendJson(res, 404, { error: 'not found' });
});

server.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
  console.log(`[server] notifications file: ${DATA_FILE}`);
  console.log(`[server] news file: ${NEWS_FILE}`);
  console.log(`[server] portfolio file: ${PORTFOLIO_FILE}`);
  console.log(`[server] products file: ${PRODUCTS_FILE}`);
  console.log(`[server] music file: ${MUSIC_FILE}`);
  console.log(`[server] media dir: ${MEDIA_DIR}`);
  if (!BOT_TOKEN) {
    console.warn('[server] TELEGRAM_BOT_TOKEN is not set – bot polling is disabled');
  }
  if (!ADMIN_IDS.length) {
    console.warn('[server] ADMIN_TELEGRAM_IDS is empty – messages will be ignored');
  }
  if (BOT_TOKEN) void pollTelegram();
});

function shutdown() {
  pollingStopped = true;
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
