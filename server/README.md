# Telegram Notification Bot

Server kecil tanpa dependency untuk menerima perintah admin lewat **bot Telegram** dan menyajikan notifikasi serta berita ke website.

Alur:

```
Admin Telegram  →  Bot API (long polling)  →  server/index.mjs  →  server/data/notifications.json
                                                                        ↓
                                                        GET /api/notifications
                                                                        ↓
                                                       Frontend (VITE_NOTIFICATIONS_API)
```

Bot memakai **long polling**, jadi tidak perlu URL HTTPS publik atau tunnel hanya untuk menerima perintah.

## 1. Buat bot Telegram

1. Buka [@BotFather](https://t.me/BotFather) di Telegram, kirim `/newbot`.
2. Ikuti instruksinya, lalu simpan **token** bot.

## 2. Konfigurasi

```bash
cp server/env.example server/.env
# isi TELEGRAM_BOT_TOKEN di server/.env
```

Jalankan server:

```bash
npm run server
```

> `PORT` default-nya `8787`. Jangan memakai `5173`/`5174` karena port itu dipakai Vite.

Kirim `/id` ke bot Anda untuk mendapatkan **ID Telegram** (hanya untuk melihat ID). Masukkan ID itu ke `ADMIN_TELEGRAM_IDS` di `server/.env`, lalu jalankan ulang server:

```bash
npm run server
```

Beberapa admin bisa dipisahkan dengan koma:

```
ADMIN_TELEGRAM_IDS=123456789,987654321
```

## 3. Hubungkan frontend

Tambahkan ke `.env` root proyek, lalu build ulang:

```
VITE_NOTIFICATIONS_API=https://<domain-server-anda>
```

> Isi dengan URL **server bot**, bukan URL frontend Netlify. Untuk pengembangan lokal cukup `http://localhost:8787`; alamat `localhost` tidak bisa diakses pengunjung website yang sudah online.

Jika variabel ini kosong, website tetap memakai notifikasi lokal dan tombol **Kelola** di aplikasi tetap muncul. Jika diisi, daftar notifikasi diambil dari server dan pengelolaan dilakukan lewat bot Telegram.

Server yang sama juga menyajikan `GET /api/news`, `GET /api/portfolio`, `GET /api/products`, `GET /api/music`, dan file media di `GET /media/<nama-file>`. Aplikasi Berita, Portfolio, Shop, dan Music mengambil data ini otomatis (refresh 30 detik + saat tab kembali aktif).

Server tetap perlu bisa diakses browser (untuk endpoint `GET` di atas), tetapi bot sendiri tidak membutuhkan webhook publik.

## 4. Deploy server bot (Jalur A)

Website tetap di Netlify/Vercel, sedangkan `server/index.mjs` dijalankan di host yang mendukung **proses Node terus-menerus + disk persisten**. Repo ini sudah menyertakan `Dockerfile` untuk itu.

Host yang cocok: **Railway**, **Render**, **Fly.io**, atau VPS sendiri. Netlify/Vercel **tidak** cocok untuk server ini karena serverless (tidak ada proses long polling dan filesystem tidak persisten).

### Railway (paling cepat, bisa gratis)

Railway punya dua jalur: **Trial** 30 hari dan **Free plan**. Free plan berbayar $0 tanpa kartu kredit: kredit $5 per bulan, 1 volume 0.5 GB, domain `*.up.railway.app`.

Billing-nya per menit sesuai pemakaian, dan bot ini sangat ringan (proses Node ±50 MB, volume 0.5 GB, egress polling kecil) — totalnya jauh di bawah $5/bulan, jadi praktis gratis.

Dua hal yang membuat Free plan cocok untuk bot ini:

- **Bot tidak ikut tidur.** Service Free plan tidur setelah 5–10 menit *tanpa trafik keluar* (outbound). Long polling `getUpdates` terus-menerus mengirim trafik keluar, jadi service tetap bangun — ini memang kasus yang disebut dokumentasi Railway sebagai pengecualian.
- **Volume tetap tersedia** meski service tidur, dan tidak dihapus saat kredit habis.

1. [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo** → pilih repo ini.
2. Railway mendeteksi `Dockerfile` di root otomatis. Jika tidak, set **Builder: Dockerfile**.
3. Tab **Variables**, tambahkan:

   ```
   TELEGRAM_BOT_TOKEN=123456789:token-dari-BotFather
   ADMIN_TELEGRAM_IDS=123456789
   ```

   Jangan set `PORT` — Railway mengisinya sendiri dan server sudah membacanya.

4. Tab **Volumes** → **Add Volume** → mount path **`/data`**. Ini wajib: tanpa volume, notifikasi dan berita hilang setiap redeploy.

   > Kalau akun masih di **Trial**, volume Trial **dihapus 30 hari setelah kredit trial habis**. Pindahkan akun ke **Free plan** (Workspace → Plans, bukan Hobby) sebelum trial berakhir, lalu buat volume di sana.

   > Akun Trial yang belum diverifikasi GitHub punya **outbound network terbatas**, sehingga bot bisa gagal menghubungi `api.telegram.org`. Verifikasi akun GitHub saat mendaftar untuk mendapat Trial penuh.
5. **Settings → Networking → Generate Domain**, salin URL-nya (mis. `https://bot-anda.up.railway.app`).
6. Buka `https://bot-anda.up.railway.app/health` → harus muncul `{"ok":true,"telegram":true}`.

### Render / Fly.io / VPS

- **Render**: New → Web Service → Docker. Catatan: disk persisten hanya tersedia di paket berbayar; di free tier data hilang saat restart.
- **Fly.io**: `fly launch --dockerfile Dockerfile`, lalu `fly volumes create botdata --size 1` dan mount ke `/data` di `fly.toml`.
- **VPS**: `docker build -t rasfalz-bot . && docker run -d --restart unless-stopped -p 8787:8787 -v botdata:/data --env-file server/.env rasfalz-bot`, lalu pasang reverse proxy HTTPS (Caddy/Nginx).

### Kalau kredit $5 habis

Service berhenti sampai siklus berikutnya (**volume dan datanya tetap aman**), lalu hidup lagi di bulan baru. Pantau **Usage** di dashboard; kalau terus mendekati batas, opsi gratis lain:

- **Fly.io** — kredit $5/bulan (kartu kredit wajib), machine kecil + volume 1 GB masih masuk kredit.
- **Oracle Cloud Always Free** — VM ARM gratis permanen (kartu wajib untuk verifikasi), bisa menjalankan container yang sama.
- **Render Free** — gratis, tetapi service tidur setelah 15 menit tanpa trafik **masuk** dan tanpa disk persisten, jadi butuh database eksternal + pinger. Kurang cocok untuk setup ini.

### Hal yang sering bikin gagal

- **Hanya boleh satu instance bot berjalan.** Dua proses polling memicu `Conflict: terminated by other getUpdates request`. Matikan server lokal (`npm run server`) setelah versi online hidup.
- **Volume harus di-mount ke `/data`.** Image sudah mengarahkan `NOTIFICATIONS_FILE`, `NEWS_FILE`, `PORTFOLIO_FILE`, `PRODUCTS_FILE`, `MUSIC_FILE`, dan `MEDIA_DIR` ke `/data`.
- **Volume baru mulai kosong.** Notifikasi/berita/portofolio/produk/musik yang dulu dibuat di lokal tidak ikut pindah; kirim ulang lewat bot.
- **Perhatikan ukuran volume.** Free plan Railway hanya 0.5 GB, dan foto/video hasil upload bot ikut tersimpan di `/data/media`. Video besar cepat menghabiskan kuota; kompres dulu atau pakai URL media publik.
- **HTTPS wajib.** Browser memblokir `http://` dari situs `https://`. Semua host di atas memberi HTTPS otomatis.

## 5. Deploy website

Di Netlify/Vercel, set environment variable berikut ke URL server bot, lalu **redeploy** (variabel `VITE_*` ditanam saat build, jadi restart saja tidak cukup):

```
VITE_NOTIFICATIONS_API=https://bot-anda.up.railway.app
VITE_CONTENT_API=https://bot-anda.up.railway.app
```

`VITE_CONTENT_API` opsional — jika kosong, semua aplikasi memakai `VITE_NOTIFICATIONS_API`. Keduanya dipakai oleh Berita, Portfolio, Shop, dan Music.

## Supabase sebagai database

Supabase dipakai sebagai database utama. Alurnya:

```
Admin Telegram → bot Railway → Supabase (service key)
                                    ↓
                     Website Vercel (anon key, baca publik)
```

1. Jalankan `supabase/schema.sql` di **Supabase → SQL Editor**. File ini membuat tabel `articles`, `products`, `projects`, `music`, `notifications` dan policy baca publik. Aman dijalankan ulang.
2. Di Railway, tambah variabel `SUPABASE_URL` dan `SUPABASE_SERVICE_KEY` (service role key), lalu redeploy. Cek `https://<domain>/health` → `"storage":"supabase"`.
3. Di Vercel, `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` harus ada saat build. Keduanya ditanam saat build, jadi lakukan redeploy setelah diubah.

Kalau `SUPABASE_URL`/`SUPABASE_SERVICE_KEY` kosong, bot kembali menulis ke file JSON. Endpoint `GET /api/news`, `/api/portfolio`, `/api/products`, `/api/music`, `/api/notifications` tetap tersedia dan membaca sumber yang sama.

Jangan jalankan bot lokal saat bot Railway hidup: dua proses polling memicu `Conflict: terminated by other getUpdates request`.

## Perintah Telegram

Kirim dari akun yang terdaftar di `ADMIN_TELEGRAM_IDS`.

### Notifikasi

```
pengumuman: Judul | Pesan
promo: Judul | Pesan
```

Tujuan aplikasi opsional (id aplikasi, mis. `shop`, `portfolio`, `news`):

```
promo: Diskon 20% | Aset terbatas | shop
```

### Berita aplikasi Berita

```
berita: Judul Berita | Deskripsi | Kategori
ubah berita: ID | Judul Berita | Deskripsi | Kategori
daftar berita
hapus berita <id>
```

Kategori yang didukung: `PENGUMUMAN`, `DESIGN`, `PROMOSI`, `STUDIO`, `SYSTEM`, `AUDIO`. Nama Indonesia juga diterima (`pengumuman`, `desain`, `promosi`, `sistem`).

Contoh:

```
berita: Rilis Sistem V2.0 | Antarmuka baru resmi tersedia. | Studio
ubah berita: news-abc123 | Rilis Sistem V2.1 | Perbaikan performa. | Design
```

Berita yang ditambahkan lewat bot disimpan di `server/data/news.json` dan disajikan lewat `GET /api/news`. Aplikasi Berita mengambil data ini otomatis.

**Gambar cover:** lampirkan foto pada pesan yang sama dengan perintah. Saat mengubah berita, cover lama tetap dipakai jika tidak ada foto baru.

### Portofolio aplikasi Portfolio

```
portfolio: Judul | Deskripsi | Kategori | Link Akses | Tahun
ubah portfolio: ID | Judul | Deskripsi | Kategori | Link Akses | Tahun
daftar portfolio
hapus portfolio <id>
```

Foto **atau video** wajib dilampirkan pada pesan yang sama, dan link akses wajib diisi. Tahun opsional (default tahun berjalan).

Contoh:

```
portfolio: Aura OS | Rebranding studio | Web | https://aura.studio | 2026
```

### Musik aplikasi Music

```
musik: Judul Musik | Artis | Album | Link/ID YouTube Music
ubah musik: ID | Judul | Artis | Album | Link/ID YouTube
daftar musik
hapus musik <id>
```

Link YouTube (biasa, `youtu.be`, atau YouTube Music) otomatis diubah menjadi **video ID** untuk pemutar musik.

Gambar album/lagu punya dua cara:

1. Lampirkan gambar pada pesan yang sama dengan perintah. Ini cara yang disarankan.
2. Taruh URL gambar di kolom ke-5.

Kalau tidak ada gambar, cover memakai thumbnail YouTube. Video yang dilampirkan diabaikan (hanya gambar yang dipakai). Saat `ubah musik`, kirim gambar baru untuk mengganti cover; tanpa gambar, cover lama tetap dipakai.

Contoh:

```
musik: Resonance | HOME | Odyssey | https://music.youtube.com/watch?v=8GW6sLrK40k
musik: Resonance | HOME | Odyssey | 8GW6sLrK40k | https://contoh.com/album.jpg
```

### Produk & paket aplikasi Shop

```
produk: Nama Produk | Kategori | Harga | Deskripsi
ubah produk: ID | Nama | Kategori | Harga | Deskripsi
daftar produk
hapus produk <id>
```

Foto **atau video** produk wajib dilampirkan pada pesan yang sama.

Contoh:

```
produk: Aura UI Kit | UI Kits | Rp 450.000 | Komponen React siap pakai.
```

### Media (foto/video)

Media yang dilampirkan bot diunggah ke **Supabase Storage**, bucket publik `media` (bisa diganti lewat `SUPABASE_MEDIA_BUCKET`). Bucket dibuat otomatis saat upload pertama. Hasilnya berupa URL penuh, mis. `https://<proyek>.supabase.co/storage/v1/object/public/media/media-xxx.jpg`, jadi gambar langsung tampil di website tanpa env tambahan.

Kalau `SUPABASE_URL` kosong (mode file JSON), media disimpan ke `MEDIA_DIR` (default `server/data/media`, di Docker `/data/media`) dan disajikan di `GET /media/<nama-file>`. Mode ini butuh `VITE_CONTENT_API` di website, dan file bisa hilang saat Railway redeploy bila volume belum dipasang.

Batas unduhan bot Telegram adalah **20 MB** per file; jika lebih, kompres dulu atau gunakan URL media publik di kolom media.

### Lainnya

```
daftar        # 5 notifikasi terakhir
hapus <id>    # hapus notifikasi
id            # lihat ID Telegram Anda
bantuan       # panduan format
cek web       # periksa website dan data, cari error
```

### Cek website (`cek web`)

Isi dulu `WEBSITE_URL` di Railway, contoh `WEBSITE_URL=https://namasitus.vercel.app`, lalu redeploy bot. Tanpa variabel ini bot hanya membalas cara mengisinya.

Bot memeriksa hal berikut, lalu mengirim laporan `OK` / `GAGAL` per item:

- Halaman `/`, `/news`, `/portfolio`, `/shop`, `/music` — status 200 dan wadah aplikasi ada.
- File JS dan CSS yang dirujuk `index.html` — status 200, bukan 404. Ini menangkap kasus Vercel masih memakai build lama.
- Isi tabel `articles`, `projects`, `products`, `music`, `notifications` — jumlah baris, atau pesan error izin Supabase.
- Mode penyimpanan bot: Supabase atau file JSON.

Bila ada yang gagal, bot menambahkan saran perbaikan di bawah laporan. Contoh hasil saat deployment Vercel sudah dihapus:

```
GAGAL — Beranda: status 404, deployment Vercel tidak ada / sudah dihapus
Saran:
- Deployment hilang: buka Vercel, Redeploy commit terbaru, lalu Promote to Production.
```

Perintah dengan garis miring juga didukung, mis. `/daftar` dan `/hapus <id>`.

### Menu tombol

Kirim `bantuan` atau `/start` untuk membuka menu. Menu memakai tombol, jadi tidak perlu mengetik perintah:

```
📰 Berita   | 🎨 Portfolio
🛍 Produk   | 🎵 Musik
🔔 Notifikasi | 🧪 Cek Web
💡 Panduan singkat
```

Tiap tombol mengganti isi pesan menu dengan panduan bagian itu. Tombol `« Menu utama` kembali ke menu awal. Tombol `🧪 Cek Web` langsung menjalankan pemeriksaan website.

Bot juga mengisi daftar perintah di tombol `/` Telegram: `/bantuan`, `/daftar`, `/cekweb`, `/id`.

### Salin data lama ke Supabase

Data berita, produk, portofolio, dan musik yang dulu ditulis ke file JSON tidak otomatis pindah ke Supabase. Bot menyalinnya dengan cara ini:

- Otomatis sekali setiap bot mulai, bila `SUPABASE_URL` dan `SUPABASE_SERVICE_KEY` terisi.
- Manual lewat menu: tombol `🔄 Sinkron data lama`, atau perintah `sinkron`.

Aturan salin:

- Hanya data yang ID-nya belum ada di Supabase yang dimasukkan. Data yang sudah ada tidak diubah dan tidak digandakan.
- ID lama dipakai ulang, jadi tautan ke data itu tetap sama.
- Gambar lama berawalan `/media/...` diunggah ke Supabase Storage. Kolom gambarnya diganti URL penuh, jadi gambar tampil di website.
- Data JSON tetap ada. Tidak ada yang dihapus.
- Laporan perintah `sinkron` menampilkan jumlah masuk, jumlah yang dilewati, dan jumlah gagal.

Bila laporan menulis `gagal`, periksa `schema.sql` sudah dijalankan dan `SUPABASE_SERVICE_KEY` memakai kunci `service_role`.

Jika bot dipakai di grup, matikan **Group Privacy** lewat BotFather agar bot dapat membaca perintah, atau kirim perintah lewat chat pribadi dengan bot.

## Keamanan

- Hanya user ID di `ADMIN_TELEGRAM_IDS` yang dapat menambah atau menghapus notifikasi.
- Pengguna lain yang mengirim pesan pribadi hanya menerima ID Telegram-nya sendiri.
- Endpoint publik hanya menyediakan **GET**; tidak ada penulisan tanpa autentikasi.
- Jangan commit `server/.env` maupun `server/data/notifications.json`.
