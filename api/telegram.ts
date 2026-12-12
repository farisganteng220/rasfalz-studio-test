// Vercel serverless Telegram webhook. POST /api/telegram
// Env: TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_IDS, SUPABASE_URL, SUPABASE_SERVICE_KEY

const TOKEN = process.env.TELEGRAM_BOT_TOKEN!;
const ADMIN_IDS = (process.env.TELEGRAM_ADMIN_IDS || '').split(',').map((s) => s.trim()).filter(Boolean);
const SB_URL = process.env.SUPABASE_URL!;
const SB_KEY = process.env.SUPABASE_SERVICE_KEY!;

const api = (m: string, b: object) =>
  fetch(`https://api.telegram.org/bot${TOKEN}/${m}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(b),
  });

const send = (chat_id: number | string, text: string) =>
  api('sendMessage', { chat_id, text, parse_mode: 'HTML' });

const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) +
  '-' + Date.now().toString(36);

async function sbInsert(table: string, row: object) {
  const r = await fetch(`${SB_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(row),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

async function sbDelete(table: string, id: string) {
  const r = await fetch(`${SB_URL}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
  });
  if (!r.ok) throw new Error(await r.text());
}

async function tgFileUrl(file_id: string): Promise<string> {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/getFile?file_id=${file_id}`);
  const j = await r.json();
  return `https://api.telegram.org/file/bot${TOKEN}/${j.result.file_path}`;
}

const HELP = `<b>Rasfalz Studio Bot</b>\n\nBerita:\n<code>/berita Judul | Kategori | Excerpt | coverUrl | paragraf1 ;; paragraf2</code>\n\nProduk:\n<code>/produk Nama | Kategori | 250000 | imgUrl | deskripsi | fitur1 ; fitur2</code>\nKategori: Templates, Prints, Merch, Services\n\nPortofolio:\n<code>/portofolio Judul | Kategori | Client | coverUrl | subtitle | deskripsi</code>\n\nKirim foto + caption pakai format di atas, URL gambar boleh dikosongkan, foto jadi cover.\n\nLain:\n<code>/hapus articles|products|projects id-nya</code>`;

function splitPipe(s: string): string[] {
  return s.split('|').map((x) => x.trim());
}

export default async function handler(req: any, res: any) {
  if (req.method === 'GET') return res.status(200).send('OK, set webhook ke /api/telegram');
  const msg = req.body?.message;
  if (!msg) return res.status(200).send('no message');
  const chatId = String(msg.chat?.id);
  const fromId = String(msg.from?.id);

  if (ADMIN_IDS.length && !ADMIN_IDS.includes(fromId) && !ADMIN_IDS.includes(chatId)) {
    await send(msg.chat.id, '⛔ ID kamu tidak terdaftar. Kirim ID ini ke admin: <code>' + fromId + '</code>');
    return res.status(200).send('forbidden');
  }

  // foto + caption dianggap teks perintah
  let text: string = msg.text || msg.caption || '';
  let photoCover = '';
  if (msg.photo?.length) {
    try {
      photoCover = await tgFileUrl(msg.photo[msg.photo.length - 1].file_id);
    } catch {}
  }

  if (!text.startsWith('/')) {
    await send(msg.chat.id, HELP);
    return res.status(200).send('ok');
  }

  const [cmd, ...rest] = text.split(' ');
  const body = rest.join(' ').trim();

  try {
    if (cmd === '/start') {
      await send(msg.chat.id, HELP);
    } else if (cmd === '/berita') {
      // Judul | Kategori | Excerpt | cover | p1 ;; p2
      const [title = '', cat = 'Umum', excerpt = '', cover = '', contentRaw = ''] = splitPipe(body);
      if (!title) throw new Error('Judul kosong. Format:\n/berita Judul | Kategori | Excerpt | coverUrl | isi');
      const id = slug(title);
      await sbInsert('articles', {
        id,
        title,
        category: cat || 'Umum',
        date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        read_time: '3 min read',
        excerpt: excerpt || title,
        content: contentRaw ? contentRaw.split(';;').map((s) => s.trim()).filter(Boolean) : [excerpt || title],
        cover_image: cover || photoCover || '',
      });
      await send(msg.chat.id, `✅ Berita tersimpan.\nID: <code>${id}</code>\nCek web ~1 menit lagi.`);
    } else if (cmd === '/produk') {
      // Nama | Kategori | harga | img | deskripsi | f1 ; f2
      const [name = '', cat = 'Templates', priceRaw = '0', img = '', desc = '', featRaw = ''] = splitPipe(body);
      if (!name) throw new Error('Nama kosong. Format:\n/produk Nama | Kategori | 250000 | imgUrl | deskripsi | f1 ; f2');
      const price = parseInt(priceRaw.replace(/[^0-9]/g, ''), 10) || 0;
      const id = slug(name);
      await sbInsert('products', {
        id,
        name,
        category: cat || 'Templates',
        price,
        formatted_price: 'Rp ' + price.toLocaleString('id-ID'),
        rating: 5.0,
        sales_count: 0,
        image: img || photoCover || '',
        description: desc || name,
        features: featRaw ? featRaw.split(';').map((s) => s.trim()).filter(Boolean) : [],
        in_stock: true,
      });
      await send(msg.chat.id, `✅ Produk tersimpan.\nID: <code>${id}</code>`);
    } else if (cmd === '/portofolio') {
      // Judul | Kategori | Client | cover | subtitle | deskripsi
      const [title = '', cat = 'UI/UX Design', client = '', cover = '', subtitle = '', desc = ''] = splitPipe(body);
      if (!title) throw new Error('Judul kosong. Format:\n/portofolio Judul | Kategori | Client | coverUrl | subtitle | deskripsi');
      const id = slug(title);
      await sbInsert('projects', {
        id,
        title,
        subtitle: subtitle || desc || title,
        category: cat || 'UI/UX Design',
        year: String(new Date().getFullYear()),
        client: client || '-',
        role: '',
        tools: [],
        timeline: '',
        problem: desc || '',
        process: '',
        solution: desc || '',
        results: '',
        cover_image: cover || photoCover || '',
        gallery_images: cover || photoCover ? [cover || photoCover] : [],
      });
      await send(msg.chat.id, `✅ Portofolio tersimpan.\nID: <code>${id}</code>`);
    } else if (cmd === '/hapus') {
      const [table, id] = body.split(' ').map((s) => s.trim());
      if (!['articles', 'products', 'projects'].includes(table) || !id) throw new Error('Format:\n/hapus articles|products|projects id-nya');
      await sbDelete(table, id);
      await send(msg.chat.id, `🗑 Dihapus: ${table}/${id}`);
    } else {
      await send(msg.chat.id, HELP);
    }
  } catch (e: any) {
    await send(msg.chat.id, `❌ Gagal: ${e.message || e}`);
  }
  return res.status(200).send('ok');
}
