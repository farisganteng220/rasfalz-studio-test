import { createServer } from 'node:http';
import { createHmac, timingSafeEqual } from 'node:crypto';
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
const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || '';
const APP_SECRET = process.env.META_APP_SECRET || '';
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN || '';
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
const GRAPH_VERSION = process.env.WHATSAPP_API_VERSION || 'v22.0';
const DATA_FILE = process.env.NOTIFICATIONS_FILE
  ? resolve(process.env.NOTIFICATIONS_FILE)
  : resolve(__dirname, 'data/notifications.json');

const ADMIN_NUMBERS = (process.env.ADMIN_WHATSAPP_NUMBERS || '')
  .split(',')
  .map((number) => number.replace(/\D/g, ''))
  .filter(Boolean);

const CATEGORY_ALIASES = {
  pengumuman: 'announcement',
  announcement: 'announcement',
  promo: 'promo',
  promosi: 'promo',
  promotion: 'promo',
  berita: 'news',
  news: 'news',
};

const SEEN_MESSAGE_IDS = new Set();
const MAX_SEEN_IDS = 500;

const HELP_TEXT = [
  'Format perintah:',
  'pengumuman: Judul | Pesan',
  'promo: Judul | Pesan',
  'berita: Judul | Pesan',
  '',
  'Tambahkan "| appId" di akhir untuk membuka aplikasi tertentu, mis:',
  'promo: Diskon 20% | Aset terbatas | shop',
  '',
  'Perintah lain:',
  'daftar  — lihat notifikasi terakhir',
  'hapus <id> — hapus notifikasi',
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

/* ------------------------------------------------------------------ */
/* WhatsApp helpers                                                    */
/* ------------------------------------------------------------------ */

function parseCommand(text) {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();

  if (/^(bantuan|help)$/.test(lower)) return { type: 'help' };
  if (/^(daftar|list)$/.test(lower)) return { type: 'list' };

  const deleteMatch = trimmed.match(/^hapus\s+(\S+)/i);
  if (deleteMatch) return { type: 'delete', id: deleteMatch[1] };

  const publishMatch = trimmed.match(/^([a-zA-Z]+)\s*[:\-]\s*([\s\S]+)$/);
  if (publishMatch) {
    const category = CATEGORY_ALIASES[publishMatch[1].toLowerCase()];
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

function collectIncomingMessages(payload) {
  const messages = [];
  for (const entry of payload.entry || []) {
    for (const change of entry.changes || []) {
      const value = change.value || {};
      for (const message of value.messages || []) {
        if (message.type !== 'text' || !message.text?.body) continue;
        messages.push({
          id: message.id,
          from: String(message.from || '').replace(/\D/g, ''),
          text: message.text.body,
        });
      }
    }
  }
  return messages;
}

async function sendWhatsAppReply(to, body) {
  if (!WHATSAPP_TOKEN || !PHONE_NUMBER_ID) {
    console.warn('[whatsapp] reply skipped: WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID not set');
    return;
  }
  try {
    const response = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to,
          type: 'text',
          text: { body },
        }),
      }
    );
    if (!response.ok) {
      console.error('[whatsapp] reply failed:', response.status, await response.text());
    }
  } catch (error) {
    console.error('[whatsapp] reply error:', error.message);
  }
}

