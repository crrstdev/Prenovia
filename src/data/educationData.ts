import type { Locale } from '../i18n/locale';
import { EducationArticle, EducationCategory } from '../types/prenovia';

export const EDUCATION_CATEGORIES: EducationCategory[] = [
  EducationCategory.ALL,
  EducationCategory.FEMALE_FERTILITY,
  EducationCategory.REPRODUCTIVE_HEALTH,
  EducationCategory.PREGNANCY_PLANNING,
  EducationCategory.TRIMESTER_1,
  EducationCategory.TRIMESTER_2,
  EducationCategory.TRIMESTER_3,
  EducationCategory.BIRTH_PREP,
  EducationCategory.BABY_CARE,
];

const CATEGORY_LABELS_EN: Record<EducationCategory, string> = {
  [EducationCategory.ALL]: 'All Topics',
  [EducationCategory.FEMALE_FERTILITY]: 'Female Fertility',
  [EducationCategory.REPRODUCTIVE_HEALTH]: 'Reproductive Health',
  [EducationCategory.PREGNANCY_PLANNING]: 'Pregnancy Planning',
  [EducationCategory.TRIMESTER_1]: 'First Trimester',
  [EducationCategory.TRIMESTER_2]: 'Second Trimester',
  [EducationCategory.TRIMESTER_3]: 'Third Trimester',
  [EducationCategory.BIRTH_PREP]: 'Birth Preparation',
  [EducationCategory.BABY_CARE]: 'Newborn Care',
};

export function getCategoryLabel(category: EducationCategory, locale: Locale): string {
  if (locale === 'en') {
    return CATEGORY_LABELS_EN[category] || category;
  }
  return category;
}

