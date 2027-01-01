# Panduan Deployment PRENOVIA di Homedroid (Android LAN & Produksi)

Panduan ini disusun untuk menjalankan website resmi **PRENOVIA** pada perangkat Android terpisah menggunakan **Homedroid** tanpa Docker.

## 1. Arsitektur Layanan Terpisah

1. **Frontend Static (`dist/`)**: Dibangun dengan `npm ci && npm run build`. Dapat disajikan langsung sebagai static website atau oleh server Node.js ringan.
2. **Backend API (`/api/v1/*`)**: Dijalankan sebagai proses Node.js (`tsx server.ts` atau service backend PRENOVIA di port `8080`) pada jaringan LAN Wi-Fi dengan penyimpanan persisten.

> **Catatan Akses Publik:** Pada mode awal LAN Wi-Fi (`http://SERVER_LAN_IP:...`), website **hanya dapat diakses di jaringan lokal Wi-Fi yang sama** dan **belum siap untuk akses publik** sebelum Anda mengonfigurasi nama domain resmi, reverse proxy, serta sertifikat HTTPS (TLS).

---

## 2. Persiapan Environment Variables

Salin `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

### A. Konfigurasi Mode LAN Wi-Fi (Frontend + Backend Terpisah)

Pada build frontend:
```env
VITE_API_BASE_URL="http://192.168.1.50:8080/api/v1"
VITE_APK_DOWNLOAD_URL=""
```
*(Ganti `192.168.1.50` dengan IP LAN perangkat server backend Anda.)*

Pada server backend:
```env
PORT="8080"
HOST="0.0.0.0"
CLIENT_ORIGIN="http://192.168.1.50:3000"
DATA_DIR="/storage/emulated/0/prenovia-data"
SESSION_SECRET="ganti-dengan-string-acak-minimal-32-karakter"
COOKIE_SECURE="false"
ALLOW_DEMO_VERIFICATION="false"
```

> **Penting tentang Cookie di LAN HTTP:** Setel `COOKIE_SECURE="false"` selama pengujian murni di HTTP LAN Wi-Fi agar browser mau menyimpan cookie `HttpOnly`. Segera ubah ke `COOKIE_SECURE="true"` atau `"auto"` begitu HTTPS aktif.

---

## 3. Langkah Build & Menjalankan Frontend di Homedroid

### Opsi A: Static Website Hosting (Direkomendasikan bila didukung Homedroid)
```bash
npm ci
npm run build
```
Arahkan web root Homedroid ke direktori `dist/` dengan fallback SPA ke `dist/index.html`.

### Opsi B: Node.js Server Terpadu (Frontend + API dalam 1 Service)
```bash
npm ci
npm run build
NODE_ENV=production PORT=3000 HOST=0.0.0.0 npm start
```

---

## 4. Checklist Sebelum Rilis Publik (HTTPS + Domain)

1. Pasang reverse proxy (Nginx / Caddy / Cloudflare Tunnel) dengan sertifikat HTTPS valid.
2. Perbarui `APP_URL`, `CLIENT_ORIGIN`, dan `VITE_API_BASE_URL` ke URL HTTPS domain resmi.
3. Aktifkan `COOKIE_SECURE="auto"` dan `ALLOW_DEMO_VERIFICATION="false"` (sambungkan pengirim email verifikasi/reset kata sandi produksi).
4. Pastikan folder `DATA_DIR` berada di lokasi persisten yang rutin dicadangkan.

---

## 5. Catatan Build Homedroid (`bun install` / `npm ci`)

### Jika Homedroid menggunakan Bun (`bun install` / `EACCES`)
Repositori ini menyertakan `bunfig.toml` dengan konfigurasi `linker = "hoisted"`, `backend = "copyfile"`, dan `saveLockfile = false` untuk mencegah error `EACCES` akibat hardlink/symlink di `/srv/...`. Jika deploy sebelumnya terhenti setengah jalan, hapus sisa folder lama di server:

```bash
rm -rf /srv/prenovia/node_modules
bun install
bun run build
```

### Jika Homedroid menggunakan Node.js (`npm ci`)
Pastikan file `package-lock.json` ikut ter-commit dan ter-push ke GitHub bersama `package.json`, lalu isi kolom perintah di Homedroid **secara terpisah** (jangan gabungkan dengan `&&` atau argumen tambahan di perintah `npm ci`, karena npm 11 akan langsung menolak dengan pesan `Usage: npm ci`):
- **Install Command**: `npm ci`
- **Build Command**: `npm run build`
- **Start Command**: `npm start`


