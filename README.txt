================================================================================
WEBSITE PORTOFOLIO — ABDUL KARIM ALGAZALI
Tugas Project Ujian Akhir Mata Kuliah Desain Web
Dosen Pengampu : Nurfiah, S.ST., M.Kom.
Mahasiswa      : Abdul Karim Algazali (NIM: 2511532029)
Program Studi  : S1 Informatika, Fakultas Teknologi Informasi, Universitas Andalas
GitHub         : https://github.com/kar1mmmm
================================================================================

1. RINGKASAN WEBSITE
Website portofolio profesional dan responsif yang dibangun menggunakan Bootstrap 5
dan react-bootstrap di atas arsitektur Vite Multi-Page + React (JavaScript),
terhubung ke REST API backend berbasis Node.js, Express 5, Prisma ORM, dan MySQL.
Sistem desain mengacu pada prinsip Fluent 2 dengan palet Fluent Slate Blue dan
dukungan Light + Dark mode toggle.

2. STRUKTUR HALAMAN & FILE UTAMA
- frontend/index.html        : Halaman Utama (Navbar fixed-top, Hero, Features Grid
                               4 kolom, Highlight Carousel 4 proyek unggulan, Footer)
- frontend/about.html        : Halaman Tentang (Breadcrumb, Personal Info + Visi/Misi,
                               Accordion/Timeline Pendidikan–Pengalaman–Pencapaian,
                               Skills dengan Progress Bar & Tooltip)
- frontend/portofolio.html   : Halaman Portofolio (Breadcrumb, Tabs Filter Kategori,
                               Grid 16 proyek nyata dari GitHub @kar1mmmm dengan Badge,
                               Modal Detail lengkap, Toast notifikasi)
- frontend/kontak.html       : Halaman Kontak (Breadcrumb, Form tervalidasi client-side
                               & server-side, tombol Submit disabled hingga valid,
                               Alert Success/Error/Warning, Toast, Informasi Kontak,
                               dan Google Maps embed Universitas Andalas)
- frontend/admin.html        : Dashboard Custom CMS Full-JS (Login admin HttpOnly +
                               CSRF, kelola Proyek, Kategori, Profil & Bidang Fokus,
                               Timeline Pendidikan/Pengalaman/Pencapaian, Skills,
                               serta Kotak Masuk Pesan Kontak)
- frontend/css/custom.css    : Kustomisasi desain berbasis CSS variables (--bs-* &
                               token warna/spasi/tipografi Light & Dark mode)
- frontend/public/images/    : Aset gambar (favicon, profil, dan 16 cover SVG proyek)
- backend/                   : REST API Express + Prisma ORM + MySQL dengan Helmet,
                               CORS allowlist, Zod .strict(), Rate Limiting, Honeypot,
                               dan Global Error Handler
- docs/                      : Dokumentasi PLAN.md, CONTENT.md, DESIGN.md, API.md,
                               SECURITY.md, dan TODO-KONTEN.md

3. CARA MENJALANKAN DI LOKAL

A. Backend (API + MySQL)
   1. Pastikan server MySQL lokal berjalan dan buat database:
      CREATE DATABASE finalporto_db;
   2. Masuk ke folder backend dan salin konfigurasi environment:
      cd backend
      copy .env.example .env   (isi DATABASE_URL dan JWT_SECRET minimal 32 karakter)
   3. Instal dependensi, jalankan migrasi, seed data & CMS, buat akun admin, lalu jalankan server:
      npm install
      npx prisma migrate deploy
      npm run seed
      npm run create-admin
      npm start
   4. Server berjalan di http://localhost:4000 (uji via GET /api/health).
   5. Jalankan pengujian otomatis keamanan, endpoint & CMS:
      npm test

B. Frontend (Vite Multi-Page + React + Bootstrap 5)
   1. Masuk ke folder frontend dan salin konfigurasi environment:
      cd frontend
      copy .env.example .env
   2. Instal dependensi dan jalankan server pengembangan:
      npm install
      npm run dev
   3. Buka di browser: http://localhost:5173 (Dashboard CMS: http://localhost:5173/admin.html)
   4. Build produksi:
      npm run build
      npm run preview

Catatan: Apabila server backend belum dijalankan, halaman Home dan Portofolio tetap
menampilkan data cadangan lokal (16 repositori asli) disertai pemberitahuan ramah
sehingga tampilan tetap dapat didemonstrasikan tanpa error.
