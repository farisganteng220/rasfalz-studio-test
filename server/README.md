# WhatsApp Notification Bot

Server kecil tanpa dependency untuk menerima perintah admin lewat **WhatsApp Cloud API (Meta)** dan menyajikan notifikasi ke website.

Alur:

```
Admin WhatsApp  →  Meta webhook  →  server/index.mjs  →  server/data/notifications.json
                                                              ↓
                                              GET /api/notifications
                                                              ↓
                                             Frontend (VITE_NOTIFICATIONS_API)
```

## 1. Siapkan WhatsApp Cloud API

1. Buat aplikasi di [Meta for Developers](https://developers.facebook.com/), tambahkan produk **WhatsApp**.
2. Catat **Phone Number ID**, buat **Permanent Access Token**, dan catat **App Secret**.
3. Tentukan **Verify Token** sendiri (string acak panjang).

## 2. Konfigurasi

```bash
cp server/env.example server/.env
# lalu isi semua nilai di server/.env
```

Jalankan server:

```bash
npm run server
```

Webhook Meta membutuhkan URL **HTTPS publik**. Untuk pengembangan lokal gunakan tunnel, misalnya:

```bash
ngrok http 8787
```

Lalu di App Dashboard Meta → WhatsApp → Configuration:

- Callback URL: `https://<domain-anda>/webhooks/whatsapp`
- Verify token: sama dengan `WHATSAPP_VERIFY_TOKEN`
- Subscribe ke field **messages**

## 3. Hubungkan frontend

Tambahkan ke `.env` root proyek, lalu build ulang:

```
VITE_NOTIFICATIONS_API=https://<domain-anda>
```

Jika variabel ini kosong, website tetap memakai notifikasi lokal dan tombol **Kelola** di aplikasi tetap muncul. Jika diisi, daftar notifikasi diambil dari server dan pengelolaan dilakukan lewat WhatsApp.

## Perintah WhatsApp

Kirim dari nomor yang terdaftar di `ADMIN_WHATSAPP_NUMBERS`:

```
pengumuman: Judul | Pesan
promo: Judul | Pesan
berita: Judul | Pesan
```

Tujuan aplikasi opsional (id aplikasi, mis. `shop`, `portfolio`, `news`):

```
promo: Diskon 20% | Aset terbatas | shop
```

Perintah lain:

```
daftar        # 5 notifikasi terakhir
hapus <id>    # hapus notifikasi
bantuan       # panduan format
```

## Keamanan

- Hanya nomor di `ADMIN_WHATSAPP_NUMBERS` yang diproses.
- Jika `META_APP_SECRET` diisi, signature `X-Hub-Signature-256` diverifikasi.
- Endpoint publik hanya menyediakan **GET**; tidak ada penulisan tanpa autentikasi.
- Jangan commit `server/.env` maupun `server/data/notifications.json`.
