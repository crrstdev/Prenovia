import type { Locale } from './locale';

export const UI_COPY: Record<
  Locale,
  {
    skipToContent: string;
    nav: {
      home: string;
      features: string;
      fertility: string;
      pregnancy: string;
      education: string;
      community: string;
      about: string;
      contact: string;
      login: string;
      account: string;
      getStarted: string;
      openMenu: string;
      closeMenu: string;
    };
    network: {
      offline: string;
      serverDown: string;
      retry: string;
      checking: string;
    };
    hero: {
      eyebrow: string;
      headline: string;
      description: string;
      primaryCta: string;
      secondaryCta: string;
      caption: string;
      pillars: { label: string; note: string }[];
    };
    manifesto: {
      eyebrow: string;
      title: string;
      body: string;
      linkLabel: string;
      pillars: { title: string; desc: string }[];
    };
    editorialSections: {
      fertility: {
        eyebrow: string;
        title: string;
        body: string;
        highlights: string[];
        cta: string;
        imageAlt: string;
      };
      planner: {
        eyebrow: string;
        title: string;
        body: string;
        highlights: string[];
        cta: string;
        mainAlt: string;
        insetAlt: string;
      };
      tracker: {
        eyebrow: string;
        title: string;
        body: string;
        highlights: string[];
        cta: string;
        imageAlt: string;
      };
      birthPrep: {
        eyebrow: string;
        title: string;
        body: string;
        highlights: string[];
        cta: string;
        imageAlt: string;
      };
    };
    phoneShowcase: {
      eyebrow: string;
      title: string;
      body: string;
      imageAlt: string;
      tabListLabel: string;
      downloadBtn: string;
      releaseAvailable: string;
      releaseSoon: string;
      apkNotice: string;
      greeting: string;
      pregnancyWeek: string;
      trimesterLabel: string;
      dueDateSample: string;
      todayNotes: string;
      folicItem: string;
      ultrasoundItem: string;
      inDays: string;
      cycleTitle: string;
      cycleNote: string;
      plannerTitle: string;
      plannerSub: string;
      plannerCard1Title: string;
      plannerCard1Body: string;
      plannerCard2Title: string;
      plannerCard2Body: string;
      trackerTitle: string;
      trackerSub: string;
      trackerCard1Title: string;
      trackerCard1Body: string;
      trackerCard2Title: string;
      trackerCard2Body: string;
      eduTitle: string;
      eduSub: string;
      profileTitle: string;
      profilePrivacy: string;
      reminderLabel: string;
      activeLabel: string;
      modeLabel: string;
      modeValue: string;
      screens: {
        dashboard: { label: string; short: string; summary: string };
        kalender: { label: string; short: string; summary: string };
        promil: { label: string; short: string; summary: string };
        tracker: { label: string; short: string; summary: string };
        edukasi: { label: string; short: string; summary: string };
        profil: { label: string; short: string; summary: string };
      };
    };
    homeEducation: {
      eyebrow: string;
      title: string;
      viewAll: string;
      readMore: string;
      reviewedBy: string;
      minutesRead: string;
    };
    homeCommunity: {
      eyebrow: string;
      title: string;
      body: string;
      cta: string;
      faqEyebrow: string;
      faqTitle: string;
      contactCtaTitle: string;
      contactCtaBody: string;
      contactCtaBtn: string;
      imageAlt: string;
    };
    footer: {
      tagline: string;
      description: string;
      navHeading: string;
      supportHeading: string;
      legalHeading: string;
      communityLink: string;
      aboutLink: string;
      faqContactLink: string;
      loginLink: string;
      registerLink: string;
      privacyLink: string;
      termsLink: string;
      medicalLink: string;
      disclaimerTitle: string;
      disclaimerBody: string;
      copyright: string;
      craftNote: string;
    };
  }
