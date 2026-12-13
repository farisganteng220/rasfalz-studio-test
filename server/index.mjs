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
import { createStore } from './store.mjs';
import { buildWebsiteReport } from './webcheck.mjs';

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

/** Alamat website untuk perintah "cek web". Contoh: https://namasitus.vercel.app */
const WEBSITE_URL = (process.env.WEBSITE_URL || '').trim().replace(/\/+$/, '');

/** Supabase jadi database utama; file JSON hanya cadangan saat env kosong. */
const store = createStore({
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseKey: process.env.SUPABASE_SERVICE_KEY || '',
  files: {
    notifications: DATA_FILE,
    news: NEWS_FILE,
    portfolio: PORTFOLIO_FILE,
    products: PRODUCTS_FILE,
    music: MUSIC_FILE,
  },
  mediaDir: MEDIA_DIR,
});

/** Nama tampilan tiap jenis data untuk laporan salin data. */
const SYNC_LABELS = {
  news: 'Berita',
  portfolio: 'Portfolio',
  products: 'Produk',
  music: 'Musik',
};

/** Susun laporan hasil salin data lokal ke Supabase. */
function formatSyncReport(report) {
  if (!report.cloud) {
    return 'Supabase belum diatur. Isi SUPABASE_URL dan SUPABASE_SERVICE_KEY dulu.\nData lama tetap di file JSON.';
  }
  const lines = ['SALIN DATA LAMA → SUPABASE', DIVIDER];
  let total = 0;
  for (const [kind, info] of Object.entries(report.tables)) {
    total += info.masuk;
    const name = SYNC_LABELS[kind] || kind;
    const parts = [`masuk ${info.masuk}`];
    if (info.lewati) parts.push(`sudah ada ${info.lewati}`);
    if (info.gagal) parts.push(`gagal ${info.gagal}`);
    if (info.media) parts.push(`gambar ${info.media}`);
    lines.push(`• ${name}: ${parts.join(', ')}`);
  }
  lines.push('', total > 0 ? `Selesai. ${total} data baru masuk Supabase.` : 'Tidak ada data baru. Semua sudah ada di Supabase.');
  return lines.join('\n');
}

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
const IMAGE_URL_RE = /\.(png|jpe?g|webp|gif|avif)(\?.*)?$/i;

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

const DIVIDER = '──────────────';

const HELP_TEXT = [
  'RASFALZ STUDIO — PANEL BOT',
  DIVIDER,
  'Pilih tombol di bawah, atau kirim perintah langsung.',
  'Hanya admin yang bisa memakai perintah.',
  '',
  '📰 BERITA',
  'berita: Judul | Deskripsi | Kategori',
  '   + lampirkan foto untuk cover',
  'ubah berita: ID | Judul | Deskripsi | Kategori',
  'daftar berita  •  hapus berita <id>',
  `Kategori: ${NEWS_CATEGORIES}`,
  '',
  '🎨 PORTFOLIO',
  'portfolio: Judul | Deskripsi | Kategori | Link | Tahun',
  '   + wajib lampirkan foto/video',
  'ubah portfolio: ID | Judul | Deskripsi | Kategori | Link | Tahun',
  'daftar portfolio  •  hapus portfolio <id>',
  '',
  '🛍 PRODUK',
  'produk: Nama | Kategori | Harga | Deskripsi',
  '   + wajib lampirkan foto/video',
  'ubah produk: ID | Nama | Kategori | Harga | Deskripsi',
  'daftar produk  •  hapus produk <id>',
  '',
  '🎵 MUSIK',
  'musik: Judul | Artis | Album | Link YouTube',
  '   + lampirkan gambar album (atau URL gambar di kolom ke-5)',
  'ubah musik: ID | Judul | Artis | Album | Link YouTube',
  'daftar musik  •  hapus musik <id>',
  '',
  '🔔 NOTIFIKASI',
  'pengumuman: Judul | Pesan',
  'promo: Judul | Pesan',
  '   + tambah "| shop" di akhir untuk membuka aplikasi',
  'daftar  •  hapus <id>',
  '',
  '🧪 PERIKSA WEBSITE',
  'cek web — cek halaman, file, dan data Supabase',
  '',
  'ℹ️ LAINNYA',
  'sinkron — salin data lama di bot ke Supabase',
  'id — lihat ID Telegram Anda',
  'bantuan — tampilkan menu ini',
].join('\n');