async function handleAdminMessage(message) {
  const command = parseCommand(message.text);

  if (command.type === 'help' || command.type === 'unknown') {
    await sendWhatsAppReply(message.from, HELP_TEXT);
    return;
  }

  if (command.type === 'list') {
    const notifications = sortNotifications(readNotifications()).slice(0, 5);
    const body = notifications.length
      ? notifications
          .map((item) => `• [${item.category}] ${item.title} (${item.id})`)
          .join('\n')
      : 'Belum ada notifikasi.';
    await sendWhatsAppReply(message.from, body);
    return;
  }

  if (command.type === 'delete') {
    const notifications = readNotifications();
    const exists = notifications.some((item) => item.id === command.id);
    if (!exists) {
      await sendWhatsAppReply(message.from, `Notifikasi ${command.id} tidak ditemukan.`);
      return;
    }
    writeNotifications(notifications.filter((item) => item.id !== command.id));
    await sendWhatsAppReply(message.from, `Notifikasi ${command.id} dihapus.`);
    return;
  }

  if (command.type === 'publish') {
    const notification = createNotification(command);
    await sendWhatsAppReply(
      message.from,
      `Tersimpan: [${notification.category}] ${notification.title}\nID: ${notification.id}`
    );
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

function verifySignature(rawBody, signatureHeader) {
  if (!APP_SECRET) return true;
  if (!signatureHeader) return false;
  const expected = `sha256=${createHmac('sha256', APP_SECRET).update(rawBody).digest('hex')}`;
  const received = Buffer.from(signatureHeader, 'utf8');
  const expectedBuffer = Buffer.from(expected, 'utf8');
  return (
    received.length === expectedBuffer.length &&
    timingSafeEqual(received, expectedBuffer)
  );
}

function readBody(req) {
  return new Promise((resolveBody, rejectBody) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 2 * 1024 * 1024) {
        rejectBody(new Error('payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolveBody(Buffer.concat(chunks).toString('utf8')));
    req.on('error', rejectBody);
  });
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
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/notifications') {
    res.setHeader('Cache-Control', 'no-store');
    sendJson(res, 200, sortNotifications(readNotifications()));
    return;
  }

  if (url.pathname === '/webhooks/whatsapp') {
    if (req.method === 'GET') {
      const mode = url.searchParams.get('hub.mode');
      const token = url.searchParams.get('hub.verify_token');
      const challenge = url.searchParams.get('hub.challenge');
      if (mode === 'subscribe' && VERIFY_TOKEN && token === VERIFY_TOKEN) {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end(challenge || '');
      } else {
        res.writeHead(403);
        res.end('Forbidden');
      }
      return;
    }

    if (req.method === 'POST') {
      let rawBody = '';
      try {
        rawBody = await readBody(req);
      } catch (error) {
        sendJson(res, 413, { error: error.message });
        return;
      }

      if (!verifySignature(rawBody, req.headers['x-hub-signature-256'])) {
        sendJson(res, 401, { error: 'invalid signature' });
        return;
      }

      let payload;
      try {
        payload = JSON.parse(rawBody);
      } catch {
        sendJson(res, 400, { error: 'invalid json' });
        return;
      }

      // Always acknowledge quickly so Meta does not retry.
      sendJson(res, 200, { received: true });

      const incoming = collectIncomingMessages(payload);
      for (const message of incoming) {
        if (SEEN_MESSAGE_IDS.has(message.id)) continue;
        SEEN_MESSAGE_IDS.add(message.id);
        if (SEEN_MESSAGE_IDS.size > MAX_SEEN_IDS) {
          SEEN_MESSAGE_IDS.delete(SEEN_MESSAGE_IDS.values().next().value);
        }

        if (!ADMIN_NUMBERS.includes(message.from)) {
          console.warn(`[whatsapp] ignored message from non-admin ${message.from}`);
          continue;
        }
        try {
          await handleAdminMessage(message);
        } catch (error) {
          console.error('[whatsapp] handler error:', error.message);
          await sendWhatsAppReply(message.from, 'Gagal memproses perintah. Coba lagi.');
        }
      }
      return;
    }
  }

  sendJson(res, 404, { error: 'not found' });
});

server.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
  console.log(`[server] notifications file: ${DATA_FILE}`);
  if (!VERIFY_TOKEN) console.warn('[server] WHATSAPP_VERIFY_TOKEN is not set');
  if (!ADMIN_NUMBERS.length) console.warn('[server] ADMIN_WHATSAPP_NUMBERS is empty – messages will be ignored');
  if (!APP_SECRET) console.warn('[server] META_APP_SECRET is not set – webhook signatures are not verified');
});
