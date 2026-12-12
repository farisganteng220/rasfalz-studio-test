import { createServer } from 'node:http';
import {
  readFileSync,
  writeFileSync,
  renameSync,
  mkdirSync,
  existsSync,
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
  'ubah berita: ID | Judul | Deskripsi | Kategori',
  'daftar berita',
  'hapus berita <id>',
  `Kategori: ${NEWS_CATEGORIES}`,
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

function createNews({ title, excerpt, category }) {
  const articles = readNews();
  const now = new Date();
  const article = {
    id: `news-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    excerpt,
    category,
    date: formatNewsDate(now),
    readTime: newsReadTime(excerpt),
    coverImage: '',
    bentoType: 'square-1x1',
    isFresh: true,
    content: excerpt,
    createdAt: now.toISOString(),
  };
  writeNews(sortNews([article, ...articles]));
  return article;
}

function updateNews(id, { title, excerpt, category }) {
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
    updatedAt: new Date().toISOString(),
  };
  const next = [...articles];
  next[index] = updated;
  writeNews(sortNews(next));
  return updated;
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
  if (/^daftar\s+berita$/i.test(lower)) return { type: 'news_list' };
  if (/^id$/.test(lower)) return { type: 'id' };

  const deleteNewsMatch = trimmed.match(/^hapus\s+berita\s+(\S+)/i);
  if (deleteNewsMatch) return { type: 'news_delete', id: deleteNewsMatch[1] };

  const deleteMatch = trimmed.match(/^hapus\s+(\S+)/i);
  if (deleteMatch) return { type: 'delete', id: deleteMatch[1] };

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

async function handleAdminMessage({ chatId, userId, text }) {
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

  if (command.type === 'news_publish') {
    const article = createNews(command);
    await sendTelegramReply(
      chatId,
      `Berita tersimpan di aplikasi Berita.\n[${article.category}] ${article.title}\nID: ${article.id}`
    );
    return;
  }

  if (command.type === 'news_update') {
    const article = updateNews(command.id, command);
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
  if (!message?.text) return;

  const chatId = message.chat?.id;
  const userId = String(message.from?.id ?? '');
  if (chatId === undefined) return;

  const command = parseCommand(message.text);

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
    await handleAdminMessage({ chatId, userId, text: message.text });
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

  sendJson(res, 404, { error: 'not found' });
});

server.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
  console.log(`[server] notifications file: ${DATA_FILE}`);
  console.log(`[server] news file: ${NEWS_FILE}`);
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