> = {
  id: {
    skipToContent: 'Langsung ke konten utama',
    nav: {
      home: 'Beranda',
      features: 'Fitur',
      fertility: 'Kesuburan',
      pregnancy: 'Kehamilan',
      education: 'Edukasi',
      community: 'Komunitas',
      about: 'Tentang Kami',
      contact: 'Kontak & FAQ',
      login: 'Masuk',
      account: 'Akun',
      getStarted: 'Mulai',
      openMenu: 'Buka menu navigasi',
      closeMenu: 'Tutup menu navigasi',
    },
    network: {
      offline:
        'Perangkat Anda sedang tidak terhubung ke jaringan. Halaman informasi tetap dapat dibaca.',
      serverDown:
        'Server akun PRENOVIA sedang tidak dapat dijangkau. Halaman informasi dan kalkulator tetap berfungsi normal.',
      retry: 'Coba Hubungkan Ulang',
      checking: 'Memeriksa...',
    },
    hero: {
      eyebrow: 'PRENOVIA · Your Journey to Motherhood',
      headline:
        'Setiap Perjalanan Menuju Keibuan, Layak Ditemani dengan Penuh Perhatian.',
      description:
        'Kenali tubuh, pahami masa subur, dan ikuti perjalanan kehamilan dengan pendamping digital yang dirancang untuk menemani setiap tahap perjalanan Anda.',
      primaryCta: 'Jelajahi PRENOVIA',
      secondaryCta: 'Kenali Fitur',
      caption: 'Pendampingan hangat, tenang, dan berbasis literatur medis terpercaya.',
      pillars: [
        { label: 'Kesuburan', note: 'Kalender siklus & ovulasi' },
        { label: 'Promil', note: 'Agenda berdua & nutrisi' },
        { label: 'Kehamilan', note: 'Usia gestasi & HPL' },
        { label: 'Persalinan', note: 'Tas bersalin & perawatan bayi' },
      ],
    },
    manifesto: {
      eyebrow: 'Filosofi Perawatan',
      title: 'Lebih Dari Sekadar Angka Kalender — Ruang Tenang untuk Memahami Tubuh Anda.',
      body: 'PRENOVIA dirancang tanpa tampilan klinis yang dingin. Kami memadukan pencatatan siklus yang jujur, rujukan medis yang mudah dipahami, serta privasi penuh agar calon ibu dan pasangan merasa lebih siap di setiap langkah.',
      linkLabel: 'Tentang visi, misi & privasi kami',
      pillars: [
        {
          title: 'Hangat & Manusiawi',
          desc: 'Ritme konten yang lembut untuk menemani pagi hari tanpa memicu kecemasan.',
        },
        {
          title: 'Rujukan Ilmiah Jelas',
          desc: 'Merujuk pedoman Kemenkes RI, WHO, POGI, IDAI, dan ACOG tanpa klaim diagnosis.',
        },
        {
          title: 'Privasi Terlindungi',
          desc: 'Data pribadi terenkripsi terpisah dari ruang diskusi komunitas publik.',
        },
      ],
    },
    editorialSections: {
      fertility: {
        eyebrow: '01 · Fertility Tracker',
        title: 'Mengenali Ritme Tubuh Tanpa Menebak-nebak.',
        body: 'Catat hari pertama haid, panjang siklus, serta perubahan fisik ringan dari bulan ke bulan. PRENOVIA membantu memetakan jendela subur dan perkiraan ovulasi sehingga Anda memiliki catatan rapi untuk didiskusikan bersama dokter.',
        highlights: [
          'Kalender menstruasi interaktif & fleksibel',
          'Estimasi jendela masa subur & ovulasi',
          'Catatan gejala harian yang tenang & pribadi',
        ],
        cta: 'Hitung masa subur Anda',
        imageAlt: 'Buku catatan kesuburan, linen krem, bunga mawar lembut, dan teh herbal pagi hari',
      },
      planner: {
        eyebrow: '02 · Pregnancy Planner',
        title: 'Langkah Prakonsepsi yang Dijalani Bersama Pasangan.',
        body: 'Perencanaan kehamilan adalah perjalanan berdua. Susun pengingat asam folat, agenda skrining prakonsepsi, serta pahami faktor gaya hidup dari sudut pandang medis yang menenangkan.',
        highlights: [
          'Checklist persiapan program hamil bersama pasangan',
          'Panduan nutrisi asam folat & zat besi prakonsepsi',
          'Artikel kesuburan yang telah ditinjau dokter spesialis',
        ],
        cta: 'Buka panduan program hamil',
        mainAlt: 'Pasangan muda Indonesia berbincang tenang merencanakan keluarga di ruang tamu hangat',
        insetAlt: 'Diskusi medis prakonsepsi hangat bersama dokter kandungan',
      },
      tracker: {
        eyebrow: '03 · Pregnancy Tracker',
        title: 'Menyaksikan Tumbuh Kembang Janin Minggu demi Minggu.',
        body: 'Dari pemeriksaan USG pertama hingga gerakan janin perdana, ikuti estimasi usia kehamilan, Hari Perkiraan Lahir (HPL), serta ringkasan penting tiap trimester dalam bahasa yang jernih.',
        highlights: [
          'Perhitungan usia gestasi & progres 40 minggu',
          'Estimasi Hari Perkiraan Lahir (HPL) standar kebidanan',
          'Fokus pemeriksaan antenatal Trimester 1, 2, dan 3',
        ],
        cta: 'Pantau usia kehamilan & HPL',
        imageAlt: 'Ibu hamil memegang rajutan mungil berwarna rose lembut di ruang hangat',
      },
      birthPrep: {
        eyebrow: '04 · Birth Preparation & Newborn Care',
        title: 'Menyambut Hari Pertama Bersama Buah Hati dengan Lebih Siap.',
        body: 'Persiapan persalinan tidak perlu terasa terburu-buru. Lengkapi tas bersalin sejak minggu ke-34, kenali tanda awal persalinan sejati, serta pelajari prinsip tidur aman dan perawatan tali pusat bayi baru lahir.',
        highlights: [
          'Daftar tas bersalin & dokumen rumah sakit terstruktur',
          'Panduan membedakan Braxton Hicks & kontraksi sejati',
          'Edukasi perawatan bayi minggu pertama merujuk IDAI & AAP',
        ],
        cta: 'Lengkapi persiapan persalinan',
        imageAlt: 'Ibu menggendong bayi baru lahir penuh kasih di dekat jendela berbalut linen hangat',
      },
    },
    phoneShowcase: {
      eyebrow: 'Ekosistem Mobile PRENOVIA',
      title: 'Pendamping Harian dalam Genggaman Anda.',
      body: 'Jelajahi tampilan aplikasi mobile PRENOVIA — mulai dari Beranda, Kalender Masa Subur, Pemantauan Kehamilan Mingguan, Edukasi Terkurasi, hingga Profil Pengguna dalam satu ekosistem yang terintegrasi.',
      imageAlt:
        'Tampilan lengkap aplikasi PRENOVIA menampilkan layar Beranda, Kalender, Kehamilan, Edukasi, dan Profil Pengguna',
      tabListLabel: 'Preview layar aplikasi Android PRENOVIA',
      downloadBtn: 'Download Aplikasi PRENOVIA',
      releaseAvailable: 'Tersedia untuk Android (.apk)',
      releaseSoon: 'Status Rilis: Segera Hadir',
      apkNotice:
        'Paket instalasi Android PRENOVIA berstatus Segera Hadir. Kami tidak menyediakan tautan unduhan tidak resmi demi keamanan perangkat Anda. Sementara ini, gunakan kalkulator dan edukasi langsung melalui situs ini.',
      greeting: 'Selamat pagi, Nadia',
      pregnancyWeek: 'Minggu Kehamilan 20',
      trimesterLabel: 'Trimester 2',
      dueDateSample: 'Estimasi HPL: 8 Oktober 2026',
      todayNotes: 'Catatan Hari Ini',
      folicItem: 'Asam Folat & Zat Besi',
      ultrasoundItem: 'Kontrol USG Rutin',
      inDays: '3 hari lagi',
      cycleTitle: 'Siklus 28 Hari',
      cycleNote: 'Perkiraan ovulasi jatuh pada hari ke-14. Gunakan sebagai referensi diskusi medis.',
      plannerTitle: 'Agenda Bersama Pasangan',
      plannerSub: 'Program Hamil',
      plannerCard1Title: 'Fase Persiapan Siklus',
      plannerCard1Body: 'Target tidur 7.5 jam, hidrasi cukup, dan suplemen folat harian.',
      plannerCard2Title: 'Catatan Konsultasi',
      plannerCard2Body: 'Pemeriksaan prakonsepsi & skrining hemoglobin selesai dicatat.',
      trackerTitle: 'Minggu 24 · Perkembangan Janin',
      trackerSub: 'Pregnancy Tracker',
      trackerCard1Title: 'Perkembangan Minggu Ini',
      trackerCard1Body: 'Pendengaran janin semakin peka dan pola tidur-bangun mulai terbentuk.',
      trackerCard2Title: 'Riwayat Pemeriksaan',
      trackerCard2Body: 'Tekanan darah 110/70 mmHg · Skrining gula terjadwal.',
      eduTitle: 'Bacaan Pilihan Hari Ini',
      eduSub: 'Edukasi Terkurasi',
      profileTitle: 'Nadia Kusuma',
      profilePrivacy:
        'Data siklus dan catatan pribadi disimpan terenkripsi dan tidak dibagikan ke komunitas publik.',
      reminderLabel: 'Pengingat Kontrol',
      activeLabel: 'Aktif',
      modeLabel: 'Mode Tahapan',
      modeValue: 'Kehamilan',
      screens: {
        dashboard: {
          label: 'Dashboard',
          short: 'Beranda',
          summary: 'Ringkasan harian fase siklus atau minggu kehamilan serta pengingat kontrol.',
        },
        kalender: {
          label: 'Kalender Menstruasi',
          short: 'Siklus',
          summary: 'Pencatatan hari haid, gejala fisik ringan, dan estimasi masa subur.',
        },
        promil: {
          label: 'Program Hamil',
          short: 'Promil',
          summary: 'Agenda pasangan, asupan asam folat harian, dan catatan prakonsepsi.',
        },
        tracker: {
          label: 'Pregnancy Tracker',
          short: 'Janin',
          summary: 'Usia gestasi mingguan, estimasi HPL, serta riwayat pemeriksaan antenatal.',
        },
        edukasi: {
          label: 'Edukasi',
          short: 'Edukasi',
          summary: 'Artikel berbasis literatur medis yang dikurasi sesuai tahap perjalanan Anda.',
        },
        profil: {
          label: 'Profil Pengguna',
          short: 'Profil',
          summary: 'Pengaturan akun terenkripsi, preferensi pengingat, dan kontrol privasi.',
        },
      },
    },
    homeEducation: {
      eyebrow: 'Jurnal Edukasi',
      title: 'Bacaan Mendalam dengan Rujukan Medis yang Jernih.',
      viewAll: 'Buka semua artikel edukasi',
      readMore: 'Baca artikel',
      reviewedBy: 'Ditinjau:',
      minutesRead: 'mnt baca',
    },
    homeCommunity: {
      eyebrow: 'Komunitas Ibu & Calon Ibu',
      title: 'Ruang Berbagi Cerita yang Hangat dan Bermoderasi.',
      body: 'Temukan cerita perjalanan kehamilan, diskusi persiapan persalinan, dan dukungan emosional dari sesama calon ibu dengan perlindungan privasi medis.',
      cta: 'Kunjungi Komunitas',
      faqEyebrow: 'Pertanyaan Umum',
      faqTitle: 'Hal yang Sering Ditanyakan Mengenai PRENOVIA.',
      contactCtaTitle: 'Masih memiliki pertanyaan atau masukan?',
      contactCtaBody: 'Tim dukungan PRENOVIA siap membantu pertanyaan seputar akun, edukasi, maupun kerja sama.',
      contactCtaBtn: 'Hubungi Kami',
      imageAlt: 'Tiga ibu Indonesia berbincang hangat dan saling mendukung di ruang keluarga',
    },
    footer: {
      tagline: 'Your Journey to Motherhood',
      description:
        'Platform digital pendamping kesehatan reproduksi, kesuburan, perencanaan kehamilan, pemantauan janin, serta persiapan persalinan berbasis sumber medis terpercaya.',
      navHeading: 'Navigasi',
      supportHeading: 'Platform & Bantuan',
      legalHeading: 'Legal & Sosial',
      communityLink: 'Komunitas Ibu',
      aboutLink: 'Tentang PRENOVIA',
      faqContactLink: 'FAQ & Hubungi Kami',
      loginLink: 'Masuk ke Akun',
      registerLink: 'Daftar Akun Baru',
      privacyLink: 'Kebijakan Privasi',
      termsLink: 'Syarat & Ketentuan',
      medicalLink: 'Disclaimer Medis',
      disclaimerTitle: 'Disclaimer Medis:',
      disclaimerBody:
        'Seluruh informasi, artikel edukasi, dan estimasi kalkulator di PRENOVIA disusun untuk tujuan informasi kesehatan dan tidak dimaksudkan sebagai diagnosis medis atau pengganti konsultasi langsung dengan dokter kandungan, bidan, maupun tenaga medis profesional.',
      copyright: 'PRENOVIA. Seluruh hak cipta dilindungi.',
      craftNote: 'Dirancang dengan perhatian pada privasi data dan literasi kesehatan ibu.',
    },
  },
  en: {
    skipToContent: 'Skip to main content',
    nav: {
      home: 'Home',
      features: 'Features',
      fertility: 'Fertility',
      pregnancy: 'Pregnancy',
      education: 'Education',
      community: 'Community',
      about: 'About Us',
      contact: 'FAQ & Contact',
      login: 'Sign In',
      account: 'Account',
      getStarted: 'Get Started',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    network: {
      offline:
        'Your device is currently offline. Educational articles and guidance remain readable.',
      serverDown:
        'The PRENOVIA account server is temporarily unreachable. Calculators and guides continue working normally.',
      retry: 'Reconnect',
      checking: 'Checking...',
    },
    hero: {
      eyebrow: 'PRENOVIA · Your Journey to Motherhood',
      headline: 'Every Journey to Motherhood Deserves Thoughtful Care.',
      description:
        'Understand your body, explore fertility awareness, and follow your pregnancy journey with a thoughtful digital companion designed for every stage.',
      primaryCta: 'Explore PRENOVIA',
      secondaryCta: 'Discover Features',
      caption: 'Calm, warm guidance grounded in trusted maternal health references.',
      pillars: [
        { label: 'Fertility', note: 'Cycle & ovulation window' },
        { label: 'Conception', note: 'Partner prep & nutrition' },
        { label: 'Pregnancy', note: 'Weekly growth & due date' },
        { label: 'Birth Prep', note: 'Hospital bag & newborn care' },
      ],
    },
    manifesto: {
      eyebrow: 'Care Philosophy',
      title: 'More Than Calendar Dates — A Calm Space to Understand Your Body.',
      body: 'PRENOVIA steps away from cold hospital dashboards. We pair thoughtful cycle tracking, physician-reviewed references, and strict privacy controls so expecting parents feel prepared and supported at every milestone.',
      linkLabel: 'Read our vision, mission & privacy commitment',
      pillars: [
        {
          title: 'Warm & Human',
          desc: 'Gentle editorial pacing crafted for quiet morning check-ins without noise.',
        },
        {
          title: 'Evidence-Grounded',
          desc: 'Anchored in WHO, ACOG, Kemenkes RI, POGI, and IDAI guidance with zero diagnostic claims.',
        },
        {
          title: 'Private by Default',
          desc: 'Personal cycle and health notes remain encrypted and separate from community spaces.',
        },
      ],
    },
    editorialSections: {
      fertility: {
        eyebrow: '01 · Fertility Tracker',
        title: 'Understand Your Cycle Rhythm Without Guesswork.',
        body: 'Log period start dates, average cycle length, and subtle daily observations across the months. PRENOVIA maps your likely fertile window and ovulation estimate so conversations with your doctor feel clear and unhurried.',
        highlights: [
          'Flexible interactive cycle and period awareness',
          'Personalized fertile window & ovulation estimation',
          'Calm daily notes kept strictly private',
        ],
        cta: 'Try the fertility calculator',
        imageAlt: 'Linen fertility journal, soft dusty rose blooms, and morning tea on warm desk',
      },
      planner: {
        eyebrow: '02 · Pregnancy Planner',
        title: 'Preconception Preparation Shared Together.',
        body: 'Planning for pregnancy is a shared chapter. Keep track of daily folic acid, preconception check-ups, and restorative habits with balanced, clinically grounded articles.',
        highlights: [
          'Interactive preconception checklist for couples',
          'Folic acid, iron, and whole-food nutrition guides',
          'Fertility insights reviewed by OB/GYN contributors',
        ],
        cta: 'Open pregnancy planner',
        mainAlt: 'Couple planning their family journey over warm tea in bright sunlit living room',
        insetAlt: 'Warm prenatal consultation with an obstetric specialist',
      },
      tracker: {
        eyebrow: '03 · Pregnancy Tracker',
        title: 'Following Every Week of Fetal Growth with Calm Clarity.',
        body: 'From your first ultrasound confirmation to gentle third-trimester kicks, calculate gestational age, estimated due date, and trimester check-up milestones in plain, reassuring language.',
        highlights: [
          'Gestational age & 40-week progress overview',
          'Estimated due date based on standard obstetric rules',
          'Trimester 1, 2, and 3 antenatal check-up guides',
        ],
        cta: 'Calculate due date & weeks',
        imageAlt: 'Expectant mother holding soft hand-knitted baby booties by warm sunlit window',
      },
      birthPrep: {
        eyebrow: '04 · Birth Preparation & Newborn Care',
        title: 'Welcoming Your Baby’s First Days Feeling Truly Ready.',
        body: 'Preparing for birth should feel grounded rather than rushed. Pack your hospital bag from week 34, recognize true labor signs, and review safe sleep and umbilical cord care for the first week home.',
        highlights: [
          'Structured hospital bag & birth plan checklist',
          'Distinguishing Braxton Hicks from active labor',
          'First-week newborn care referencing AAP & IDAI',
        ],
        cta: 'Explore birth preparation',
        imageAlt: 'New mother gently cradling her newborn by a soft sunlit linen curtain',
      },
    },
    phoneShowcase: {
      eyebrow: 'PRENOVIA Mobile Companion',
      title: 'Thoughtful Daily Guidance in the Palm of Your Hand.',
      body: 'Explore the PRENOVIA mobile companion screens — covering Dashboard, Cycle Calendar, Weekly Pregnancy Tracker, Curated Education, and User Profile in one cohesive experience.',
      imageAlt:
        'PRENOVIA mobile app showcase displaying Home, Cycle Calendar, Pregnancy Tracker, Education, and Profile screens',
      tabListLabel: 'PRENOVIA Android companion screen previews',
      downloadBtn: 'Download PRENOVIA App',
      releaseAvailable: 'Available for Android (.apk)',
      releaseSoon: 'Release Status: Coming Soon',
      apkNotice:
        'The PRENOVIA Android installation package is marked Coming Soon. We never distribute unofficial download links for your security. Meanwhile, enjoy our interactive web calculators and educational journal right here.',
      greeting: 'Good morning, Nadia',
      pregnancyWeek: 'Pregnancy Week 20',
      trimesterLabel: 'Second Trimester',
      dueDateSample: 'Est. Due Date: October 8, 2026',
      todayNotes: 'Today’s Notes',
      folicItem: 'Folic Acid & Iron',
      ultrasoundItem: 'Routine Ultrasound Visit',
      inDays: 'In 3 days',
      cycleTitle: '28-Day Cycle',
      cycleNote: 'Estimated ovulation falls on day 14. Use as an informational reference for medical visits.',
      plannerTitle: 'Shared Couple Agenda',
      plannerSub: 'Pregnancy Planner',
      plannerCard1Title: 'Preconception Routine',
      plannerCard1Body: '7.5 hours restful sleep, balanced hydration, and daily folate.',
      plannerCard2Title: 'Consultation Notes',
      plannerCard2Body: 'Preconception check-up and hemoglobin screening recorded.',
      trackerTitle: 'Week 24 · Fetal Milestones',
      trackerSub: 'Pregnancy Tracker',
      trackerCard1Title: 'This Week’s Growth',
      trackerCard1Body: 'Fetal hearing sharpens and sleep-wake cycles become more distinct.',
      trackerCard2Title: 'Check-up Log',
      trackerCard2Body: 'Blood pressure 110/70 mmHg · Glucose screening scheduled.',
      eduTitle: 'Curated Reading Today',
      eduSub: 'Evidence Journal',
      profileTitle: 'Nadia Kusuma',
      profilePrivacy:
        'Personal cycle logs and medical notes stay encrypted and isolated from public community posts.',
      reminderLabel: 'Visit Reminders',
      activeLabel: 'Active',
      modeLabel: 'Journey Mode',
      modeValue: 'Pregnancy',
      screens: {
        dashboard: {
          label: 'Dashboard',
          short: 'Home',
          summary: 'Daily snapshot of your cycle phase or gestational week and check-up reminders.',
        },
        kalender: {
          label: 'Cycle Calendar',
          short: 'Cycle',
          summary: 'Period logging, mild symptom notes, and fertile window estimates.',
        },
        promil: {
          label: 'Pregnancy Planner',
          short: 'Planner',
          summary: 'Couple milestones, daily folic acid reminders, and preconception notes.',
        },
        tracker: {
          label: 'Pregnancy Tracker',
          short: 'Baby',
          summary: 'Weekly gestational age, estimated due date, and antenatal logs.',
        },
        edukasi: {
          label: 'Education',
          short: 'Journal',
          summary: 'Evidence-referenced maternal articles tailored to your stage.',
        },
        profil: {
          label: 'User Profile',
          short: 'Profile',
          summary: 'Encrypted account controls, reminder preferences, and privacy settings.',
        },
      },
    },
    homeEducation: {
      eyebrow: 'Editorial Journal',
      title: 'Thoughtful Guides Backed by Clear Medical References.',
      viewAll: 'Explore all articles',
      readMore: 'Read article',
      reviewedBy: 'Reviewed:',
      minutesRead: 'min read',
    },
    homeCommunity: {
      eyebrow: 'Mothers & Parents Community',
      title: 'A Warm, Moderated Space for Shared Stories.',
      body: 'Read honest reflections on conception, pregnancy, and birth readiness alongside built-in content moderation and strict protection of personal medical records.',
      cta: 'Visit Community',
      faqEyebrow: 'Frequently Asked Questions',
      faqTitle: 'Common Questions About PRENOVIA.',
      contactCtaTitle: 'Have a question or suggestion?',
      contactCtaBody: 'The PRENOVIA support team is ready to assist with account, educational, or partnership inquiries.',
      contactCtaBtn: 'Contact Us',
      imageAlt: 'Three mothers sharing warm conversation and mutual support in a bright living room',
    },
    footer: {
      tagline: 'Your Journey to Motherhood',
      description:
        'A thoughtful digital companion for reproductive health awareness, fertility tracking, conception planning, weekly pregnancy tracking, and birth readiness.',
      navHeading: 'Explore',
      supportHeading: 'Platform & Support',
      legalHeading: 'Legal & Social',
      communityLink: 'Community Space',
      aboutLink: 'About PRENOVIA',
      faqContactLink: 'FAQ & Contact Us',
      loginLink: 'Sign In',
      registerLink: 'Create Account',
      privacyLink: 'Privacy Policy',
      termsLink: 'Terms of Use',
      medicalLink: 'Medical Disclaimer',
      disclaimerTitle: 'Medical Disclaimer:',
      disclaimerBody:
        'All articles, educational resources, and calculator estimates on PRENOVIA are provided strictly for informational purposes and are not a substitute for clinical diagnosis, treatment, or direct care from an OB/GYN, midwife, or pediatrician.',
      copyright: 'PRENOVIA. All rights reserved.',
      craftNote: 'Crafted with respect for data privacy and maternal health literacy.',
    },
  },
};