const ARTICLES_ID: EducationArticle[] = [
  {
    slug: 'memahami-siklus-menstruasi-dan-jendela-subur',
    title: 'Memahami Siklus Menstruasi dan Jendela Subur Secara Alami',
    excerpt:
      'Pelajari cara membaca ritme panjang siklus, fase luteal, dan tanda-tanda alami ovulasi untuk merencanakan kehamilan secara tenang dan terstruktur.',
    category: EducationCategory.FEMALE_FERTILITY,
    publishedAt: '2026-02-14',
    readMinutes: 6,
    authorName: 'Tim Editorial Medis PRENOVIA',
    authorRole: 'Penulis Kesehatan Reproduksi',
    reviewerName: 'dr. Nadia Kusuma, Sp.OG (Peninjau Klinis)',
    featured: true,
    imagePath: '/src/assets/images/edu_fertility_wellness_1798806876314.jpg',
    imageAlt: 'Catatan kalender siklus menstruasi dan jurnal kesuburan wanita',
    visualTheme: 'rose',
    keyTakeaways: [
      'Siklus menstruasi normal umumnya berlangsung antara 21 hingga 35 hari pada wanita dewasa.',
      'Jendela subur mencakup sekitar 5 hari menjelang ovulasi hingga hari terjadinya ovulasi.',
      'Pencatatan konsisten selama minimal 3 siklus membantu mengenali pola ovulasi pribadi lebih baik.',
    ],
    sections: [
      {
        heading: 'Mengenal Fase-Fase dalam Satu Siklus Menstruasi',
        paragraphs: [
          'Siklus menstruasi dihitung dari hari pertama darah haid keluar hingga satu hari sebelum haid berikutnya dimulai. Di dalamnya terdapat empat fase yang saling berkesinambungan: fase menstruasi, fase folikuler, ovulasi, dan fase luteal.',
          'Variasi panjang siklus umumnya terjadi pada fase folikuler, sedangkan fase luteal setelah ovulasi cenderung lebih stabil di kisaran 12 hingga 14 hari pada kebanyakan wanita.',
        ],
      },
      {
        heading: 'Mengapa Jendela Subur Berlangsung Sekitar Enam Hari',
        paragraphs: [
          'Sel telur hanya dapat dibuahi dalam rentang sekitar 12 hingga 24 jam setelah dilepaskan oleh ovarium. Namun, sel sperma dapat bertahan hidup di dalam saluran reproduksi wanita hingga 5 hari dalam kondisi lendir serviks yang subur.',
          'Kombinasi daya tahan sperma dan masa hidup sel telur inilah yang membentuk periode jendela subur sekitar 6 hari pada setiap siklus.',
        ],
      },
      {
        heading: 'Kapan Sebaiknya Berkonsultasi dengan Dokter Kandungan',
        paragraphs: [
          'Catatan siklus dari aplikasi bersifat edukatif dan membantu Anda memahami pola tubuh sendiri. Jika siklus sering kurang dari 21 hari, lebih dari 35 hari, disertai nyeri berat, atau kehamilan belum terwujud setelah 12 bulan mencoba secara teratur (6 bulan bila usia di atas 35 tahun), konsultasikan langsung dengan dokter spesialis obstetri dan ginekologi.',
        ],
      },
    ],
    references: [
      {
        title: 'Menstrual Cycle: What Is Normal, What Is Not',
        organization: 'Mayo Clinic',
        year: '2025',
        url: 'https://www.mayoclinic.org/healthy-lifestyle/womens-health/in-depth/menstrual-cycle/art-20047186',
      },
      {
        title: 'Evaluating Infertility & Ovulation Tracking Guidance',
        organization: 'ACOG',
        year: '2024',
        url: 'https://www.acog.org/womens-health/faqs/evaluating-infertility',
      },
    ],
  },
  {
    slug: 'persiapan-nutrisi-dan-asam-folat-sebelum-hamil',
    title: 'Persiapan Nutrisi, Asam Folat, dan Kebiasaan Sehat Pra-Kehamilan',
    excerpt:
      'Langkah konkret selama 3 bulan sebelum pembuahan untuk mendukung kesiapan tubuh ibu dan calon ayah secara menyeluruh.',
    category: EducationCategory.PREGNANCY_PLANNING,
    publishedAt: '2026-02-08',
    readMinutes: 5,
    authorName: 'Tim Editorial Medis PRENOVIA',
    authorRole: 'Ahli Gizi & Kesehatan Ibu',
    reviewerName: 'dr. Ratna Pratiwi, Sp.GK',
    imagePath: '/src/assets/images/v3_couple_planner_1798807721226.jpg',
    imageAlt: 'Pasangan menyiapkan rencana program hamil bersama di rumah',
    visualTheme: 'lavender',
    keyTakeaways: [
      'Asam folat minimal 400 mcg per hari disarankan dimulai sejak minimal 1–3 bulan sebelum pembuahan.',
      'Pemeriksaan kadar hemoglobin, vitamin D, serta status tiroid membantu mencegah risiko anemia awal kehamilan.',
      'Kualitas tidur, manajemen stres, dan penghentian paparan asap rokok berlaku bagi kedua pasangan.',
    ],
    sections: [
      {
        heading: 'Peran Krusial Asam Folat Sebelum Konsepsi',
        paragraphs: [
          'Penutupan tabung saraf janin terjadi sangat dini, yaitu pada minggu ketiga hingga keempat kehamilan—sering kali sebelum seseorang menyadari dirinya telah hamil. Karena itu, kecukupan folat sejak fase program hamil menjadi langkah pencegahan utama.',
          'Selain suplemen sesuai anjuran tenaga kesehatan, asupan alami dari bayam, brokoli, alpukat, serta kacang-kacangan ikut memperkaya cadangan mikronutrien harian.',
        ],
      },
      {
        heading: 'Persiapan Bersama Pasangan',
        paragraphs: [
          'Kesehatan reproduksi bukan hanya tanggung jawab satu pihak. Menjaga indeks massa tubuh seimbang, membatasi kafein berlebih, rutin berolahraga ringan, dan menjauhi rokok maupun alkohol mendukung kualitas sel telur serta sel sperma secara bersamaan.',
        ],
      },
    ],
    references: [
      {
        title: 'Daily Iron and Folic Acid Supplementation Before and During Pregnancy',
        organization: 'WHO',
        year: '2024',
        url: 'https://www.who.int/tools/elena/interventions/daily-iron-pregnancy',
      },
      {
        title: 'Planning for Pregnancy: Preconception Health',
        organization: 'CDC',
        year: '2025',
        url: 'https://www.cdc.gov/pregnancy/planning/index.html',
      },
    ],
  },
  {
    slug: 'panduan-nutrisi-dan-keluhan-umum-trimester-pertama',
    title: 'Menjalani Trimester Pertama dengan Tenang: Mual, Lelah, dan Nutrisi Inti',
    excerpt:
      'Memahami perubahan hormon awal kehamilan di minggu ke-1 hingga ke-12 serta cara praktis menjaga asupan nutrisi harian tanpa rasa terbebani.',
    category: EducationCategory.TRIMESTER_1,
    publishedAt: '2026-01-29',
    readMinutes: 7,
    authorName: 'Bidan Clara Setyawati, S.Keb',
    authorRole: 'Konsultan Edukasi Maternal',
    reviewerName: 'dr. Nadia Kusuma, Sp.OG',
    imagePath: '/src/assets/images/edu_pregnancy_nutrition_1798806876559.jpg',
    imageAlt: 'Hidangan sehat kaya folat dan zat besi untuk ibu hamil trimester pertama',
    visualTheme: 'rose',
    keyTakeaways: [
      'Porsi makan kecil tetapi lebih sering membantu meredakan mual pagi tanpa mengosongkan lambung terlalu lama.',
      'Hidrasi cukup sangat penting apabila ibu mengalami muntah berulang.',
      'Segera temui tenaga medis jika muntah tidak berhenti sama sekali hingga tidak mampu menelan cairan.',
    ],
    sections: [
      {
        heading: 'Mengapa Tubuh Terasa Mudah Lelah dan Mual',
        paragraphs: [
          'Pada trimester pertama, peningkatan cepat hormon hCG dan progesteron memperlambat pengosongan lambung sekaligus menyiapkan rahim untuk pertumbuhan plasenta. Rasa kantuk di siang hari merupakan respons biologis normal yang menandakan tubuh sedang bekerja keras.',
        ],
      },
      {
        heading: 'Strategi Makan Nyaman Saat Sensitif Bau',
        paragraphs: [
          'Pilih makanan bersuhu ruangan atau sedikit sejuk karena aromanya lebih ringan dibandingkan hidangan panas. Biskuit gandum utuh di samping tempat tidur sebelum bangun pagi dapat membantu menstabilkan asam lambung.',
        ],
      },
    ],
    references: [
      {
        title: 'Nutrition During Pregnancy & First Trimester Care',
        organization: 'ACOG',
        year: '2025',
        url: 'https://www.acog.org/womens-health/faqs/nutrition-during-pregnancy',
      },
      {
        title: 'Pedoman Pelayanan Antenatal Terpadu',
        organization: 'Kementerian Kesehatan RI',
        year: '2024',
        url: 'https://ayosehat.kemkes.go.id/',
      },
    ],
  },
  {
    slug: 'memantau-tumbuh-kembang-janin-trimester-kedua',
    title: 'Trimester Kedua: Mengenal Gerakan Pertama Janin dan Pemeriksaan Rutin',
    excerpt:
      'Memasuki minggu ke-13 hingga ke-27 saat energi berangsur pulih, pemeriksaan USG anatomi, serta cara mencatat gerakan halus si kecil.',
    category: EducationCategory.TRIMESTER_2,
    publishedAt: '2026-01-20',
    readMinutes: 6,
    authorName: 'Tim Editorial Medis PRENOVIA',
    authorRole: 'Kontributor Kebidanan',
    reviewerName: 'dr. Nadia Kusuma, Sp.OG',
    imagePath: '/src/assets/images/v3_pregnancy_tracker_1798807722550.jpg',
    imageAlt: 'Ibu hamil memantau perkembangan kehamilan trimester kedua',
    visualTheme: 'plum',
    keyTakeaways: [
      'Gerakan halus janin (quickening) biasanya mulai dirasakan antara minggu ke-18 hingga ke-22.',
      'USG skrining anatomi umumnya dijadwalkan pada kisaran minggu ke-18 sampai ke-22 kehamilan.',
      'Kebutuhan zat besi dan kalsium meningkat untuk mendukung volume darah ibu dan pembentukan tulang janin.',
    ],
    sections: [
      {
        heading: 'Apa yang Terjadi pada Minggu 13–27',
        paragraphs: [
          'Trimester kedua sering disebut fase paling nyaman selama kehamilan. Plasenta telah mengambil alih produksi hormon utama sehingga mual berkurang, sementara perut mulai membesar secara bertahap.',
          'Di dalam rahim, pendengaran janin mulai berkembang pada kisaran minggu ke-20 sehingga suara ibu yang lembut sudah dapat dikenalinya.',
        ],
      },
      {
        heading: 'Pemeriksaan Laboratorium & Tekanan Darah',
        paragraphs: [
          'Kontrol rutin membantu memantau tekanan darah, pertumbuhan tinggi fundus rahim, serta skrining diabetes gestasional pada akhir trimester kedua sesuai jadwal dokter.',
        ],
      },
    ],
    references: [
      {
        title: 'Second Trimester Pregnancy: What to Expect',
        organization: 'NHS',
        year: '2025',
        url: 'https://www.nhs.uk/pregnancy/week-by-week/',
      },
      {
        title: 'Fetal Development & Antenatal Milestones',
        organization: 'Mayo Clinic',
        year: '2025',
        url: 'https://www.mayoclinic.org/healthy-lifestyle/pregnancy-week-by-week/in-depth/fetal-development/art-20046151',
      },
    ],
  },
  {
    slug: 'persiapan-persalinan-tenang-dan-tanda-bahaya-trimester-tiga',
    title: 'Persiapan Persalinan yang Tenang & Tanda Bahaya di Trimester Ketiga',
    excerpt:
      'Daftar perlengkapan tas bersalin, membedakan kontraksi palsu dengan kontraksi persalinan asli, serta mengenali tanda yang memerlukan pemeriksaan segera.',
    category: EducationCategory.BIRTH_PREP,
    publishedAt: '2026-01-12',
    readMinutes: 8,
    authorName: 'Bidan Clara Setyawati, S.Keb',
    authorRole: 'Konsultan Persiapan Persalinan',
    reviewerName: 'dr. Nadia Kusuma, Sp.OG',
    imagePath: '/src/assets/images/v3_birth_preparation_1798807722790.jpg',
    imageAlt: 'Ibu hamil menyiapkan tas persalinan bersama pendamping dengan tenang',
    visualTheme: 'rose',
    keyTakeaways: [
      'Siapkan tas persalinan dan dokumen medis sejak usia kehamilan 35 minggu.',
      'Kontraksi persalinan sejati bersifat teratur, makin kuat, dan tidak mereda dengan istirahat.',
      'Pendarahan vagina, ketuban pecah, sakit kepala berat dengan gangguan penglihatan, atau gerakan janin berkurang drastis memerlukan evaluasi medis segera.',
    ],
    sections: [
      {
        heading: 'Membedakan Braxton Hicks dan Kontraksi Persalinan',
        paragraphs: [
          'Kontraksi Braxton Hicks umumnya tidak teratur, lebih terasa seperti perut mengencang sesaat, dan mereda saat Anda beristirahat atau minum air. Sebaliknya, kontraksi persalinan datang dengan interval semakin rapat, durasi makin panjang, dan intensitas meningkat dari waktu ke waktu.',
        ],
      },
      {
        heading: 'Checklist Kesiapan Menuju Hari Persalinan',
        paragraphs: [
          'Simpan kartu identitas, buku KIA/riwayat kontrol, pakaian nyaman untuk ibu dan bayi, serta nomor kontak darurat rumah sakit dan bidan di tempat yang mudah dijangkau oleh pasangan maupun keluarga pendamping.',
        ],
      },
    ],
    references: [
      {
        title: 'Signs of Labor and Preparing for Birth',
        organization: 'ACOG',
        year: '2025',
        url: 'https://www.acog.org/womens-health/faqs/how-to-tell-when-labor-begins',
      },
      {
        title: 'WHO Recommendations on Intrapartum Care for a Positive Childbirth Experience',
        organization: 'WHO',
        year: '2024',
        url: 'https://www.who.int/publications/i/item/9789241550215',
      },
    ],
  },
  {
    slug: 'perawatan-bayi-baru-lahir-dan-dukung-ibu-nifas',
    title: 'Minggu Pertama Bersama Bayi Baru Lahir dan Pemulihan Ibu Pascapersalinan',
    excerpt:
      'Panduan hangat mengenai inisiasi menyusu dini, perawatan tali pusat yang bersih dan kering, serta pentingnya dukungan emosional bagi ibu nifas.',
    category: EducationCategory.BABY_CARE,
    publishedAt: '2026-01-04',
    readMinutes: 6,
    authorName: 'Tim Editorial Medis PRENOVIA',
    authorRole: 'Edukator Kesehatan Ibu & Anak',
    reviewerName: 'dr. Aditya Mahendra, Sp.A',
    imagePath: '/src/assets/images/about_maternal_care_1798806876514.jpg',
    imageAlt: 'Ibu memeluk bayi baru lahir dalam suasana hangat dan penuh ketenangan',
    visualTheme: 'lavender',
    keyTakeaways: [
      'Jaga tali pusat bayi tetap bersih, kering, dan terbuka tanpa dibubuhi ramuan tradisional.',
      'Tidurkan bayi telentang di alas yang datar dan kokoh tanpa bantal atau selimut longgar.',
      'Perubahan suasana hati (baby blues) umum terjadi pada minggu awal; bila bertahan lebih dari 2 minggu atau terasa berat, segera konsultasi dengan tenaga profesional.',
    ],
    sections: [
      {
        heading: 'Dasar Perawatan Aman bagi Bayi Baru Lahir',
        paragraphs: [
          'Pastikan tangan selalu dicuci sebelum memegang bayi. Biarkan tali pusat mengering secara alami hingga puput dalam 1–2 minggu tanpa membungkusnya rapat. Amati tanda infeksi seperti kemerahan meluas, bau tidak sedap, atau demam.',
        ],
      },
      {
        heading: 'Merawat Kesehatan Fisik dan Emosi Ibu Nifas',
        paragraphs: [
          'Tubuh ibu membutuhkan waktu pemulihan setelah kehamilan dan persalinan. Membagi tugas rumah tangga dengan pasangan atau keluarga serta memberi ruang bagi ibu untuk beristirahat saat bayi tidur adalah investasi penting bagi kesehatan seluruh keluarga.',
        ],
      },
    ],
    references: [
      {
        title: 'Safe Sleep & Newborn Care Basics',
        organization: 'AAP (HealthyChildren)',
        year: '2025',
        url: 'https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx',
      },
      {
        title: 'Postnatal Care Guidelines for Mother and Newborn',
        organization: 'WHO',
        year: '2024',
        url: 'https://www.who.int/publications/i/item/9789240045989',
      },
    ],
  },
];

