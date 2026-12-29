export const profileData = {
  fullName: 'Abdul Karim Algazali',
  shortName: 'Abdul Karim',
  monogram: '</>',
  role: 'Software Developer & Mahasiswa Informatika',
  campus: 'S1 Informatika, Universitas Andalas',
  nim: '2511532029',
  cohort: 'Angkatan 2025 (Semester 3 Aktif)',
  location: 'Padang, Sumatera Barat, Indonesia',
  address: 'Kampus Universitas Andalas, Limau Manis, Kec. Pauh, Kota Padang, Sumatera Barat',
  email: 'abdulkariim317@gmail.com',
  phone: 'Belum dipublikasikan (hubungi via email)',
  careerTarget: 'Software Developer',
  longTermTarget: 'Chief Technology Officer (CTO)',
  avatarUrl: '/images/profile.jpeg',
  avatarAlt: 'Identitas profil Abdul Karim Algazali',
  tagline:
    'Mahasiswa S1 Informatika Universitas Andalas (Angkatan 2025). Fokus di pengembangan web memakai React, Node.js, dan SQL, mulai dari proyek kolaborasi tim hingga utilitas CLI.',
  vision:
    'Menjadi Software Developer yang menulis perangkat lunak yang rapi, aman, dan bisa diandalkan, dengan target jangka panjang melangkah ke peran teknis strategis sebagai Chief Technology Officer (CTO).',
  missions: [
    'Memperkuat dasar algoritma, struktur data, pemrograman berorientasi objek, dan arsitektur backend.',
    'Membiasakan struktur kode web yang bersih sejak awal, mulai dari validasi input, autentikasi pengguna, sampai penanganan error yang terukur.',
    'Membangun portofolio kode yang terbuka dan bisa dicek langsung lewat GitHub serta kegiatan komunitas kampus.',
  ],
  socials: [
    {
      label: 'GitHub',
      handle: '@kar1mmmm',
      url: 'https://github.com/kar1mmmm',
      icon: 'bi-github',
    },
    {
      label: 'LinkedIn',
      handle: 'Abdul Karim Algazali',
      url: 'https://www.linkedin.com/in/abdul-karim-algazali-405875412/',
      icon: 'bi-linkedin',
    },
    {
      label: 'Instagram',
      handle: '@abdullkarim24',
      url: 'https://www.instagram.com/abdullkarim24',
      icon: 'bi-instagram',
    },
    {
      label: 'Email',
      handle: 'abdulkariim317@gmail.com',
      url: 'mailto:abdulkariim317@gmail.com',
      icon: 'bi-envelope',
    },
  ],
  mapEmbedUrl:
    'https://www.google.com/maps?q=Universitas+Andalas,+Limau+Manis,+Padang&output=embed',
};

export const focusAreas = [
  {
    id: 'backend-api',
    icon: 'bi-hdd-network',
    title: 'Backend & REST API',
    description:
      'Membuat REST API modular dengan Node.js, Express, dan MySQL/Prisma, lengkap dengan validasi input dan penanganan error terpusat.',
    proof: 'NexusCore API',
  },
  {
    id: 'frontend-web',
    icon: 'bi-window-sidebar',
    title: 'Frontend Web',
    description:
      'Membangun antarmuka web responsif memakai React, Bootstrap 5, manajemen state yang rapi, dan dukungan offline PWA.',
    proof: 'CoralLink, ResepKuliner & PTN INFO',
  },
  {
    id: 'security-systems',
    icon: 'bi-shield-lock',
    title: 'Autentikasi & Desktop GUI',
    description:
      'Menerapkan autentikasi pengguna berbasis JWT & bcrypt, membangun antarmuka desktop Electron.js, serta eksperimen enkripsi dasar.',
    proof: 'NexusCore, Simple-RSA & TheRealAnnaKav',
  },
  {
    id: 'cli-ml',
    icon: 'bi-terminal',
    title: 'CLI & Data/ML',
    description:
      'Menulis utilitas CLI Node.js tanpa dependensi eksternal serta pipeline klasifikasi Machine Learning memakai Python.',
    proof: 'AniFetch, GitHub CLI & Telco Churn',
  },
];

