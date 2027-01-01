# PRENOVIA — Your Journey to Motherhood

Website resmi **PRENOVIA**, platform kesehatan reproduksi, pemantauan kesuburan, program kehamilan, pemantauan kehamilan mingguan, edukasi maternal terkurasi, dan komunitas ibu.

## Teknologi Utama

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, React Router, React Hook Form, Zod, TanStack Query, Lucide Icons.
- **Backend Terintegrasi:** Express + Cookie-Parser dengan autentikasi cookie `HttpOnly`, proteksi CSRF, pembatasan laju (*rate limiting*), header keamanan (CSP, `X-Content-Type-Options`, `Referrer-Policy`, HSTS saat HTTPS), dan penyimpanan persisten JSON atomik.

## Struktur Direktori

- `src/api/` — HTTP client terpusat dengan interceptor, timeout, refresh sesi aman, dan retry terkontrol.
- `src/components/` — Komponen UI modular (`common/`, `interactive/`).
- `src/data/` — Konten artikel edukasi berreferensi medis (WHO, Kemenkes RI, POGI, IDAI, ACOG) dan FAQ.
- `src/hooks/` — `useAuth`, `useNetworkStatus`, `useDocumentMeta`.
- `src/layouts/` — `MainLayout` (Navbar, NetworkBanner, Footer).
- `src/pages/` — Seluruh halaman aplikasi (Beranda, Fitur, Program Hamil, Kehamilan, Edukasi, Detail Artikel, Komunitas, Tentang Kami, Kontak, Autentikasi, Legal).
- `src/server/` — API router `/api/v1/*`, keamanan sesi & header, dan persistent store.
- `src/services/` — Layer layanan API (`authService`, `communityService`, `contactService`).
- `src/utils/` — Kalkulator kesuburan & usia kehamilan/HPL beserta unit test (`node:test`).

## Menjalankan Secara Lokal

1. Instal dependensi:
   ```bash
   npm install
   ```
2. Salin konfigurasi lingkungan:
   ```bash
   cp .env.example .env
   ```
3. Jalankan server pengembangan (port 3000):
   ```bash
   npm run dev
   ```
4. Jalankan unit test logika inti & keamanan:
   ```bash
   npm test
   ```
5. Bangun untuk produksi:
   ```bash
   npm run build
   ```

## Panduan Deployment Homedroid

Lihat `DEPLOYMENT_HOMEDROID.md` untuk langkah build static `dist/`, pemisahan backend LAN Wi-Fi, penyimpanan persisten, dan persiapan domain HTTPS.
