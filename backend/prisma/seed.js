import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { SITE_SECTION_KEYS, defaultSiteContent } from '../src/data/defaultSiteContent.js';
import { hashPassword, validateAdminCredentials } from '../src/utils/password.js';
import { stripEmDashDeep } from '../src/utils/textSanitizer.js';

const prisma = new PrismaClient();

const categories = [
  { slug: 'backend-keamanan', name: 'Backend & Keamanan', sortOrder: 1 },
  { slug: 'web-app', name: 'Web Application', sortOrder: 2 },
  { slug: 'cli-data', name: 'CLI & Data/ML', sortOrder: 3 },
  { slug: 'akademik-komunitas', name: 'Akademik & Komunitas', sortOrder: 4 },
];

const projects = [
  {
    slug: 'corallink',
    title: 'CoralLink',
    categorySlug: 'web-app',
    shortDescription:
      'Platform web pendanaan dan konservasi terumbu karang (SDG 14) dengan analisis kesehatan karang berbasis AI, alur investor & admin, serta dark mode.',
    fullDescription:
      'CoralLink adalah platform web end-to-end untuk transparansi pendanaan dan konservasi terumbu karang (SDG 14: Life Below Water) yang dibangun dengan React 19, Vite 8, dan React Router 7. Sebagai kontributor utama di repositori frontend (45 dari 62 commit), saya membangun alur penemuan proyek restorasi, laporan analisis kesehatan karang berbasis AI (integrasi backend Express/Prisma + model ML), alur kontribusi investor via QRIS/transfer bank dengan unggah bukti bayar, tampilan khusus admin, fitur dark mode, validasi formulir, serta hardening aksesibilitas, SEO, dan performa.',
    role: 'Kontributor Utama Frontend (45 Commit)',
    year: 2026,
    featured: true,
    sortOrder: 0,
    repoUrl: 'https://github.com/Zarnnonly/corallink',
    liveUrl: 'https://corallink.web.id/',
    thumbnailUrl: '/images/projects/corallink.webp',
    thumbnailAlt: 'Tangkapan layar platform web konservasi terumbu karang CoralLink',
    techStack: ['React 19', 'Vite 8', 'React Router 7', 'REST API', 'oxlint'],
    highlights: [
      'Kontributor utama frontend dengan 45 commit pada repositori kolaborasi Zarnnonly/corallink',
      'Alur penuh investor & admin: katalog proyek, milestone restorasi, pembayaran QRIS/bank, dan verifikasi bukti transfer',
      'Integrasi hasil analisis kesehatan karang berbasis AI dan REST API backend (Express + Prisma)',
      'Implementasi dark mode, transisi halaman, validasi form, pengujian happy-dom, serta optimasi aksesibilitas & SEO',
    ],
    images: [
      {
        url: '/images/projects/corallink.webp',
        alt: 'Tangkapan layar beranda platform konservasi terumbu karang CoralLink',
        caption: 'Platform web CoralLink live di corallink.web.id dengan katalog restorasi dan analisis AI',
        sortOrder: 1,
      },
      {
        url: '/images/projects/corallink-dashboard.webp',
        alt: 'Tangkapan layar halaman aksi dan donasi restorasi CoralLink',
        caption: 'Kontribusi utama frontend: tampilan admin kustom, dark mode, validasi, dan audit performa',
        sortOrder: 2,
      },
    ],
  },
  {
    slug: 'nexuscore',
    title: 'NexusCore API',
    categorySlug: 'backend-keamanan',
    shortDescription:
      'RESTful API modular menggunakan Node.js, Express 5, MySQL (mysql2), dan autentikasi aman berbasis bcrypt serta JWT.',
    fullDescription:
      'NexusCore API adalah proyek backend yang dibangun dengan Node.js dan Express.js memakai struktur modular dan prinsip DRY. Penyimpanan data ditingkatkan ke database relasional MySQL dengan connection pool mysql2, dilengkapi autentikasi pengguna menggunakan hashing password bcrypt dan JSON Web Token, Global Error Handler, middleware logging, serta konfigurasi environment via dotenv.',
    role: 'Backend Developer',
    year: 2026,
    featured: true,
    sortOrder: 1,
    repoUrl: 'https://github.com/kar1mmmm/NexusCore',
    liveUrl: null,
    thumbnailUrl: '/images/projects/nexuscore.webp',
    thumbnailAlt: 'Tangkapan layar kode modular entry point NexusCore API',
    techStack: ['Node.js', 'Express 5', 'MySQL', 'mysql2', 'bcrypt', 'JWT', 'dotenv'],
    highlights: [
      'Pemisahan routing dan logika bisnis secara modular dengan prinsip DRY',
      'Migrasi penyimpanan ke database relasional MySQL dengan connection pool',
      'Enkripsi kredensial menggunakan bcrypt dan autentikasi berbasis JWT',
      'Global Error Handler dan middleware logging dengan respons JSON terstandar',
    ],
    images: [
      {
        url: '/images/projects/nexuscore.webp',
        alt: 'Tangkapan layar file index.js REST API NexusCore',
        caption: 'Alur modular routing, middleware keamanan, dan koneksi MySQL',
        sortOrder: 1,
      },
      {
        url: '/images/projects/nexuscore-flow.webp',
        alt: 'Tangkapan layar middleware JWT dan error handler NexusCore API',
        caption: 'Pemisahan Request Logger, JWT Guard, Controller, dan MySQL Connection Pool',
        sortOrder: 2,
      },
    ],
  },
  {
    slug: 'therealannakav',
    title: 'TheRealAnnaKav',
    categorySlug: 'backend-keamanan',
    shortDescription:
      'Antarmuka desktop (Electron.js) yang saya bangun untuk mengintegrasikan mesin pemindai malware statis berbasis C buatan rekan kolaborator.',
    fullDescription:
      'TheRealAnnaKav adalah proyek kolaborasi pemindai malware statis. Mesin inti pemindaian berbasis C dikembangkan oleh rekan kolaborator, sementara kontribusi saya berfokus pada perancangan dan pembangunan antarmuka aplikasi desktop (GUI) menggunakan Electron.js, JavaScript, HTML, dan CSS untuk memicu pemindaian, menampilkan hasil deteksi, serta memudahkan pengelolaan karantina file.',
    role: 'Desktop GUI Developer (Electron.js)',
    year: 2026,
    featured: true,
    sortOrder: 2,
    repoUrl: 'https://github.com/kar1mmmm/TheRealAnnaKav',
    liveUrl: null,
    thumbnailUrl: '/images/projects/therealannakav.webp',
    thumbnailAlt: 'Tangkapan layar antarmuka desktop Electron.js TheRealAnnaKav',
    techStack: ['Electron.js', 'JavaScript', 'HTML5', 'CSS3', 'IPC Integration'],
    highlights: [
      'Merancang dan membangun antarmuka desktop (GUI) menggunakan Electron.js',
      'Mengintegrasikan GUI desktop dengan mesin pemindai statis berbasis C milik rekan kolaborator',
      'Menampilkan status pemindaian, daftar temuan, dan aksi karantina secara visual bagi pengguna',
      'Kolaborasi lintas peran antara pengembangan antarmuka (JavaScript) dan mesin inti (C)',
    ],
    images: [
      {
        url: '/images/projects/therealannakav.webp',
        alt: 'Tangkapan layar modul DFS File Scanner Electron.js TheRealAnnaKav',
        caption: 'Pengembangan GUI desktop Electron.js yang terhubung ke mesin pemindai C rekan kolaborator',
        sortOrder: 1,
      },
      {
        url: '/images/projects/therealannakav-engine.webp',
        alt: 'Tangkapan layar inspector Dynamic Hashmap pada GUI TheRealAnnaKav',
        caption: 'Komunikasi antarmuka desktop Electron.js dengan proses pemindaian dan tampilan hasil',
        sortOrder: 2,
      },
    ],
  },
  {
    slug: 'resep-kuliner',
    title: 'ResepKuliner',
    categorySlug: 'web-app',
    shortDescription:
      'Aplikasi web katalog resep masakan (React + Bootstrap 5) sebagai proyek Capstone Frontend UKM Neo Telemetri Unand 2026.',
    fullDescription:
      'ResepKuliner adalah aplikasi web katalog resep masakan yang dibangun dengan React, React Router, Bootstrap 5, dan Context API sebagai tugas akhir Capstone Frontend Web Programming di UKM Neo Telemetri Universitas Andalas 2026. Mendukung katalog resep, pencarian berdasarkan judul/kategori/deskripsi, halaman detail bahan dan langkah memasak, autentikasi dengan proteksi route, serta tambah dan hapus resep bagi pengguna terdaftar.',
    role: 'Frontend Developer',
    year: 2026,
    featured: true,
    sortOrder: 3,
    repoUrl: 'https://github.com/kar1mmmm/resep-kuliner',
    liveUrl: 'https://resep-kuliner-eight.vercel.app',
    thumbnailUrl: '/images/projects/resep-kuliner.webp',
    thumbnailAlt: 'Tangkapan layar antarmuka beranda katalog ResepKuliner',
    techStack: ['React', 'Bootstrap 5', 'React Router', 'Context API', 'Vite'],
    highlights: [
      'Proyek Capstone Frontend Web Programming UKM Neo Telemetri Unand 2026',
      'Autentikasi pengguna, proteksi route, dan manajemen resep milik sendiri',
      'Pencarian resep instan berdasarkan judul, kategori, dan deskripsi',
      'Desain responsif penuh dengan Bootstrap 5 dan ter-deploy di Vercel',
    ],
    images: [
      {
        url: '/images/projects/resep-kuliner.webp',
        alt: 'Tangkapan layar halaman utama web ResepKuliner',
        caption: 'Katalog resep masakan responsif berbasis React dan Bootstrap 5',
        sortOrder: 1,
      },
      {
        url: '/images/projects/resep-kuliner-ui.webp',
        alt: 'Tangkapan layar halaman daftar dan filter resep ResepKuliner',
        caption: 'Manajemen autentikasi Context API, protected route, dan CRUD resep',
        sortOrder: 2,
      },
    ],
  },
  {
    slug: 'telco-customer-churn-prediction',
    title: 'Telco Customer Churn Prediction',
    categorySlug: 'cli-data',
    shortDescription:
      'Pipeline klasifikasi Machine Learning untuk prediksi customer churn (7.043 data, ROC-AUC 0,8376) dengan FastAPI & Streamlit.',
    fullDescription:
      'Proyek analisis faktor pendorong dan pemodelan prediksi customer churn pada layanan telekomunikasi menggunakan 7.043 data pelanggan (21 atribut, proporsi churn 26,54%). Pipeline mencakup data cleaning, split terstratifikasi 80:20, feature engineering (AvgMonthlySpend, tenure_group, TotalServices), evaluasi 5-Fold Stratified Cross-Validation pada tiga model (Logistic Regression Tuned mencapai Test ROC-AUC 0,8376 & Recall 78,88%), serta deployment antarmuka FastAPI dan dashboard Streamlit.',
    role: 'ML & Backend Integrator',
    year: 2026,
    featured: true,
    sortOrder: 4,
    repoUrl: 'https://github.com/kar1mmmm/telco-customer-churn-prediction',
    liveUrl: null,
    thumbnailUrl: '/images/projects/telco-churn.webp',
    thumbnailAlt: 'Tangkapan layar dashboard pengujian model Telco Customer Churn Prediction',
    techStack: ['Python', 'Scikit-learn', 'FastAPI', 'Streamlit', 'Pandas'],
    highlights: [
      'Feature engineering khusus (AvgMonthlySpend, tenure_group, TotalServices)',
      'Perbandingan 3 algoritma via 5-Fold Stratified Cross-Validation & GridSearchCV',
      'Logistic Regression (Tuned) meraih CV ROC-AUC 0,8490 dan Test Recall 78,88%',
      'Prediksi individu, simulasi threshold, dan batch CSV lewat FastAPI & Streamlit',
    ],
    images: [
      {
        url: '/images/projects/telco-churn.webp',
        alt: 'Tangkapan layar hasil prediksi dan kontribusi fitur Telco Customer Churn',
        caption: 'Pipeline preprocessing, cross-validation, dan deployment FastAPI/Streamlit',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'anifetch',
    title: 'AniFetch v2.0.0',
    categorySlug: 'cli-data',
    shortDescription:
      'Alat CLI Node.js tanpa dependensi untuk mencari anime, Top/Season anime, filter tipe, mode interaktif, dan output JSON.',
    fullDescription:
      'AniFetch v2.0.0 adalah aplikasi baris perintah (CLI) murni Node.js 18+ tanpa library pihak ketiga dan tanpa API key. Memanfaatkan fetch bawaan Node.js ke API publik jikan-edge untuk pencarian judul, daftar Top Anime (--top), anime musim ini (--season), filter tipe dan batas hasil, mode detail interaktif di terminal dengan word-wrap dinamis, pewarnaan ANSI, opsi --json untuk piping, serta fallback cache saat sumber gangguan.',
    role: 'CLI Developer',
    year: 2026,
    featured: false,
    sortOrder: 5,
    repoUrl: 'https://github.com/kar1mmmm/anifetch',
    liveUrl: null,
    thumbnailUrl: '/images/projects/anifetch.webp',
    thumbnailAlt: 'Tangkapan layar output terminal asli AniFetch v2.0.0',
    techStack: ['Node.js 18+', 'JavaScript', 'CLI', 'ANSI Output', 'REST API'],
    highlights: [
      'Zero-dependency murni menggunakan fetch bawaan Node.js 18+',
      'Dukungan flag --top, --season, --type, --limit, --json, dan --no-color',
      'Mode detail interaktif dengan word-wrap mengikuti lebar terminal',
      'Penanganan error koneksi, rate limit, dan input tidak valid',
    ],
    images: [
      {
        url: '/images/projects/anifetch.webp',
        alt: 'Tangkapan layar antarmuka CLI AniFetch di terminal',
        caption: 'Pencarian dan eksplorasi katalog anime langsung dari command line',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'github-cli',
    title: 'GitHub CLI Analyzer',
    categorySlug: 'cli-data',
    shortDescription:
      'Program CLI JavaScript murni Node.js 18+ tanpa library eksternal untuk menganalisis profil dan repositori GitHub.',
    fullDescription:
      'GitHub CLI Analyzer adalah utilitas terminal berbasis JavaScript untuk memeriksa informasi akun GitHub secara langsung. Menggunakan fetch bawaan Node.js 18+ tanpa dependensi eksternal, alat ini menampilkan bio, jumlah followers, lima repositori terbaru, dan bahasa pemrograman yang paling sering digunakan sebagai proyek latihan pemrograman asinkronus.',
    role: 'Developer',
    year: 2026,
    featured: false,
    sortOrder: 6,
    repoUrl: 'https://github.com/kar1mmmm/github-cli',
    liveUrl: null,
    thumbnailUrl: '/images/projects/github-cli.webp',
    thumbnailAlt: 'Tangkapan layar output terminal GitHub CLI Analyzer',
    techStack: ['Node.js 18+', 'JavaScript', 'GitHub REST API', 'Async/Await'],
    highlights: [
      'Ringan tanpa pustaka pihak ketiga menggunakan Node.js built-in fetch',
      'Menampilkan bio, followers, 5 repositori terbaru, dan bahasa dominan',
      'Implementasi pola pemrograman asinkronus dan penanganan input interaktif',
    ],
    images: [
      {
        url: '/images/projects/github-cli.webp',
        alt: 'Tangkapan layar ringkasan profil GitHub di terminal',
        caption: 'Analisis cepat akun dan repositori GitHub melalui terminal',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'university',
    title: 'PTN INFO (University)',
    categorySlug: 'web-app',
    shortDescription:
      'Website informasi Perguruan Tinggi Negeri Indonesia dengan pencarian real-time, dark mode, dan dukungan PWA offline.',
    fullDescription:
      'PTN INFO adalah proyek web informasi Perguruan Tinggi Negeri di Indonesia yang dibangun menggunakan HTML5, CSS3, dan Vanilla JavaScript. Data kampus dimuat secara dinamis dari data.json lewat fetch(), dilengkapi pencarian real-time, dark mode dengan penyimpanan localStorage, halaman detail kampus, validasi form kontak sisi klien, serta Progressive Web App (manifest.json, service worker sw.js, dan halaman fallback offline.html).',
    role: 'Frontend Developer (Kolaborasi)',
    year: 2026,
    featured: false,
    sortOrder: 7,
    repoUrl: 'https://github.com/kar1mmmm/University',
    liveUrl: 'https://university-blond-nine.vercel.app',
    thumbnailUrl: '/images/projects/university.webp',
    thumbnailAlt: 'Tangkapan layar portal direktori kampus PTN INFO',
    techStack: ['HTML5', 'CSS3', 'Vanilla JavaScript', 'PWA', 'Service Worker'],
    highlights: [
      'Render dinamis daftar PTN dari data.json dengan pencarian real-time',
      'Dukungan PWA penuh: manifest.json, Service Worker, dan offline.html',
      'Toggle dark mode persisten dan halaman detail multi-seksi tiap kampus',
      'Ter-deploy online di Vercel',
    ],
    images: [
      {
        url: '/images/projects/university.webp',
        alt: 'Tangkapan layar antarmuka portal PTN INFO',
        caption: 'Direktori kampus PTN Indonesia dengan dukungan mode offline PWA',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'simple-rsa-encryption',
    title: 'Simple RSA Encryption',
    categorySlug: 'backend-keamanan',
    shortDescription:
      'Program enkripsi teks Java menggunakan rumus matematika C = M^7 mod 26 yang dirancang berpasangan dengan modul dekripsi.',
    fullDescription:
      'Simple RSA Encryption (HamdiProgramCouple) adalah program Java untuk mempelajari logika dasar kriptografi asimetris. Program membaca plaintext dari pengguna, menyaring karakter selain huruf menjadi huruf kapital (A–Z), lalu mengenkripsi tiap karakter dengan rumus C = M^7 mod 26 menggunakan public key e=7 agar ciphertext dapat didekripsi kembali oleh aplikasi pasangan milik kolaborator.',
    role: 'Java Developer',
    year: 2026,
    featured: false,
    sortOrder: 8,
    repoUrl: 'https://github.com/kar1mmmm/Simple-RSA-Encryption',
    liveUrl: null,
    thumbnailUrl: '/images/projects/simple-rsa.webp',
    thumbnailAlt: 'Tangkapan layar kode Java Simple RSA Encryption',
    techStack: ['Java', 'Kriptografi RSA', 'Modular Arithmetic'],
    highlights: [
      'Implementasi proses enkripsi modular C = M^7 mod 26 di Java',
      'Normalisasi input otomatis ke rentang alfabet kapital A–Z',
      'Dirancang sinkron dengan repositori RSA Decryption Solver milik kolaborator',
    ],
    images: [
      {
        url: '/images/projects/simple-rsa.webp',
        alt: 'Tangkapan layar kode HamdiProgramCouple.java Simple RSA Encryption',
        caption: 'Proses filter karakter dan enkripsi modular berbasis Java',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'emoji-cipher',
    title: 'Emoji Cipher',
    categorySlug: 'backend-keamanan',
    shortDescription:
      'Aplikasi web untuk menyandikan teks menjadi deretan emoji, mendekripsi kembali ke teks, dan menyalin hasil ke clipboard.',
    fullDescription:
      'Emoji Cipher adalah web app ringan berbasis HTML, CSS, dan JavaScript yang mengonversi pesan teks biasa menjadi sandi berbasis karakter emoji dan mengembalikannya menjadi teks asli melalui proses dekripsi dua arah, dilengkapi fitur salin instan ke clipboard.',
    role: 'Web Developer',
    year: 2026,
    featured: false,
    sortOrder: 9,
    repoUrl: 'https://github.com/kar1mmmm/Emoji-Cipher',
    liveUrl: null,
    thumbnailUrl: '/images/projects/emoji-cipher.webp',
    thumbnailAlt: 'Tangkapan layar aplikasi web enkripsi dan dekripsi Emoji Cipher',
    techStack: ['HTML5', 'CSS3', 'JavaScript', 'Clipboard API'],
    highlights: [
      'Konversi dua arah: enkripsi teks ke emoji dan dekripsi emoji ke teks',
      'Tombol salin hasil langsung ke clipboard browser',
      'Struktur file statis ringkas tanpa dependensi eksternal',
    ],
    images: [
      {
        url: '/images/projects/emoji-cipher.webp',
        alt: 'Tangkapan layar antarmuka konversi sandi Emoji Cipher',
        caption: 'Enkripsi dan dekripsi substitusi teks berbasis web',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'body-mass-index',
    title: 'Body Mass Index Calculator',
    categorySlug: 'web-app',
    shortDescription:
      'Aplikasi web kalkulator Indeks Massa Tubuh (BMI) dengan klasifikasi kategori kesehatan otomatis sesuai standar WHO.',
    fullDescription:
      'Body Mass Index Calculator adalah aplikasi web interaktif yang membantu pengguna menghitung nilai Indeks Massa Tubuh dari input berat badan (kg) dan tinggi badan (cm), kemudian secara otomatis menampilkan angka BMI beserta kategori kesehatan berdasarkan klasifikasi standar WHO.',
    role: 'Frontend Developer',
    year: 2026,
    featured: false,
    sortOrder: 10,
    repoUrl: 'https://github.com/kar1mmmm/Body-Mass-Index',
    liveUrl: null,
    thumbnailUrl: '/images/projects/bmi-calculator.webp',
    thumbnailAlt: 'Tangkapan layar antarmuka web kalkulator BMI standar WHO',
    techStack: ['HTML5', 'CSS3', 'JavaScript'],
    highlights: [
      'Perhitungan otomatis Indeks Massa Tubuh dari input berat (kg) dan tinggi (cm)',
      'Klasifikasi status kesehatan mengikuti standar WHO',
      'Antarmuka web ringan dan langsung dapat digunakan di browser',
    ],
    images: [
      {
        url: '/images/projects/bmi-calculator.webp',
        alt: 'Tangkapan layar hasil hitung Kalkulator Body Mass Index',
        caption: 'Perhitungan dan klasifikasi kategori BMI standar WHO',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'prakpbo-c-2511532029',
    title: 'Praktikum Pemrograman Berorientasi Objek',
    categorySlug: 'akademik-komunitas',
    shortDescription:
      'Repositori praktikum PBO Kelas C Universitas Andalas berisi implementasi OOP menggunakan bahasa Java.',
    fullDescription:
      'Kumpulan kode latihan dan tugas praktikum mata kuliah Pemrograman Berorientasi Objek (Kelas C, NIM 2511532029) di Departemen Informatika Universitas Andalas. Mencakup penerapan prinsip OOP seperti kelas, objek, enkapsulasi, pewarisan, polimorfisme, dan abstraksi menggunakan Java.',
    role: 'Mahasiswa Informatika',
    year: 2026,
    featured: false,
    sortOrder: 11,
    repoUrl: 'https://github.com/kar1mmmm/PrakPBO_C_2511532029',
    liveUrl: null,
    thumbnailUrl: '/images/projects/java-oop.webp',
    thumbnailAlt: 'Tangkapan layar kode Java Praktikum PBO Kelas C',
    techStack: ['Java', 'OOP', 'Git'],
    highlights: [
      'Dokumentasi terstruktur praktikum PBO Semester 3 Universitas Andalas',
      'Penerapan enkapsulasi, pewarisan, antarmuka, dan polimorfisme di Java',
    ],
    images: [
      {
        url: '/images/projects/java-oop.webp',
        alt: 'Tangkapan layar file Main.java Praktikum PBO',
        caption: 'Implementasi paradigma Pemrograman Berorientasi Objek di Java',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'praksd2026-a-2511532029',
    title: 'Praktikum Struktur Data 2026',
    categorySlug: 'akademik-komunitas',
    shortDescription:
      'Repositori praktikum Struktur Data Kelas A Universitas Andalas berisi implementasi struktur data fundamental di Java.',
    fullDescription:
      'Arsip kode praktikum mata kuliah Struktur Data (Kelas A, NIM 2511532029) di Universitas Andalas. Berisi implementasi dan latihan struktur data inti serta operasi manipulasi data menggunakan bahasa pemrograman Java.',
    role: 'Mahasiswa Informatika',
    year: 2026,
    featured: false,
    sortOrder: 12,
    repoUrl: 'https://github.com/kar1mmmm/PrakSD2026_A_2511532029',
    liveUrl: null,
    thumbnailUrl: '/images/projects/java-ds.webp',
    thumbnailAlt: 'Tangkapan layar kode Java Praktikum Struktur Data',
    techStack: ['Java', 'Struktur Data', 'Algoritma'],
    highlights: [
      'Implementasi struktur data dasar dalam bahasa Java untuk praktikum Kelas A',
      'Melatih analisis kompleksitas dan kerapian penulisan kode akademik',
    ],
    images: [
      {
        url: '/images/projects/java-ds.webp',
        alt: 'Tangkapan layar kode Single Linked List Praktikum Struktur Data 2026',
        caption: 'Latihan dan implementasi struktur data berbasis Java',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: '2025-prakalpro-c-2511532029',
    title: 'Praktikum Algoritma & Pemrograman',
    categorySlug: 'akademik-komunitas',
    shortDescription:
      'Arsip tugas dan latihan praktikum Algoritma & Pemrograman Kelas C angkatan 2025 Universitas Andalas.',
    fullDescription:
      'Repositori praktikum Algoritma dan Pemrograman (Kelas C, NIM 2511532029) yang mendokumentasikan fondasi logika pemrograman, percabangan, perulangan, fungsi, dan pemecahan masalah algoritmik menggunakan Java pada awal perkuliahan S1 Informatika.',
    role: 'Mahasiswa Informatika',
    year: 2025,
    featured: false,
    sortOrder: 13,
    repoUrl: 'https://github.com/kar1mmmm/2025_prakalpro_C_2511532029',
    liveUrl: null,
    thumbnailUrl: '/images/projects/java-alpro.webp',
    thumbnailAlt: 'Tangkapan layar kode Java Praktikum Algoritma dan Pemrograman',
    techStack: ['Java', 'Algoritma Dasar', 'Logika Pemrograman'],
    highlights: [
      'Dokumentasi progres pembelajaran pemrograman dasar semester awal',
      'Penerapan alur kontrol, modularisasi fungsi, dan array di Java',
    ],
    images: [
      {
        url: '/images/projects/java-alpro.webp',
        alt: 'Tangkapan layar kode nested loop Praktikum Algoritma dan Pemrograman',
        caption: 'Fondasi logika pemrograman Java semester awal',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'tugas-frontend',
    title: 'Proyek Frontend Metro Institute S2',
    categorySlug: 'akademik-komunitas',
    shortDescription:
      'Repositori proyek bertahap kelas Frontend Metro Institute Season 2 dengan alur kerja Git branching dan Pull Request.',
    fullDescription:
      'Repositori kerja pada kelas Frontend Metro Institute Season 2 yang melatih pengembangan bertahap mulai dari perancangan struktur data dan fungsi logika (data.js, logika.js), halaman web, hingga aplikasi React dengan disiplin workflow Git branch dan Pull Request.',
    role: 'Peserta Kelas Frontend',
    year: 2026,
    featured: false,
    sortOrder: 14,
    repoUrl: 'https://github.com/kar1mmmm/tugas_frontend',
    liveUrl: null,
    thumbnailUrl: '/images/projects/metro-frontend.webp',
    thumbnailAlt: 'Tangkapan layar kode JavaScript kelas Frontend Metro Institute Season 2',
    techStack: ['JavaScript', 'HTML5', 'Git Branching', 'Pull Request'],
    highlights: [
      'Alur kerja kolaboratif menggunakan branch per tugas dan Pull Request',
      'Pemisahan struktur data dan logika aplikasi sebelum implementasi UI',
    ],
    images: [
      {
        url: '/images/projects/metro-frontend.webp',
        alt: 'Tangkapan layar struktur file dan logika.js Metro Institute S2',
        caption: 'Pengembangan frontend bertahap dengan disiplin Git workflow',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'tugas2-neo-telemetri',
    title: 'Tugas 2 UKM Neo Telemetri (React)',
    categorySlug: 'akademik-komunitas',
    shortDescription:
      'Latihan pengembangan komponen antarmuka modern menggunakan React 19 dan Vite di UKM Neo Telemetri Unand.',
    fullDescription:
      'Repositori tugas tahap kedua pada program pelatihan Frontend Web Programming UKM Neo Telemetri Universitas Andalas. Menggunakan React 19 dan Vite untuk mempraktikkan komponen modular, state, dan tooling linting modern.',
    role: 'Peserta Pelatihan Frontend',
    year: 2026,
    featured: false,
    sortOrder: 15,
    repoUrl: 'https://github.com/kar1mmmm/Tugas2-Neo-Telemetri',
    liveUrl: null,
    thumbnailUrl: '/images/projects/neo-react.webp',
    thumbnailAlt: 'Tangkapan layar aplikasi Task Manager React 19 UKM Neo Telemetri',
    techStack: ['React 19', 'Vite', 'JavaScript', 'ESLint'],
    highlights: [
      'Transisi dari HTML/CSS statis ke pengembangan berbasis komponen React',
      'Konfigurasi proyek modern dengan Vite dan ESLint',
    ],
    images: [
      {
        url: '/images/projects/neo-react.webp',
        alt: 'Tangkapan layar aplikasi React 19 Task Manager UKM Neo Telemetri',
        caption: 'Eksplorasi komponen React dan tooling Vite',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'tugas-neo-telemetri',
    title: 'Tugas 1 UKM Neo Telemetri (CSS)',
    categorySlug: 'akademik-komunitas',
    shortDescription:
      'Tugas dasar tata letak dan styling antarmuka web pada pelatihan Frontend UKM Neo Telemetri Universitas Andalas.',
    fullDescription:
      'Repositori tugas awal pelatihan Frontend Web Programming UKM Neo Telemetri Universitas Andalas yang berfokus pada struktur HTML semantik serta penerapan CSS untuk tata letak dan tampilan halaman web.',
    role: 'Peserta Pelatihan Frontend',
    year: 2026,
    featured: false,
    sortOrder: 16,
    repoUrl: 'https://github.com/kar1mmmm/Tugas-Neo-Telemetri',
    liveUrl: null,
    thumbnailUrl: '/images/projects/neo-css.webp',
    thumbnailAlt: 'Tangkapan layar halaman web HTML dan CSS UKM Neo Telemetri',
    techStack: ['HTML5', 'CSS3'],
    highlights: [
      'Fondasi layouting dan styling halaman web di UKM Neo Telemetri Unand',
      'Langkah awal sebelum masuk ke React dan proyek Capstone ResepKuliner',
    ],
    images: [
      {
        url: '/images/projects/neo-css.webp',
        alt: 'Tangkapan layar latihan interaktif HTML dan CSS UKM Neo Telemetri',
        caption: 'Implementasi dasar struktur HTML dan styling CSS',
        sortOrder: 1,
      },
    ],
  },
];

async function main() {
  console.log('Memulai proses seeding database portofolio...');

  const categoryMap = new Map();
  for (const cat of categories) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, sortOrder: cat.sortOrder },
      create: cat,
    });
    categoryMap.set(saved.slug, saved.id);
  }

  for (const item of projects) {
    const { categorySlug, images, ...projectFields } = item;
    const categoryId = categoryMap.get(categorySlug);
    if (!categoryId) {
      throw new Error(`Kategori tidak ditemukan untuk slug: ${categorySlug}`);
    }

    const savedProject = await prisma.project.upsert({
      where: { slug: projectFields.slug },
      update: {
        ...projectFields,
        categoryId,
      },
      create: {
        ...projectFields,
        categoryId,
      },
    });

    await prisma.projectImage.deleteMany({
      where: { projectId: savedProject.id },
    });

    if (images && images.length > 0) {
      await prisma.projectImage.createMany({
        data: images.map((img) => ({
          projectId: savedProject.id,
          url: img.url,
          alt: img.alt,
          caption: img.caption ?? null,
          sortOrder: img.sortOrder ?? 0,
        })),
      });
    }
  }

  for (const key of SITE_SECTION_KEYS) {
    const existing = await prisma.siteSection.findUnique({
      where: { key },
      select: { key: true, data: true },
    });

    if (!existing) {
      await prisma.siteSection.create({
        data: {
          key,
          data: defaultSiteContent[key],
        },
      });
    } else if (JSON.stringify(existing.data).includes(String.fromCharCode(0x2014))) {
      await prisma.siteSection.update({
        where: { key },
        data: { data: stripEmDashDeep(existing.data) },
      });
    }
  }

  const adminUsername = process.env.CMS_ADMIN_USERNAME?.trim();
  const adminPassword = process.env.CMS_ADMIN_PASSWORD;
  const adminDisplayName = process.env.CMS_ADMIN_DISPLAY_NAME?.trim() || adminUsername;

  if (adminUsername && adminPassword) {
    validateAdminCredentials({ username: adminUsername, password: adminPassword });
    const passwordHash = await hashPassword(adminPassword);
    await prisma.adminUser.upsert({
      where: { username: adminUsername },
      update: { passwordHash, displayName: adminDisplayName },
      create: { username: adminUsername, passwordHash, displayName: adminDisplayName },
    });
    console.log(`Admin CMS "${adminUsername}" berhasil disinkronkan.`);
  } else {
    console.log(
      'Catatan: CMS_ADMIN_USERNAME / CMS_ADMIN_PASSWORD belum diset di .env. Jalankan "npm run create-admin" atau isi di .env lalu jalankan ulang seed untuk membuat akun admin CMS.'
    );
  }

  console.log(
    `Seeding selesai: ${categories.length} kategori, ${projects.length} proyek, dan ${SITE_SECTION_KEYS.length} seksi konten CMS tersimpan.`
  );
}

main()
  .catch((error) => {
    console.error('Gagal melakukan seeding:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