export const educationTimeline = [
  {
    period: '2025 – Sekarang',
    institution: 'Universitas Andalas, Padang, Sumatera Barat',
    title: 'S1 Informatika, Fakultas Teknologi Informasi (Angkatan 2025)',
    details:
      'Mahasiswa aktif Semester 3 (NIM 2511532029). Menyelesaikan dan mendokumentasikan praktikum Algoritma & Pemrograman, Struktur Data, Pemrograman Berorientasi Objek (Java), serta pengembangan Desain Web.',
  },
];

export const experienceTimeline = [
  {
    period: '2026',
    organization: 'Proyek Kolaborasi CoralLink (SDG 14)',
    title: 'Kontributor Utama Frontend pada CoralLink Web Platform',
    details:
      'Memimpin pengembangan antarmuka web platform konservasi & pendanaan terumbu karang CoralLink (45 commit di Zarnnonly/corallink) memakai React 19 & Vite 8: alur investor/admin, integrasi analisis karang berbasis AI, dark mode, dan optimasi aksesibilitas.',
  },
  {
    period: '2026',
    organization: 'UKM Neo Telemetri Universitas Andalas',
    title: 'Peserta Pelatihan & Capstone Frontend Web Programming',
    details:
      'Menyelesaikan rangkaian tugas HTML/CSS, React + Vite, hingga proyek akhir Capstone aplikasi katalog resep masakan ResepKuliner menggunakan React dan Bootstrap 5.',
  },
  {
    period: '2026',
    organization: 'Metro Institute Season 2',
    title: 'Peserta Kelas Frontend Development',
    details:
      'Mengembangkan proyek web secara bertahap mulai dari pemisahan data dan logika hingga antarmuka web dengan disiplin Git feature branch dan Pull Request.',
  },
  {
    period: '2026',
    organization: 'Kolaborasi Proyek Open-Source Mahasiswa',
    title: 'Kontributor PTN INFO & Simple RSA Encryption',
    details:
      'Berkolaborasi membangun portal informasi kampus PTN INFO berbasis PWA dan modul enkripsi RSA berpasangan dengan repositori dekripsi rekan tim.',
  },
];

export const achievementTimeline = [
  {
    period: '2026',
    title: 'Kontributor Utama Platform Web CoralLink (corallink.web.id)',
    details:
      'Berkontribusi 45 commit sebagai pengembang frontend utama pada platform konservasi terumbu karang CoralLink (corallink.web.id) hingga tahap hardening keamanan, aksesibilitas, SEO, dan performa.',
  },
  {
    period: '2026',
    title: 'Capstone Frontend UKM Neo Telemetri Ter-deploy',
    details:
      'Menyelesaikan dan men-deploy aplikasi React + Bootstrap 5 ResepKuliner (resep-kuliner-eight.vercel.app) beserta autentikasi dan manajemen resep.',
  },
  {
    period: '2025 – 2026',
    title: '17 Repositori Proyek & Kolaborasi di GitHub (@kar1mmmm)',
    details:
      'Membangun portofolio kode terbuka lintas bidang: platform konservasi CoralLink, REST API Express/MySQL, antarmuka desktop Electron.js, pipeline Machine Learning (ROC-AUC 0,8376), utilitas CLI zero-dependency, dan web PWA.',
  },
  {
    period: '2026',
    title: 'Pengembangan GUI Desktop Electron.js untuk TheRealAnnaKav',
    details:
      'Merancang dan membangun antarmuka aplikasi desktop Electron.js untuk proyek kolaborasi pemindai malware TheRealAnnaKav yang terhubung dengan mesin pemindai berbasis C milik rekan kolaborator.',
  },
];

export const SKILL_TIER_PRESETS = [
  'Fokus Utama',
  'Aktif Dipakai',
  'Harian',
  'Kolaborasi',
  'Akademik',
  'Eksplorasi',
];

const PRIMARY_SKILL_TIERS = new Set(['fokus utama', 'harian', 'utama', 'inti']);
const ACTIVE_SKILL_TIERS = new Set(['aktif dipakai', 'aktif', 'rutin', 'produksi']);

