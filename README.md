<div align="center">

# Website Portofolio & Custom JS CMS — Abdul Karim Algazali

**Tugas Project Ujian Akhir Mata Kuliah Desain Web**  
S1 Informatika, Fakultas Teknologi Informasi, Universitas Andalas

<p>
  <a href="https://skillicons.dev">
    <img src="https://skillicons.dev/icons?i=html,css,js,react,bootstrap,vite,nodejs,express,prisma,mysql" alt="Tech Stack Icons" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19.1-61DAFB?style=for-the-badge&logo=react&logoColor=000000" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-6.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white" alt="Bootstrap 5" />
  <img src="https://img.shields.io/badge/Node.js-ESM-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-5.1-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/Prisma-6.19-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma ORM" />
  <img src="https://img.shields.io/badge/MySQL-MariaDB-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL / MariaDB" />
  <img src="https://img.shields.io/badge/Zod-4.6-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" />
</p>

</div>

---

## Informasi Akademik

| Keterangan | Detail |
|---|---|
| **Mahasiswa** | Abdul Karim Algazali (`NIM: 2511532029`) |
| **Dosen Pengampu** | Nurfiah, S.ST., M.Kom. |
| **Program Studi** | S1 Informatika — Universitas Andalas |
| **GitHub** | [@kar1mmmm](https://github.com/kar1mmmm) |

---

## Ringkasan Proyek

Website portofolio responsif dan Custom JS CMS yang dibangun dengan **Bootstrap 5** (`react-bootstrap` + `bootstrap-icons`) di atas arsitektur **Vite Multi-Page + React**, terhubung ke REST API backend **Node.js, Express 5, Prisma ORM, dan MySQL/MariaDB**.

Sistem tampilan mendukung **Light & Dark Mode** (`data-bs-theme`) berbasis CSS Custom Properties di `frontend/css/custom.css` serta micro-interaction halus menggunakan `motion`. Apabila backend belum aktif, halaman publik tetap berjalan menggunakan data cadangan lokal (`frontend/src/data/fallbackProjects.js`) disertai pemberitahuan di antarmuka.

---

## Tech Stack

### Frontend
| Teknologi | Versi / Peran |
|---|---|
| ![React](https://img.shields.io/badge/React-19.1-61DAFB?style=flat-square&logo=react&logoColor=000000) | UI library berbasis komponen (Multi-Page Entry Points) |
| ![Vite](https://img.shields.io/badge/Vite-6.3-646CFF?style=flat-square&logo=vite&logoColor=white) | Bundler multi-page (`index`, `about`, `portofolio`, `kontak`, `admin`) |
| ![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=flat-square&logo=bootstrap&logoColor=white) | Grid system (`Container/Row/Col`), utilitas, & komponen via `react-bootstrap` (`2.10`) |
| ![Bootstrap Icons](https://img.shields.io/badge/Bootstrap_Icons-1.11-7952B3?style=flat-square&logo=bootstrap&logoColor=white) | Set ikon SVG konsisten di seluruh halaman |
| ![Motion](https://img.shields.io/badge/Motion-15.0-FFF312?style=flat-square&logo=framer&logoColor=000000) | Micro-interaction & transisi dengan dukungan `prefers-reduced-motion` |
| ![CSS3](https://img.shields.io/badge/CSS_Variables-Custom_Tokens-1572B6?style=flat-square&logo=css3&logoColor=white) | Kustomisasi tema Light/Dark (`frontend/css/custom.css`) |

### Backend, Database & Keamanan
| Teknologi | Versi / Peran |
|---|---|
| ![Node.js](https://img.shields.io/badge/Node.js-ES_Modules-339933?style=flat-square&logo=nodedotjs&logoColor=white) | Runtime server REST API & test runner (`node --test`) |
| ![Express](https://img.shields.io/badge/Express-5.1-000000?style=flat-square&logo=express&logoColor=white) | Framework HTTP modular (routes, controllers, services, global error handler) |
| ![Prisma](https://img.shields.io/badge/Prisma_ORM-6.19-2D3748?style=flat-square&logo=prisma&logoColor=white) | Schema, migrasi, seeding, dan query terparameterisasi |
| ![MySQL](https://img.shields.io/badge/MySQL-MariaDB-4479A1?style=flat-square&logo=mysql&logoColor=white) | Penyimpanan proyek, kategori, konten CMS, admin, & pesan kontak |
| ![Zod](https://img.shields.io/badge/Zod-4.6-3E67B1?style=flat-square&logo=zod&logoColor=white) | Validasi ketat `.strict()` untuk `body`, `query`, `params`, dan env |
| ![Helmet](https://img.shields.io/badge/Helmet-8.1-000000?style=flat-square&logo=helmet&logoColor=white) | Security HTTP headers, `cors` allowlist, `express-rate-limit`, cookie `HttpOnly` + CSRF |
| ![Supertest](https://img.shields.io/badge/Supertest-7.1-222222?style=flat-square&logo=testinglibrary&logoColor=white) | Pengujian otomatis endpoint publik, keamanan, & CMS |

---

## Struktur Halaman & Direktori

```text
FinalPorto/
├── README.txt                     # Ringkasan & petunjuk proyek (syarat pengumpulan)
├── README.md                      # Dokumentasi utama repositori
├── frontend/
│   ├── index.html                 # Halaman Utama (Navbar fixed-top, Hero, Focus Grid, Carousel, Footer)
│   ├── about.html                 # Halaman Tentang (Breadcrumb, Profil & Visi/Misi, Accordion Timeline, Skills Progress + Tooltip)
│   ├── portofolio.html            # Halaman Portofolio (Breadcrumb, Tabs Filter Kategori, Grid 17 Proyek, Modal Detail, Toast)
│   ├── kontak.html                # Halaman Kontak (Breadcrumb, Form tervalidasi real-time, Alert, Toast, Info Kontak & Google Maps)
│   ├── admin.html                 # Dashboard Custom JS CMS (Proyek, Kategori, Profil/Fokus, Timeline, Skills, Kotak Masuk)
│   ├── css/custom.css             # Override Bootstrap & token Light/Dark mode
│   ├── public/images/             # Aset gambar (favicon, profil, & cover proyek)
│   └── src/                       # Entry points, komponen React, pages, API client, & data fallback
└── backend/
    ├── prisma/                    # schema.prisma, migrations, & seed.js
    ├── scripts/                   # Script pembuatan akun admin (create-admin.js)
    ├── src/                       # config, middleware, schemas, routes, controllers, services, utils
    └── tests/                     # Pengujian API & CMS (api.test.js, cms.test.js)
```

---

## Cara Menjalankan di Lokal

### 1. Backend (Express + Prisma + MySQL)

1. Pastikan server MySQL/MariaDB lokal berjalan dan buat database:
   ```sql
   CREATE DATABASE finalporto_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Masuk ke folder `backend` dan siapkan file environment:
   ```bash
   cd backend
   copy .env.example .env
   ```
   Sesuaikan `DATABASE_URL` serta isi `JWT_SECRET` (minimal 32 karakter) di `backend/.env`.
3. Instal dependensi, jalankan migrasi, isi data awal, buat akun admin CMS, lalu jalankan server:
   ```bash
   npm install
   npx prisma migrate deploy
   npm run seed
   npm run create-admin
   npm start
   ```
   Server berjalan di `http://localhost:4000` (cek via `GET /api/health`).
4. Jalankan pengujian otomatis:
   ```bash
   npm test
   ```

### 2. Frontend (Vite Multi-Page + React + Bootstrap 5)

1. Masuk ke folder `frontend` dan siapkan file environment:
   ```bash
   cd frontend
   copy .env.example .env
   ```
2. Instal dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
3. Buka di browser:
   - Website utama: `http://localhost:5173`
   - Dashboard CMS Admin: `http://localhost:5173/admin.html`
4. Build & preview produksi:
   ```bash
   npm run build
   npm run preview
   ```
