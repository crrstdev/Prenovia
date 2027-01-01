import type { Locale } from '../i18n/locale';
import { FaqItem } from '../types/prenovia';

const FAQ_ID: FaqItem[] = [
  {
    id: 'faq-privacy',
    category: 'Privasi & Keamanan',
    question: 'Bagaimana PRENOVIA melindungi catatan siklus dan data kehamilan saya?',
    answer:
      'Catatan kesehatan yang disinkronkan dienkripsi pada sisi server dengan AES-256-GCM sebelum disimpan, akun dilindungi password hashing Argon2id serta verifikasi multi-faktor (TOTP), dan seluruh sesi login menggunakan cookie HttpOnly yang aman.',
  },
  {
    id: 'faq-medical-disclaimer',
    category: 'Edukasi & Medis',
    question: 'Apakah kalkulator masa subur dan artikel di PRENOVIA menggantikan konsultasi dokter?',
    answer:
      'Tidak. Seluruh kalkulator siklus, perkiraan HPL, serta artikel edukasi bersifat informatif dan edukatif berdasarkan literatur klinis. Keputusan medis dan pemeriksaan kehamilan tetap perlu dikonsultasikan langsung dengan dokter kandungan atau bidan.',
  },
  {
    id: 'faq-fertility-calculator',
    category: 'Program Hamil',
    question: 'Seberapa akurat perkiraan jendela subur bila siklus haid saya tidak selalu sama?',
    answer:
      'Perhitungan standar menggunakan rata-rata panjang siklus dan estimasi fase luteal sekitar 14 hari. Jika panjang siklus bervariasi lebih dari beberapa hari, catat pola secara rutin dan gunakan alat bantu tambahan seperti pengamatan lendir serviks atau berkonsultasi dengan dokter.',
  },
  {
    id: 'faq-bilingual',
    category: 'Layanan Website',
    question: 'Apakah PRENOVIA tersedia dalam bahasa Indonesia dan bahasa Inggris?',
    answer:
      'Ya. Anda dapat beralih kapan saja antara versi Bahasa Indonesia (/id) dan English (/en) melalui tombol bahasa di bilah navigasi tanpa kehilangan halaman yang sedang dibaca.',
  },
  {
    id: 'faq-account-security',
    category: 'Akun & Sesi',
    question: 'Bagaimana jika saya lupa kata sandi atau ingin melihat perangkat yang sedang login?',
    answer:
      'Gunakan menu Lupa Kata Sandi untuk meminta tautan reset aman yang berlaku terbatas. Setelah masuk, Anda dapat membuka halaman Akun untuk mengelola sesi aktif di tiap perangkat, mengaktifkan autentikasi dua faktor (TOTP), atau keluar dari semua sesi sekaligus.',
  },
  {
    id: 'faq-android-app',
    category: 'Aplikasi Android',
    question: 'Bagaimana cara mengakses aplikasi pendamping PRENOVIA di Android?',
    answer:
      'Aplikasi Android PRENOVIA dirancang dengan penyimpanan terenkripsi Android Keystore serta autentikasi biometrik untuk mencatat siklus dan perkembangan mingguan dengan nyaman. Anda dapat mengunduh paket aplikasi resmi melalui bagian showcase aplikasi di halaman Beranda.',
  },
];

const FAQ_EN: FaqItem[] = [
  {
    id: 'faq-privacy',
    category: 'Privacy & Security',
    question: 'How does PRENOVIA protect my cycle logs and pregnancy notes?',
    answer:
      'Synced health records are encrypted server-side with AES-256-GCM at rest, accounts are secured using Argon2id password hashing and optional TOTP multi-factor authentication, and browser sessions rely on secure HttpOnly cookies.',
  },
  {
    id: 'faq-medical-disclaimer',
    category: 'Medical Guidance',
    question: 'Do PRENOVIA calculators and articles replace visiting a doctor or midwife?',
    answer:
      'No. All cycle calculators, estimated due date tools, and educational guides are purely informational resources grounded in clinical literature. Personal care and clinical decisions should always be made with your OB/GYN or midwife.',
  },
  {
    id: 'faq-fertility-calculator',
    category: 'Fertility Planning',
    question: 'How accurate is the fertile window estimate if my cycle length varies?',
    answer:
      'Standard calendar calculations rely on average cycle length and an approximate 14-day luteal phase. If your cycle fluctuates noticeably, keeping a multi-month log and consulting a healthcare clinician gives the clearest personal guidance.',
  },
  {
    id: 'faq-bilingual',
    category: 'Website Experience',
    question: 'Can I read PRENOVIA in both Indonesian and English?',
    answer:
      'Yes. You can switch anytime between the Indonesian (/id) and English (/en) experiences using the language toggle in the header while keeping your current page context.',
  },
  {
    id: 'faq-account-security',
    category: 'Account & Sessions',
    question: 'What if I forget my password or want to inspect signed-in devices?',
    answer:
      'Use the Forgot Password flow to request a time-limited reset link. Once signed in, visit your Account settings to enable two-factor authentication (TOTP), inspect active device sessions, or sign out across all devices.',
  },
  {
    id: 'faq-android-app',
    category: 'Android App',
    question: 'How can I use the PRENOVIA Android companion app?',
    answer:
      'The PRENOVIA Android companion app pairs Android Keystore encryption and biometric lock with gentle daily cycle and pregnancy logging. You can explore previews and official download links directly from the Home app showcase section.',
  },
];

export function getFaqItems(locale: Locale): FaqItem[] {
  return locale === 'en' ? FAQ_EN : FAQ_ID;
}