export function getSkillTierInfo(label) {
  const normalized = String(label || '').trim().toLowerCase();
  if (PRIMARY_SKILL_TIERS.has(normalized)) {
    return {
      level: 3,
      isPrimary: true,
      summary: 'Dipakai rutin sebagai fokus utama',
    };
  }
  if (ACTIVE_SKILL_TIERS.has(normalized)) {
    return {
      level: 2,
      isPrimary: false,
      summary: 'Aktif digunakan di berbagai proyek',
    };
  }
  return {
    level: 1,
    isPrimary: false,
    summary: 'Dipakai dalam konteks akademik, kolaborasi, atau eksplorasi',
  };
}

export function isPrimarySkillTier(label) {
  return getSkillTierInfo(label).isPrimary;
}

export const skillGroups = [
  {
    group: 'Pengembangan Web & Backend',
    items: [
      {
        name: 'JavaScript (ES6+)',
        label: 'Fokus Utama',
        context:
          'Digunakan sebagai bahasa utama pada CoralLink, NexusCore, AniFetch, GitHub CLI, ResepKuliner, dan PTN INFO.',
      },
      {
        name: 'HTML5, CSS3 & Bootstrap 5',
        label: 'Fokus Utama',
        context:
          'Layout grid responsif, kustomisasi CSS variables, aksesibilitas, dan komponen UI Bootstrap 5.',
      },
      {
        name: 'React.js & Vite',
        label: 'Aktif Dipakai',
        context:
          'Komponen modular, React Router 7, Context API, dan arsitektur Vite pada CoralLink, ResepKuliner, dan portofolio ini.',
      },
      {
        name: 'Node.js & Express',
        label: 'Aktif Dipakai',
        context:
          'Perancangan REST API modular, middleware keamanan, validasi skema, dan utilitas CLI built-in fetch.',
      },
      {
        name: 'SQL, MySQL & Prisma ORM',
        label: 'Aktif Dipakai',
        context:
          'Pemodelan relasi tabel, connection pool mysql2 di NexusCore, serta migrasi & query aman Prisma.',
      },
    ],
  },
  {
    group: 'Akademik, Sistem & Eksplorasi',
    items: [
      {
        name: 'Java (Akademik & OOP)',
        label: 'Akademik',
        context:
          'Praktikum Algoritma & Pemrograman, Struktur Data, PBO, serta proyek Simple RSA Encryption.',
      },
      {
        name: 'Electron.js (Desktop GUI)',
        label: 'Kolaborasi',
        context:
          'Merancang antarmuka desktop dan integrasi proses pemindai pada proyek kolaborasi TheRealAnnaKav.',
      },
      {
        name: 'Python (Machine Learning & FastAPI)',
        label: 'Eksplorasi',
        context:
          'Pipeline Scikit-learn 5-Fold CV, FastAPI, dan dashboard Streamlit pada Telco Customer Churn Prediction.',
      },
      {
        name: 'Git & GitHub Workflow',
        label: 'Harian',
        context:
          'Versioning rutin 17 proyek & kolaborasi (45 commit di CoralLink), branching per fitur, dan Pull Request.',
      },
    ],
  },
];

export const navItems = [
  { key: 'home', label: 'Home', href: 'index.html' },
  { key: 'about', label: 'About', href: 'about.html' },
  { key: 'portfolio', label: 'Portfolio', href: 'portofolio.html' },
  { key: 'report', label: 'Report', href: 'report.html' },
  { key: 'contact', label: 'Contact', href: 'kontak.html' },
];

// Arsip laporan praktikum per mata praktikum & pekan (diisi melalui CMS Admin mulai semester depan)
export const practicumReports = [];

export const contactSubjects = [
  { value: 'kolaborasi', label: 'Kolaborasi Proyek' },
  { value: 'rekrutmen', label: 'Magang / Rekrutmen Software Developer' },
  { value: 'konsultasi', label: 'Diskusi Teknis & Pengembangan Web' },
  { value: 'lainnya', label: 'Pertanyaan Lainnya' },
];