const ARTICLES_EN: EducationArticle[] = [
  {
    slug: 'memahami-siklus-menstruasi-dan-jendela-subur',
    title: 'Understanding Your Menstrual Cycle and Natural Fertile Window',
    excerpt:
      'Learn how cycle length, luteal phase stability, and subtle ovulation cues work together so you can plan conception calmly and clearly.',
    category: EducationCategory.FEMALE_FERTILITY,
    publishedAt: '2026-02-14',
    readMinutes: 6,
    authorName: 'PRENOVIA Medical Editorial Team',
    authorRole: 'Reproductive Health Writers',
    reviewerName: 'Dr. Nadia Kusuma, OB/GYN (Clinical Reviewer)',
    featured: true,
    imagePath: '/src/assets/images/edu_fertility_wellness_1798806876314.jpg',
    imageAlt: 'Menstrual cycle calendar and fertility planning journal',
    visualTheme: 'rose',
    keyTakeaways: [
      'A typical adult menstrual cycle lasts between 21 and 35 days from day one of bleeding.',
      'Your fertile window spans roughly the 5 days leading up to ovulation plus ovulation day itself.',
      'Tracking consistently across at least 3 cycles makes personal pattern variations much easier to understand.',
    ],
    sections: [
      {
        heading: 'The Four Connected Phases of a Cycle',
        paragraphs: [
          'A menstrual cycle starts on the first day of bright menstrual bleeding and ends the day before the next period begins. Across that span, your body transitions through menstruation, the follicular phase, ovulation, and the luteal phase.',
          'Cycle length differences mostly reflect changes in the follicular phase, whereas the luteal phase after ovulation commonly stays close to 12 to 14 days.',
        ],
      },
      {
        heading: 'Why the Fertile Window Lasts About Six Days',
        paragraphs: [
          'An egg survives for roughly 12 to 24 hours after release, while sperm can remain viable for up to 5 days in receptive cervical mucus. Together, those two timelines create a six-day fertile window each cycle.',
        ],
      },
      {
        heading: 'When to Check In with an OB/GYN',
        paragraphs: [
          'Educational tracking supports bodily awareness, not clinical diagnosis. Speak directly with an obstetrician-gynecologist if cycles regularly fall outside 21–35 days, involve severe pain, or if conception has not occurred after 12 months of regular trying (6 months if age 35 or older).',
        ],
      },
    ],
    references: [
      {
        title: 'Menstrual Cycle: What Is Normal, What Is Not',
        organization: 'Mayo Clinic',
        year: '2025',
        url: 'https://www.mayoclinic.org/healthy-lifestyle/womens-health/in-depth/menstrual-cycle/art-20047186',
      },
      {
        title: 'Evaluating Infertility & Ovulation Tracking Guidance',
        organization: 'ACOG',
        year: '2024',
        url: 'https://www.acog.org/womens-health/faqs/evaluating-infertility',
      },
    ],
  },
  {
    slug: 'persiapan-nutrisi-dan-asam-folat-sebelum-hamil',
    title: 'Preconception Nutrition, Folic Acid, and Gentle Daily Preparation',
    excerpt:
      'Practical steps across the three months before trying to conceive to nourish both partners and establish steady baseline habits.',
    category: EducationCategory.PREGNANCY_PLANNING,
    publishedAt: '2026-02-08',
    readMinutes: 5,
    authorName: 'PRENOVIA Medical Editorial Team',
    authorRole: 'Maternal Nutrition Contributors',
    reviewerName: 'Dr. Ratna Pratiwi, Clinical Nutritionist',
    imagePath: '/src/assets/images/v3_couple_planner_1798807721226.jpg',
    imageAlt: 'Couple reviewing conception readiness notes together at home',
    visualTheme: 'lavender',
    keyTakeaways: [
      'Taking at least 400 mcg of folic acid daily is recommended 1 to 3 months before conception.',
      'Checking hemoglobin, vitamin D, and thyroid health before pregnancy supports early maternal reserves.',
      'Restorative sleep, stress management, and avoiding tobacco smoke benefit egg and sperm health alike.',
    ],
    sections: [
      {
        heading: 'Why Folic Acid Matters Before You See Two Lines',
        paragraphs: [
          'The embryonic neural tube closes around weeks three and four of pregnancy—often before a missed period is noticed. Building daily folate stores early offers meaningful protection from day one.',
        ],
      },
      {
        heading: 'Preparing as a Team',
        paragraphs: [
          'Balanced meals rich in leafy greens, legumes, iron, and omega-3 fats paired with moderate movement and smoke-free environments prepare both partners thoughtfully.',
        ],
      },
    ],
    references: [
      {
        title: 'Daily Iron and Folic Acid Supplementation Before and During Pregnancy',
        organization: 'WHO',
        year: '2024',
        url: 'https://www.who.int/tools/elena/interventions/daily-iron-pregnancy',
      },
      {
        title: 'Planning for Pregnancy: Preconception Health',
        organization: 'CDC',
        year: '2025',
        url: 'https://www.cdc.gov/pregnancy/planning/index.html',
      },
    ],
  },
  {
    slug: 'panduan-nutrisi-dan-keluhan-umum-trimester-pertama',
    title: 'Navigating the First Trimester Calmly: Nausea, Fatigue & Core Nutrition',
    excerpt:
      'Why early pregnancy hormones affect appetite and energy in weeks 1 through 12, plus gentle ways to stay hydrated and nourished.',
    category: EducationCategory.TRIMESTER_1,
    publishedAt: '2026-01-29',
    readMinutes: 7,
    authorName: 'Midwife Clara Setyawati, B.Mid',
    authorRole: 'Maternal Education Consultant',
    reviewerName: 'Dr. Nadia Kusuma, OB/GYN',
    imagePath: '/src/assets/images/edu_pregnancy_nutrition_1798806876559.jpg',
    imageAlt: 'Balanced nutrient-rich meal suited for first trimester pregnancy',
    visualTheme: 'rose',
    keyTakeaways: [
      'Small, frequent snacks help prevent an empty stomach from triggering sharper nausea.',
      'Consistent sips of water or electrolyte fluids are vital when vomiting occurs.',
      'Seek prompt medical attention if persistent vomiting prevents keeping any fluids down.',
    ],
    sections: [
      {
        heading: 'Understanding Early Fatigue and Food Aversions',
        paragraphs: [
          'Rising hCG and progesterone slow digestion while your body builds the placenta and increases blood volume. Daytime fatigue is a normal physiological signal to pace your schedule.',
        ],
      },
      {
        heading: 'Gentle Meal Strategies',
        paragraphs: [
          'Room-temperature or chilled foods give off softer aromas than steaming dishes, and keeping plain whole-grain crackers bedside before getting up can ease morning queasiness.',
        ],
      },
    ],
    references: [
      {
        title: 'Nutrition During Pregnancy & First Trimester Care',
        organization: 'ACOG',
        year: '2025',
        url: 'https://www.acog.org/womens-health/faqs/nutrition-during-pregnancy',
      },
      {
        title: 'Integrated Antenatal Care Guidelines',
        organization: 'Ministry of Health RI',
        year: '2024',
        url: 'https://ayosehat.kemkes.go.id/',
      },
    ],
  },
  {
    slug: 'memantau-tumbuh-kembang-janin-trimester-kedua',
    title: 'Second Trimester Guide: First Movements & Mid-Pregnancy Checkups',
    excerpt:
      'What happens across weeks 13 to 27 as energy steadies, including the anatomy ultrasound scan and feeling early baby flutters.',
    category: EducationCategory.TRIMESTER_2,
    publishedAt: '2026-01-20',
    readMinutes: 6,
    authorName: 'PRENOVIA Medical Editorial Team',
    authorRole: 'Obstetric Contributors',
    reviewerName: 'Dr. Nadia Kusuma, OB/GYN',
    imagePath: '/src/assets/images/v3_pregnancy_tracker_1798807722550.jpg',
    imageAlt: 'Expectant mother tracking second trimester fetal growth milestones',
    visualTheme: 'plum',
    keyTakeaways: [
      'Early fluttering fetal movements (quickening) are commonly noticed between weeks 18 and 22.',
      'A detailed anatomy ultrasound scan typically takes place around weeks 18 to 22.',
      'Iron and calcium needs rise to support maternal blood expansion and fetal bone growth.',
    ],
    sections: [
      {
        heading: 'Milestones Across Weeks 13 to 27',
        paragraphs: [
          'Many parents find the second trimester more comfortable as early nausea eases and baby’s hearing develops enough by around week 20 to recognize familiar household voices.',
        ],
      },
      {
        heading: 'Routine Antenatal Visits',
        paragraphs: [
          'Regular appointments monitor blood pressure, fundal growth, and scheduled screening tests such as glucose tolerance screening toward the end of the trimester.',
        ],
      },
    ],
    references: [
      {
        title: 'Second Trimester Pregnancy: What to Expect',
        organization: 'NHS',
        year: '2025',
        url: 'https://www.nhs.uk/pregnancy/week-by-week/',
      },
      {
        title: 'Fetal Development & Antenatal Milestones',
        organization: 'Mayo Clinic',
        year: '2025',
        url: 'https://www.mayoclinic.org/healthy-lifestyle/pregnancy-week-by-week/in-depth/fetal-development/art-20046151',
      },
    ],
  },
  {
    slug: 'persiapan-persalinan-tenang-dan-tanda-bahaya-trimester-tiga',
    title: 'Calm Birth Preparation & Warning Signs in the Third Trimester',
    excerpt:
      'Hospital bag essentials, telling true labor from Braxton Hicks tightening, and urgent symptoms that warrant prompt clinical review.',
    category: EducationCategory.BIRTH_PREP,
    publishedAt: '2026-01-12',
    readMinutes: 8,
    authorName: 'Midwife Clara Setyawati, B.Mid',
    authorRole: 'Childbirth Preparation Advisor',
    reviewerName: 'Dr. Nadia Kusuma, OB/GYN',
    imagePath: '/src/assets/images/v3_birth_preparation_1798807722790.jpg',
    imageAlt: 'Expectant mother and partner packing hospital delivery bag calmly',
    visualTheme: 'rose',
    keyTakeaways: [
      'Pack your delivery bag and medical records by 35 weeks so you never have to rush.',
      'True labor contractions grow steadier, longer, and stronger rather than easing with rest.',
      'Seek immediate medical evaluation for vaginal bleeding, ruptured membranes, severe headache with vision changes, or markedly reduced fetal movement.',
    ],
    sections: [
      {
        heading: 'Practice Contractions vs. Active Labor',
        paragraphs: [
          'Braxton Hicks tightenings remain irregular and tend to subside when you rest or hydrate. True labor contractions arrive in rhythmic intervals that shorten over time while intensity increases.',
        ],
      },
      {
        heading: 'Practical Delivery Readiness Checklist',
        paragraphs: [
          'Keep identification cards, prenatal records, comfortable clothes for mother and newborn, and hospital/midwife emergency contacts clearly accessible for your birth partner.',
        ],
      },
    ],
    references: [
      {
        title: 'Signs of Labor and Preparing for Birth',
        organization: 'ACOG',
        year: '2025',
        url: 'https://www.acog.org/womens-health/faqs/how-to-tell-when-labor-begins',
      },
      {
        title: 'WHO Recommendations on Intrapartum Care for a Positive Childbirth Experience',
        organization: 'WHO',
        year: '2024',
        url: 'https://www.who.int/publications/i/item/9789241550215',
      },
    ],
  },
  {
    slug: 'perawatan-bayi-baru-lahir-dan-dukung-ibu-nifas',
    title: 'First Week with a Newborn & Supporting Postpartum Maternal Recovery',
    excerpt:
      'Essential guidance on safe infant sleep, keeping the umbilical cord clean and dry, and caring for a mother’s physical and emotional recovery.',
    category: EducationCategory.BABY_CARE,
    publishedAt: '2026-01-04',
    readMinutes: 6,
    authorName: 'PRENOVIA Medical Editorial Team',
    authorRole: 'Maternal & Pediatric Educators',
    reviewerName: 'Dr. Aditya Mahendra, Pediatrician',
    imagePath: '/src/assets/images/about_maternal_care_1798806876514.jpg',
    imageAlt: 'Mother holding newborn baby warmly in a calm home environment',
    visualTheme: 'lavender',
    keyTakeaways: [
      'Keep the newborn umbilical stump clean, dry, and open to air without unprescribed ointments.',
      'Always place baby on their back on a firm, flat sleep surface free of loose bedding.',
      'Short-lived baby blues are common early on; if sadness or anxiety lasts beyond two weeks or feels overwhelming, reach out to a clinician promptly.',
    ],
    sections: [
      {
        heading: 'Safe Newborn Foundations',
        paragraphs: [
          'Wash hands before handling your baby, let the umbilical cord dry naturally until it detaches in one to two weeks, and contact a pediatrician right away if you notice spreading redness, discharge, or fever.',
        ],
      },
      {
        heading: 'Caring for the Mother Too',
        paragraphs: [
          'Postpartum healing requires patience and shared household care. Partners and relatives can protect recovery time by helping with meals, errands, and restful naps.',
        ],
      },
    ],
    references: [
      {
        title: 'Safe Sleep & Newborn Care Basics',
        organization: 'AAP (HealthyChildren)',
        year: '2025',
        url: 'https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx',
      },
      {
        title: 'Postnatal Care Guidelines for Mother and Newborn',
        organization: 'WHO',
        year: '2024',
        url: 'https://www.who.int/publications/i/item/9789240045989',
      },
    ],
  },
];

export function getEducationArticles(locale: Locale): EducationArticle[] {
  return locale === 'en' ? ARTICLES_EN : ARTICLES_ID;
}