/** Panduan singkat per tombol. */
const GUIDES = {
  'guide:berita': [
    '📰 BERITA',
    DIVIDER,
    'Tambah berita:',
    'berita: Judul | Deskripsi | Kategori',
    'Lampirkan foto pada pesan yang sama untuk cover.',
    '',
    'Ubah berita:',
    'ubah berita: ID | Judul | Deskripsi | Kategori',
    'Lampirkan foto baru bila ingin mengganti cover.',
    '',
    'Lihat / hapus:',
    'daftar berita',
    'hapus berita <id>',
    '',
    `Kategori: ${NEWS_CATEGORIES}`,
    '',
    'Contoh:',
    'berita: Studio Baru | Ruang kerja baru di Bandung | PENGUMUMAN',
  ].join('\n'),
  'guide:portfolio': [
    '🎨 PORTFOLIO',
    DIVIDER,
    'Tambah karya:',
    'portfolio: Judul | Deskripsi | Kategori | Link | Tahun',
    'Wajib lampirkan foto atau video pada pesan yang sama.',
    '',
    'Ubah karya:',
    'ubah portfolio: ID | Judul | Deskripsi | Kategori | Link | Tahun',
    '',
    'Lihat / hapus:',
    'daftar portfolio',
    'hapus portfolio <id>',
    '',
    'Contoh:',
    'portfolio: Aura OS | Rebranding studio | Web | https://aura.studio | 2026',
  ].join('\n'),
  'guide:produk': [
    '🛍 PRODUK',
    DIVIDER,
    'Tambah produk:',
    'produk: Nama | Kategori | Harga | Deskripsi',
    'Wajib lampirkan foto atau video pada pesan yang sama.',
    '',
    'Ubah produk:',
    'ubah produk: ID | Nama | Kategori | Harga | Deskripsi',
    '',
    'Lihat / hapus:',
    'daftar produk',
    'hapus produk <id>',
    '',
    'Contoh:',
    'produk: Neo-Tokyo UI Kit | Template | Rp 250.000 | 120 komponen siap pakai',
  ].join('\n'),
  'guide:musik': [
    '🎵 MUSIK',
    DIVIDER,
    'Tambah musik:',
    'musik: Judul | Artis | Album | Link YouTube',
    'Lampirkan gambar album. Bila tidak ada, cover memakai thumbnail YouTube.',
    '',
    'Ubah musik:',
    'ubah musik: ID | Judul | Artis | Album | Link YouTube',
    'Lampirkan gambar baru untuk mengganti cover.',
    '',
    'Lihat / hapus:',
    'daftar musik',
    'hapus musik <id>',
    '',
    'Contoh:',
    'musik: Resonance | HOME | Odyssey | https://music.youtube.com/watch?v=8GW6sLrK40k',
  ].join('\n'),
  'guide:notifikasi': [
    '🔔 NOTIFIKASI',
    DIVIDER,
    'Kirim pengumuman:',
    'pengumuman: Judul | Pesan',
    '',
    'Kirim promo:',
    'promo: Judul | Pesan',
    'Tambah "| shop" untuk membuka aplikasi saat notifikasi diklik.',
    'Pilihan appId: social, profile, portfolio, shop, music, news, community.',
    '',
    'Lihat / hapus:',
    'daftar',
    'hapus <id>',
    '',
    'Contoh:',
    'promo: Diskon 20% | Aset terbatas | shop',
  ].join('\n'),
  'guide:ringkas': [
    '💡 PANDUAN SINGKAT',
    DIVIDER,
    'Semua perintah memakai tanda "|" sebagai pemisah kolom.',
    'Baris baru tidak perlu; tulis satu baris saja.',
    '',
    'Urutan kerja yang disarankan:',
    '1. Tulis berita atau produk dengan foto.',
    '2. Kirim promo ke notifikasi.',
    '3. Kirim "cek web" untuk memastikan tampil di website.',
    '',
    'Foto dan video diunggah otomatis ke Supabase Storage.',
    'Batas ukuran Telegram: 20 MB per file.',
  ].join('\n'),
};

