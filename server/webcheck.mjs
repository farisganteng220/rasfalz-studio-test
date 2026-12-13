/**
 * Pemeriksaan kesehatan website untuk perintah bot "cek web".
 * Memeriksa halaman, file JS/CSS, dan isi tabel Supabase.
 */

const WEB_CHECK_TIMEOUT = 12000;
const WEB_CHECK_PAGES = ['/', '/news', '/portfolio', '/shop', '/music'];
const WEB_CHECK_TABLES = [
  ['news', 'Berita'],
  ['portfolio', 'Portfolio'],
  ['products', 'Produk'],
  ['music', 'Musik'],
  ['notifications', 'Notifikasi'],
];

/** Ambil URL dengan batas waktu; error dikembalikan sebagai teks, bukan dilempar. */
async function fetchWithTimeout(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WEB_CHECK_TIMEOUT);
  const started = Date.now();
  try {
    const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    return { response, ms: Date.now() - started, error: '' };
  } catch (error) {
    const message =
      error?.name === 'AbortError' ? 'timeout, tidak ada jawaban' : error?.message || 'gagal';
    return { response: null, ms: Date.now() - started, error: message };
  } finally {
    clearTimeout(timer);
  }
}

/** Periksa satu halaman: status 200 dan berisi wadah aplikasi. */
async function checkPage(websiteUrl, path) {
  const { response, ms, error } = await fetchWithTimeout(`${websiteUrl}${path}`);
  const label = path === '/' ? 'Beranda' : path;
  if (!response) return { ok: false, label, detail: error };
  if (response.status !== 200) {
    const body = await response.text().catch(() => '');
    const missing = /DEPLOYMENT_NOT_FOUND|deployment could not be found/i.test(body);
    return {
      ok: false,
      label,
      detail: missing
        ? `status ${response.status}, deployment Vercel tidak ada / sudah dihapus`
        : `status ${response.status}`,
    };
  }
  const html = await response.text().catch(() => '');
  if (!/<div[^>]+id="root"/i.test(html)) {
    return { ok: false, label, detail: 'halaman kosong, file index.html tidak benar' };
  }
  return { ok: true, label, detail: `${response.status} • ${ms} ms` };
}

/** Periksa file JS/CSS yang dirujuk index.html. 404 = build lama masih dipakai. */
async function checkAssets(websiteUrl) {
  const home = await fetchWithTimeout(`${websiteUrl}/`);
  if (!home.response || !home.response.ok) {
    return [{ ok: false, label: 'File website', detail: 'index.html tidak bisa dibaca' }];
  }
  const html = await home.response.text().catch(() => '');

  const assets = [
    ...Array.from(html.matchAll(/<script[^>]+src="([^"]+\.js)"/gi), (match) => match[1]),
    ...Array.from(html.matchAll(/<link[^>]+href="([^"]+\.css)"/gi), (match) => match[1]),
  ].filter((src) => src.startsWith('/'));

  if (!assets.length) {
    return [{ ok: false, label: 'File website', detail: 'index.html tidak merujuk file JS/CSS' }];
  }

  const results = [];
  for (const asset of assets.slice(0, 4)) {
    const { response, error } = await fetchWithTimeout(`${websiteUrl}${asset}`);
    const name = asset.split('/').pop() || asset;
    if (!response) {
      results.push({ ok: false, label: name, detail: error });
    } else if (!response.ok) {
      results.push({ ok: false, label: name, detail: `status ${response.status}, file hilang` });
    } else {
      const size = Number(response.headers.get('content-length') || 0);
      results.push({ ok: true, label: name, detail: size ? `${Math.round(size / 1024)} KB` : 'ada' });
    }
  }
  return results;
}

/** Periksa data tiap tabel; ini menangkap izin Supabase dan tabel kosong. */
async function checkData(store) {
  const results = [];
  for (const [kind, label] of WEB_CHECK_TABLES) {
    try {
      const items = await store.list(kind);
      results.push({
        ok: true,
        label: `Data ${label}`,
        detail: items.length ? `${items.length} baris` : '0 baris, masih kosong',
      });
    } catch (error) {
      results.push({ ok: false, label: `Data ${label}`, detail: error.message.slice(0, 160) });
    }
  }
  return results;
}

/** Laporan lengkap untuk admin. */
export async function buildWebsiteReport({ websiteUrl = '', store } = {}) {
  if (!websiteUrl) {
    return [
      'Cek web belum bisa jalan.',
      '',
      'Isi WEBSITE_URL di Railway, contoh:',
      'WEBSITE_URL=https://namasitus.vercel.app',
      'Lalu redeploy bot.',
    ].join('\n');
  }

  const pages = [];
  for (const path of WEB_CHECK_PAGES) pages.push(await checkPage(websiteUrl, path));

  const assets = await checkAssets(websiteUrl);
  const data = store ? await checkData(store) : [];
  const all = [...pages, ...assets, ...data];
  const failed = all.filter((item) => !item.ok);

  const line = (item) => `${item.ok ? 'OK' : 'GAGAL'} — ${item.label}: ${item.detail}`;
  const header = failed.length
    ? `${failed.length} masalah ditemukan di ${websiteUrl}`
    : `Semua normal di ${websiteUrl}`;

  const parts = [
    header,
    '',
    'Halaman:',
    ...pages.map(line),
    '',
    'File:',
    ...assets.map(line),
    '',
    'Data:',
    ...data.map(line),
  ];

  if (failed.length) {
    const tips = [];
    if (failed.some((item) => /deployment Vercel tidak ada/i.test(item.detail))) {
      tips.push('- Deployment hilang: buka Vercel, Redeploy commit terbaru, lalu Promote to Production.');
    }
    if (failed.some((item) => /file hilang|File website/i.test(item.detail))) {
      tips.push('- File hilang: Redeploy website di Vercel, lalu buka lagi.');
    }
    if (failed.some((item) => item.label.startsWith('Data'))) {
      tips.push('- Data gagal: periksa SUPABASE_URL, SUPABASE_SERVICE_KEY, dan schema.sql.');
    }
    if (failed.some((item) => /timeout|fetch|ENOTFOUND|tidak menjawab/i.test(item.detail))) {
      tips.push('- Website tidak menjawab: cek alamat WEBSITE_URL.');
    }
    if (failed.some((item) => /0 baris/.test(item.detail))) {
      tips.push('- Tabel kosong: pastikan bot memakai Supabase, bukan file JSON.');
    }
    if (tips.length) parts.push('', 'Saran:', ...tips);
  }

  if (store) parts.push('', `Penyimpanan bot: ${store.cloud ? 'Supabase' : 'file JSON'}`);
  return parts.join('\n');
}

export default buildWebsiteReport;