/** Tombol menu utama. */
const MAIN_MENU_KEYBOARD = {
  inline_keyboard: [
    [
      { text: '📰 Berita', callback_data: 'guide:berita' },
      { text: '🎨 Portfolio', callback_data: 'guide:portfolio' },
    ],
    [
      { text: '🛍 Produk', callback_data: 'guide:produk' },
      { text: '🎵 Musik', callback_data: 'guide:musik' },
    ],
    [
      { text: '🔔 Notifikasi', callback_data: 'guide:notifikasi' },
      { text: '🧪 Cek Web', callback_data: 'action:cekweb' },
    ],
    [{ text: '🔄 Sinkron data lama', callback_data: 'action:sync' }],
    [{ text: '💡 Panduan singkat', callback_data: 'guide:ringkas' }],
  ],
};

const BACK_KEYBOARD = {
  inline_keyboard: [[{ text: '« Menu utama', callback_data: 'menu' }]],
};

/* ------------------------------------------------------------------ */
/* Storage                                                             */
/* ------------------------------------------------------------------ */

async function readNotifications() {
  return store.list('notifications');
}

function sortNotifications(notifications) {
  return [...notifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

async function createNotification({ category, title, message, appId }) {
  return store.insert('notifications', {
    id: `notif-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    category,
    title,
    message,
    createdAt: new Date().toISOString(),
    ...(appId ? { appId } : {}),
  });
}

async function readNews() {
  return store.list('news');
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
  const now = new Date();
  return {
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
}

async function updateNews(id, { title, excerpt, category, coverImage }) {
  const existing = (await store.list('news')).find((article) => article.id === id);
  if (!existing) return null;
  const changes = {
    title,
    excerpt,
    category,
    readTime: newsReadTime(excerpt),
    content: excerpt,
    ...(coverImage ? { coverImage } : {}),
  };
  return store.patch('news', id, changes);
}

/* ------------------------------------------------------------------ */
/* Generic stores (portfolio, produk, musik)                           */
/* ------------------------------------------------------------------ */

function sortByCreated(items) {
  return [...items].sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

async function createPortfolio({ title, description, category, liveUrl, year, mediaUrl, mediaKind }) {
  const isVideo = mediaKind === 'video';
  return store.insert('portfolio', {
    id: newId('portfolio'),
    title,
    description,
    category,
    year,
    liveUrl,
    coverImage: isVideo ? '' : mediaUrl,
    videoUrl: isVideo ? mediaUrl : '',
    mediaType: isVideo ? 'video' : 'image',
    createdAt: new Date().toISOString(),
  });
}

async function updatePortfolio(id, { title, description, category, liveUrl, year, mediaUrl, mediaKind }) {
  const existing = (await store.list('portfolio')).find((item) => item.id === id);
  if (!existing) return null;
  const changes = { title, description, category, liveUrl, year };
  if (mediaUrl) {
    changes.coverImage = mediaKind === 'video' ? '' : mediaUrl;
    changes.videoUrl = mediaKind === 'video' ? mediaUrl : '';
    changes.mediaType = mediaKind;
  }
  return store.patch('portfolio', id, changes);
}

async function createProduct({ name, category, price, description, mediaUrl, mediaKind }) {
  const isVideo = mediaKind === 'video';
  return store.insert('products', {
    id: newId('produk'),
    name,
    category,
    price,
    description,
    coverImage: isVideo ? '' : mediaUrl,
    videoUrl: isVideo ? mediaUrl : '',
    mediaType: isVideo ? 'video' : 'image',
    createdAt: new Date().toISOString(),
  });
}

async function updateProduct(id, { name, category, price, description, mediaUrl, mediaKind }) {
  const existing = (await store.list('products')).find((item) => item.id === id);
  if (!existing) return null;
  const changes = { name, category, price, description };
  if (mediaUrl) {
    changes.coverImage = mediaKind === 'video' ? '' : mediaUrl;
    changes.videoUrl = mediaKind === 'video' ? mediaUrl : '';
    changes.mediaType = mediaKind;
  }
  return store.patch('products', id, changes);
}

async function createMusic({ title, artist, album, youtubeId, coverUrl }) {
  // Hanya kolom tabel yang dikirim; coverHint tidak disimpan.
  return store.insert('music', {
    id: newId('music'),
    title,
    artist,
    album,
    youtubeId,
    youtubeUrl: `https://music.youtube.com/watch?v=${youtubeId}`,
    coverUrl: coverUrl || `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
    duration: 0,
    createdAt: new Date().toISOString(),
  });
}

async function updateMusic(id, { title, artist, album, youtubeId, coverUrl }) {
  const existing = (await store.list('music')).find((item) => item.id === id);
  if (!existing) return null;
  return store.patch('music', id, {
    title,
    artist,
    album,
    youtubeId,
    youtubeUrl: `https://music.youtube.com/watch?v=${youtubeId}`,
    coverUrl: coverUrl || existing.coverUrl || `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
  });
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

async function sendTelegramReply(chatId, body, replyMarkup) {
  if (!BOT_TOKEN) return;
  try {
    await callTelegram('sendMessage', {
      chat_id: chatId,
      text: body,
      disable_web_page_preview: true,
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    });
  } catch (error) {
    console.error('[telegram] reply failed:', error.message);
  }
}

/** Ganti isi pesan lama (dipakai tombol menu). */
async function editTelegramMessage(chatId, messageId, body, replyMarkup) {
  if (!BOT_TOKEN || !chatId || !messageId) {
    await sendTelegramReply(chatId, body, replyMarkup);
    return;
  }
  try {
    await callTelegram('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: body,
      disable_web_page_preview: true,
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    });
  } catch (error) {
    if (/not modified/i.test(error.message)) return;
    console.error('[telegram] edit failed:', error.message);
    await sendTelegramReply(chatId, body, replyMarkup);
  }
}

/** Isi daftar perintah di tombol "/" Telegram. */
async function registerBotCommands() {
  if (!BOT_TOKEN) return;
  try {
    await callTelegram('setMyCommands', {
      commands: [
        { command: 'bantuan', description: 'Menu dan panduan' },
        { command: 'daftar', description: '5 notifikasi terakhir' },
        { command: 'cekweb', description: 'Periksa website dan data' },
        { command: 'id', description: 'Lihat ID Telegram' },
      ],
    });
  } catch (error) {
    console.warn('[telegram] setMyCommands gagal:', error.message);
  }
}

/** Tombol menu yang ditekan. */
async function handleCallbackQuery(query) {
  const userId = String(query?.from?.id ?? '');
  const chatId = query?.message?.chat?.id;
  const messageId = query?.message?.message_id;
  const data = String(query?.data || '');

  const answer = async (text, alert = false) => {
    try {
      await callTelegram('answerCallbackQuery', {
        callback_query_id: query.id,
        ...(text ? { text, show_alert: alert } : {}),
      });
    } catch (error) {
      console.error('[telegram] answerCallbackQuery gagal:', error.message);
    }
  };

  if (!ADMIN_IDS.includes(userId)) {
    await answer('Akses ditolak. ID Anda belum terdaftar sebagai admin.', true);
    return;
  }

  await answer();

  if (data === 'menu') {
    await editTelegramMessage(chatId, messageId, HELP_TEXT, MAIN_MENU_KEYBOARD);
    return;
  }

  if (data === 'action:sync') {
    await editTelegramMessage(chatId, messageId, '🔄 Menyalin data lama ke Supabase...');
    try {
      const report = await store.syncFromFiles();
      await editTelegramMessage(chatId, messageId, formatSyncReport(report), BACK_KEYBOARD);
    } catch (error) {
      await editTelegramMessage(
        chatId,
        messageId,
        `Salin data gagal.\n\nPenyebab: ${String(error.message || error).slice(0, 300)}`,
        BACK_KEYBOARD
      );
    }
    return;
  }

  if (data === 'action:cekweb') {
    await editTelegramMessage(chatId, messageId, '🧪 Memeriksa website, tunggu sebentar...');
    try {
      const report = await buildWebsiteReport({ websiteUrl: WEBSITE_URL, store });
      await editTelegramMessage(chatId, messageId, report, BACK_KEYBOARD);
    } catch (error) {
      await editTelegramMessage(
        chatId,
        messageId,
        `Cek web gagal.\n\nPenyebab: ${String(error.message || error).slice(0, 300)}`,
        BACK_KEYBOARD
      );
    }
    return;
  }

  const guide = GUIDES[data];
  if (guide) {
    await editTelegramMessage(chatId, messageId, guide, BACK_KEYBOARD);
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
  const contentType = MEDIA_CONTENT_TYPES[ext] || 'application/octet-stream';

  // Supabase Storage dulu: URL-nya penuh, jadi langsung tampil di website.
  try {
    const publicUrl = await store.uploadMedia(name, buffer, contentType);
    if (publicUrl) return { url: publicUrl, kind: candidate.kind };
  } catch (error) {
    console.error('[media] upload Supabase gagal, simpan ke disk:', error.message);
  }

  mkdirSync(MEDIA_DIR, { recursive: true });
  writeFileSync(resolve(MEDIA_DIR, name), buffer);
  return { url: `/media/${name}`, kind: candidate.kind };
}

function mediaKindFromUrl(url) {
  return VIDEO_URL_RE.test(url) ? 'video' : 'image';
}

/** Cover musik: pakai lampiran gambar, atau URL gambar di kolom ke-5. */
function pickMusicCover(media, coverHint) {
  if (media && media.kind === 'image' && media.url) return media.url;
  const hint = String(coverHint || '').trim();
  if (!hint) return '';
  if (VIDEO_URL_RE.test(hint)) return '';
  return IMAGE_URL_RE.test(hint) || /^https?:\/\//i.test(hint) ? hint : '';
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
  if (/^(?:cek|check|periksa)\s+(?:web|website|situs)$/.test(lower)) return { type: 'web_check' };
  if (/^cekweb$/.test(lower)) return { type: 'web_check' };
  if (/^(sinkron|sync|migrasi)$/.test(lower)) return { type: 'sync' };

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
    const [id, title, artist, album, linkRaw, coverHint] = updateMusicMatch[1]
      .split('|')
      .map((part) => part.trim());
    const youtubeId = extractYouTubeId(linkRaw);
    if (id && title && artist && album && youtubeId) {
      return { type: 'music_update', id, title, artist, album, youtubeId, coverHint };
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
    const [title, artist, album, linkRaw, coverHint] = musicMatch[1]
      .split('|')
      .map((part) => part.trim());
    const youtubeId = extractYouTubeId(linkRaw);
    if (title && artist && album && youtubeId) {
      return { type: 'music_publish', title, artist, album, youtubeId, coverHint };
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
    await sendTelegramReply(chatId, HELP_TEXT, MAIN_MENU_KEYBOARD);
    return;
  }

  if (command.type === 'sync') {
    const report = await store.syncFromFiles();
    await sendTelegramReply(chatId, formatSyncReport(report), MAIN_MENU_KEYBOARD);
    return;
  }

  if (command.type === 'web_check') {
    await sendTelegramReply(chatId, 'Memeriksa website, tunggu sebentar...');
    await sendTelegramReply(chatId, await buildWebsiteReport({ websiteUrl: WEBSITE_URL, store }));
    return;
  }

  if (command.type === 'list') {
    const notifications = sortNotifications(await readNotifications()).slice(0, 5);
    const body = notifications.length
      ? notifications
          .map((item) => `• [${item.category}] ${item.title} (${item.id})`)
          .join('\n')
      : 'Belum ada notifikasi.';
    await sendTelegramReply(chatId, body);
    return;
  }

  if (command.type === 'news_list') {
    const articles = sortNews(await readNews()).slice(0, 5);
    const body = articles.length
      ? articles
          .map((item) => `• [${item.category}] ${item.title} (${item.id})`)
          .join('\n')
      : 'Belum ada berita di aplikasi Berita.';
    await sendTelegramReply(chatId, body);
    return;
  }

  if (command.type === 'portfolio_list') {
    const projects = sortByCreated(await store.list('portfolio')).slice(0, 5);
    const body = projects.length
      ? projects
          .map((item) => `• ${item.title} (${item.year || '-'}) (${item.id})`)
          .join('\n')
      : 'Belum ada portofolio di aplikasi Portfolio.';
    await sendTelegramReply(chatId, body);
    return;
  }

  if (command.type === 'product_list') {
    const products = sortByCreated(await store.list('products')).slice(0, 5);
    const body = products.length
      ? products
          .map((item) => `• [${item.category}] ${item.name} — ${item.price} (${item.id})`)
          .join('\n')
      : 'Belum ada produk di aplikasi Shop.';
    await sendTelegramReply(chatId, body);
    return;
  }

  if (command.type === 'music_list') {
    const tracks = sortByCreated(await store.list('music')).slice(0, 5);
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
    const article = await store.insert(
      'news',
      createNews({ ...command, coverImage: media?.url || '' })
    );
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
    const project = await createPortfolio({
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
    const product = await createProduct({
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
    const coverUrl = pickMusicCover(media, command.coverHint);
    const { title, artist, album, youtubeId } = command;
    const track = await createMusic({ title, artist, album, youtubeId, coverUrl });
    await sendTelegramReply(
      chatId,
      `Musik tersimpan di aplikasi Music.\n${track.title} — ${track.artist}\nYouTube ID: ${track.youtubeId}\n${coverUrl ? 'Gambar album: ya' : 'Gambar album: thumbnail YouTube (tidak ada gambar dilampirkan)'}\nID: ${track.id}`
    );
    return;
  }

  if (command.type === 'portfolio_update') {
    const media = await saveTelegramMedia(message);
    const project = await updatePortfolio(command.id, {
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
    const product = await updateProduct(command.id, {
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
    const coverUrl = pickMusicCover(media, command.coverHint);
    const { title, artist, album, youtubeId } = command;
    const track = await updateMusic(command.id, { title, artist, album, youtubeId, coverUrl });
    if (!track) {
      await sendTelegramReply(chatId, `Musik ${command.id} tidak ditemukan.`);
      return;
    }
    await sendTelegramReply(
      chatId,
      `Musik diperbarui.\n${track.title} — ${track.artist}\nYouTube ID: ${track.youtubeId}\n${coverUrl ? 'Gambar album diganti.' : 'Gambar album tetap seperti sebelumnya.'}\nID: ${track.id}`
    );
    return;
  }

  if (command.type === 'portfolio_delete') {
    if (!(await store.remove('portfolio', command.id))) {
      await sendTelegramReply(chatId, `Portofolio ${command.id} tidak ditemukan.`);
      return;
    }
    await sendTelegramReply(chatId, `Portofolio ${command.id} dihapus.`);
    return;
  }

  if (command.type === 'product_delete') {
    if (!(await store.remove('products', command.id))) {
      await sendTelegramReply(chatId, `Produk ${command.id} tidak ditemukan.`);
      return;
    }
    await sendTelegramReply(chatId, `Produk ${command.id} dihapus.`);
    return;
  }

  if (command.type === 'music_delete') {
    if (!(await store.remove('music', command.id))) {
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
      'Format: musik: Judul | Artis | Album | Link/ID YouTube Music\nLampirkan gambar album pada pesan ini, atau taruh URL gambar di kolom ke-5.\nLink YouTube harus valid.'
    );
    return;
  }

  if (command.type === 'music_invalid_update') {
    await sendTelegramReply(
      chatId,
      'Format: ubah musik: ID | Judul | Artis | Album | Link/ID YouTube\nLampirkan gambar album baru bila ingin mengganti cover.'
    );
    return;
  }

  if (command.type === 'news_update') {
    const media = await saveTelegramMedia(message);
    const article = await updateNews(command.id, {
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
    if (!(await store.remove('news', command.id))) {
      await sendTelegramReply(chatId, `Berita ${command.id} tidak ditemukan.`);
      return;
    }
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
    if (!(await store.remove('notifications', command.id))) {
      await sendTelegramReply(chatId, `Notifikasi ${command.id} tidak ditemukan.`);
      return;
    }
    await sendTelegramReply(chatId, `Notifikasi ${command.id} dihapus.`);
    return;
  }

  if (command.type === 'publish') {
    const notification = await createNotification(command);
    await sendTelegramReply(
      chatId,
      `Tersimpan: [${notification.category}] ${notification.title}\nID: ${notification.id}`
    );
  }
}

async function handleUpdate(update) {
  if (update.callback_query) {
    await handleCallbackQuery(update.callback_query);
    return;
  }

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
    // Send the reason to the admin so the problem is visible without opening logs.
    const reason = String(error.message || error).slice(0, 600);
    await sendTelegramReply(
      chatId,
      `Gagal memproses perintah.\n\nPenyebab: ${reason}\n\nSalin teks ini ke pengembang.`
    );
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
  await registerBotCommands();
  while (!pollingStopped) {
    try {
      const updates = await callTelegram('getUpdates', {
        offset: updateOffset,
        timeout: 30,
        allowed_updates: ['message', 'callback_query'],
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

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'OPTIONS') {
    applyCors(res);
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && url.pathname === '/health') {
    sendJson(res, 200, {
      ok: true,
      telegram: Boolean(BOT_TOKEN),
      storage: store.cloud ? 'supabase' : 'json',
    });
    return;
  }

  try {
    if (req.method === 'GET' && url.pathname === '/api/notifications') {
      res.setHeader('Cache-Control', 'no-store');
      sendJson(res, 200, sortNotifications(await readNotifications()));
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/news') {
      res.setHeader('Cache-Control', 'no-store');
      sendJson(res, 200, sortNews(await readNews()));
      return;
    }

    const storeRoutes = {
      '/api/portfolio': 'portfolio',
      '/api/products': 'products',
      '/api/music': 'music',
    };
    if (req.method === 'GET' && storeRoutes[url.pathname]) {
      res.setHeader('Cache-Control', 'no-store');
      sendJson(res, 200, sortByCreated(await store.list(storeRoutes[url.pathname])));
      return;
    }
  } catch (error) {
    console.error('[server] gagal membaca data:', error.message);
    sendJson(res, 500, { error: 'gagal membaca data' });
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
  console.log(`[server] storage: ${store.cloud ? 'Supabase' : 'file JSON'}`);
  console.log(`[server] media dir: ${MEDIA_DIR}`);
  if (!store.cloud) {
    console.warn('[server] SUPABASE_URL / SUPABASE_SERVICE_KEY kosong – data ditulis ke file JSON');
  }
  if (!BOT_TOKEN) {
    console.warn('[server] TELEGRAM_BOT_TOKEN is not set – bot polling is disabled');
  }
  if (!ADMIN_IDS.length) {
    console.warn('[server] ADMIN_TELEGRAM_IDS is empty – messages will be ignored');
  }
  if (store.cloud) {
    void store
      .syncFromFiles()
      .then((report) => {
        const total = Object.values(report.tables).reduce((sum, info) => sum + info.masuk, 0);
        console.log(`[sync] data lama → Supabase: ${total} baru masuk`);
        for (const [kind, info] of Object.entries(report.tables)) {
          if (info.masuk || info.gagal) console.log(`[sync] ${kind}: masuk ${info.masuk}, gagal ${info.gagal}`);
        }
      })
      .catch((error) => console.warn('[sync] gagal:', error.message));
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
