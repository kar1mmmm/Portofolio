# Naskah Video Presentasi — Website Portofolio & Custom JS CMS

- **Mata Kuliah:** Desain Web  
- **Dosen Pengampu:** Nurfiah, S.ST., M.Kom.  
- **Mahasiswa:** Abdul Karim Algazali (NIM: 2511532029)  
- **Program Studi:** S1 Informatika, Fakultas Teknologi Informasi, Universitas Andalas  
- **Durasi Target:** ± 9–10 menit  

---

## Persiapan Sebelum Tekan Record

- Siapkan 2 jendela utama:
  1. **Browser** (buka `https://karim.biz.id` — atau `http://localhost:5173` jika merekam di lokal)
  2. **VS Code** (perbesar zoom editor dengan `Ctrl + +` agar kode terbaca jelas)
- Siapkan 1 tab tambahan untuk `admin.html` dalam kondisi belum login (untuk demo alur login langsung).
- Tutup tab lain yang tidak relevan agar tampilan rekaman rapi dan fokus.

---

## [00:00 – 00:40] Bagian 1 — Pembukaan

**[AKSI LAYAR: Tampilkan halaman utama `index.html` di browser.]**

> "Assalamu'alaikum warahmatullahi wabarakatuh. Perkenalkan, saya **Abdul Karim Algazali**, NIM **2511532029**, mahasiswa S1 Informatika Universitas Andalas.
>
> Pada video ini, saya akan mempresentasikan tugas Project Ujian Akhir mata kuliah **Desain Web** yang diampu oleh Ibu **Nurfiah, S.ST., M.Kom.**
>
> Website portofolio ini saya bangun menggunakan **Bootstrap 5** dan **React** di atas arsitektur **Vite Multi-Page** dengan 4 halaman utama yang konsisten, terhubung ke backend **Node.js, Express 5, Prisma ORM, dan MariaDB**. Selain itu, sebagai pengganti integrasi WordPress, saya juga membangun **Custom CMS berbasis JavaScript** sendiri yang sudah di-deploy di VPS dan domain **`karim.biz.id`**."

---

## [00:40 – 02:00] Bagian 2 — Demo Halaman Utama (`index.html`)

**[AKSI LAYAR: Arahkan kursor ke Navbar, klik tombol Light/Dark mode, lalu scroll perlahan dari Hero ke Footer.]**

> "Kita mulai dari halaman utama, **`index.html`**.
>
> Di bagian paling atas terdapat **Navbar `fixed-top`** yang tetap menempel saat di-scroll, berisi logo monogram di kiri, 4 menu navigasi (*Home, About, Portfolio, Contact*), dan tombol **Light/Dark Mode** lengkap dengan komponen **Tooltip**.
>
> Di bawahnya ada **Hero Section** dengan latar gradien halus, heading nama dan peran saya, tagline, **3 tombol Call-to-Action** menuju Portofolio, Kontak, dan GitHub, serta ringkasan statistik proyek yang diambil dinamis dari database.

**[AKSI LAYAR: Scroll ke bagian Bidang Fokus, arahkan kursor ke kartu untuk menunjukkan efek hover.]**

> Selanjutnya adalah **Features/Focus Grid** menggunakan sistem grid Bootstrap 4 kolom di desktop (`col-lg-3`), berisi komponen **Card**, **Bootstrap Icons**, dan efek hover halus.

**[AKSI LAYAR: Scroll ke Carousel Proyek Unggulan, klik tombol Next, Prev, dan salah satu indikator.]**

> Di bagian sorotan karya, saya menggunakan komponen **Bootstrap Carousel** berisi 5 proyek unggulan dengan tombol navigasi *prev/next*, indikator slide, dan *auto-play*.

**[AKSI LAYAR: Scroll ke bawah hingga Footer.]**

> Terakhir ada **Footer** yang konsisten di seluruh halaman, berisi profil singkat, *quick links*, ikon media sosial, copyright, serta tautan menuju halaman **CMS Admin**."

---

## [02:00 – 03:00] Bagian 3 — Demo Halaman About (`about.html`)

**[AKSI LAYAR: Klik menu `About`, tunjukkan Breadcrumb, Personal Info, klik item Accordion, lalu arahkan kursor ke ikon info di Skills.]**

> "Sekarang kita masuk ke halaman **`about.html`**.
>
> Di bawah navbar langsung terlihat komponen **Breadcrumb** (`Home > About`) sebagai penanda lokasi halaman.
>
> Bagian **Personal Info** menampilkan foto/identitas profil, ringkasan latar belakang, **Visi & Misi**, serta tautan media sosial.

**[AKSI LAYAR: Klik Accordion Pengalaman dan Pencapaian agar terlihat membuka dan menutup.]**

> Di bagian rekam jejak, saya memakai komponen **Bootstrap Accordion** yang memuat tiga lini masa: **Pendidikan** di Universitas Andalas, **Pengalaman & Pelatihan**, serta **Pencapaian**.

**[AKSI LAYAR: Scroll ke bagian Skills, hover/klik salah satu ikon `i` di sebelah nama skill.]**

> Bagian **Keahlian & Teknologi** menggunakan komponen **Progress Bar** yang dikelompokkan per bidang. Jika kita arahkan kursor atau fokus keyboard ke ikon informasi di sebelah tiap teknologi, akan muncul **Tooltip** yang menjelaskan konteks proyek nyata dari skill tersebut."

---

## [03:00 – 04:05] Bagian 4 — Demo Halaman Portofolio (`portofolio.html`)

**[AKSI LAYAR: Klik menu `Portfolio`, klik beberapa Tab kategori, klik 1 kartu proyek untuk membuka Modal, klik panah Carousel di modal jika ada, lalu klik `Salin Tautan`.]**

> "Berikutnya halaman **`portofolio.html`**.
>
> Di sini ditampilkan **17 proyek nyata** dari repositori GitHub saya menggunakan **Grid System** responsif (`col-12 col-md-6 col-lg-4`). Setiap kartu memakai komponen **Card** berisi gambar thumbnail, **Badge** kategori, tahun, deskripsi singkat, dan daftar teknologi.

**[AKSI LAYAR: Klik tab `Backend & Keamanan`, lalu `Web Application`, lalu kembali ke `Semua`.]**

> Untuk penyaringan, saya menggunakan komponen **Tabs** berbasis kategori yang datanya langsung berasal dari database.

**[AKSI LAYAR: Klik kartu `CoralLink` atau `NexusCore API`, tunjukkan isi Modal, klik `Salin Tautan` agar Toast muncul, lalu klik `Tutup`.]**

> Saat kartu diklik, terbuka komponen **Modal Detail** yang menampilkan carousel gambar, peran, deskripsi lengkap, poin teknis, tautan GitHub, dan demo live. Jika saya klik tombol **Salin Tautan**, akan muncul notifikasi **Bootstrap Toast** di sudut kanan bawah."

---

## [04:05 – 05:15] Bagian 5 — Demo Halaman Kontak (`kontak.html`) & Uji Responsif

**[AKSI LAYAR: Klik menu `Contact`, isi email salah untuk memperlihatkan validasi merah + tombol Submit masih `disabled`, lalu lengkapi semua field + centang checkbox, klik `Kirim Pesan`.]**

> "Selanjutnya halaman **`kontak.html`**.
>
> Di sisi kiri ada **Contact Form** dengan input lengkap: Nama, Email, Nomor Telepon, dropdown Subject, textarea Pesan, dan checkbox *'I agree to terms and conditions'*.
>
> Bisa dilihat, selama input belum lengkap atau formatnya salah—seperti email yang belum valid—muncul pesan **invalid feedback** berwarna merah, dan tombol **Kirim Pesan** otomatis dalam status **`disabled`**.

**[AKSI LAYAR: Lengkapi semua field dengan benar, centang checkbox, lalu klik `Kirim Pesan`.]**

> Setelah seluruh kolom valid dan checkbox dicentang, indikator berubah hijau, tombol Submit aktif, dan ketika dikirim, data langsung disimpan ke database MySQL melalui API, lalu memunculkan **Alert Success** dan **Toast** konfirmasi. Di sebelah kanan juga tersedia informasi kontak lengkap dan **Google Maps embed** kampus Universitas Andalas.

**[AKSI LAYAR: Tekan `F12`, aktifkan mode Mobile `360px`, klik tombol hamburger Navbar, scroll singkat, lalu ubah ke Tablet `768px` dan tutup DevTools.]**

> Untuk memastikan responsivitas, saat dibuka di ukuran **mobile 360 piksel** maupun **tablet 768 piksel**, Navbar otomatis berubah menjadi menu *collapse*, kolom tersusun vertikal dengan rapi, tidak ada elemen yang tumpang tindih, dan tidak ada *horizontal scroll*."

---

## [05:15 – 06:50] Bagian 6 — Demo Custom CMS Full-JS (`admin.html`)

**[AKSI LAYAR: Buka `admin.html` (atau klik `CMS Admin` di Footer), login dengan akun admin.]**

> "Sekarang saya tunjukkan bagian **integrasi CMS** yang saya bangun penuh menggunakan JavaScript di **`admin.html`**.
>
> Halaman ini diproteksi autentikasi admin berbasis **cookie `HttpOnly`** dan token **CSRF**. Setelah login, muncul dashboard **Ringkasan** yang menampilkan jumlah proyek, kategori, dan pesan masuk secara real-time dari MariaDB.

**[AKSI LAYAR: Klik tab `Proyek`, tunjukkan daftar proyek; klik tab `Profil & Fokus`, ubah sedikit teks tagline atau klik `Skills`, ubah sedikit lalu klik `Simpan`, kemudian pindah ke tab halaman publik dan refresh.]**

> Di sini admin bisa menambah, mengedit, dan menghapus **Proyek** serta **Kategori**, hingga mengubah teks **Profil, Bidang Fokus, Timeline, dan Skills** tanpa menyentuh kode sama sekali. Sebagai contoh, saat saya perbarui data di sini lalu saya refresh halaman publik, perubahannya langsung tampil dari database.

**[AKSI LAYAR: Klik menu `Pesan Masuk`, tunjukkan pesan yang baru dikirim dari `kontak.html`, klik `Tandai Sudah Dibaca`.]**

> Terakhir, di menu **Pesan Masuk**, pesan yang baru saja kita kirim lewat formulir `kontak.html` langsung muncul di sini dan dapat ditandai sudah dibaca atau dihapus."

---

## [06:50 – 09:30] Bagian 7 — Penjelasan Source Code

**[AKSI LAYAR: Pindah ke VS Code, buka explorer folder proyek.]**

> "Sekarang kita lihat sekilas struktur **source code**-nya.
>
> Di sisi frontend (`frontend/`), terdapat 4 file HTML wajib: **`index.html`**, **`about.html`**, **`portofolio.html`**, dan **`kontak.html`**, ditambah **`admin.html`** untuk CMS, folder **`public/images/`** untuk seluruh aset gambar, **`css/custom.css`**, dan **`README.txt`** di root proyek.

**[AKSI LAYAR: Buka `frontend/css/custom.css` bagian atas (`:root` dan `[data-bs-theme='dark']`).]**

> Pada **`css/custom.css`**, saya mendefinisikan token desain menggunakan CSS variables—mulai dari warna permukaan, aksen, spasi kelipatan 4px, radius, hingga tipografi—serta melakukan override variabel Bootstrap (`--bs-*`) untuk mendukung **Light Mode** dan **Dark Mode**.

**[AKSI LAYAR: Buka cepat file komponen: `Layout.jsx`, `HighlightCarousel.jsx` / `JourneyAccordion.jsx`, `ProjectModal.jsx`, dan `ContactForm.jsx`.]**

> Untuk menjaga konsistensi navigasi dan footer di semua halaman, seluruh halaman dibungkus dalam **`Layout.jsx`** yang memuat **`SiteNavbar`**, **`PageBreadcrumb`**, **`SiteFooter`**, dan **`SiteContentProvider`** untuk mengambil konten live dari API CMS (dengan fallback otomatis ke `siteData.js` apabila server API sedang offline).
>
> Pada komponen-komponen UI, seluruh layout memakai grid Bootstrap **`Container`, `Row`, dan `Col`**, serta komponen **`react-bootstrap`** seperti **`Carousel`**, **`Accordion`**, **`ProgressBar`**, **`OverlayTrigger` + `Tooltip`**, **`Nav` tabs**, **`Modal`**, **`Badge`**, **`Toast`**, dan **`Alert`**. Khusus di **`ContactForm.jsx`**, validasi dijalankan secara real-time untuk mengontrol status *disabled* pada tombol submit serta menyertakan field *honeypot* tersembunyi untuk menahan bot spam.

**[AKSI LAYAR: Buka `backend/prisma/schema.prisma`, lalu `backend/src/app.js` dan `backend/src/routes/admin.routes.js`.]**

> Di sisi backend (`backend/`), skema database didefinisikan lewat **Prisma ORM** di **`schema.prisma`** dengan 6 tabel: `Category`, `Project`, `ProjectImage`, `ContactMessage`, `AdminUser`, dan `SiteSection`.
>
> Pada **`app.js`**, server Express menerapkan lapisan keamanan standar: header **`helmet`**, **CORS allowlist** ketat, **rate limiting** global, rate limit khusus kontak dan login, validasi input **Zod `.strict()`**, hashing password **`scrypt`**, sesi JWT di cookie **`HttpOnly`**, proteksi **`X-CSRF-Token`** di seluruh endpoint mutasi admin, serta satu **Global Error Handler** terpusat."

---

## [09:30 – 09:50] Bagian 8 — Penutup

**[AKSI LAYAR: Kembali ke tampilan live `karim.biz.id` di browser.]**

> "Demikian presentasi website portofolio beserta Custom JS CMS yang telah saya bangun dan deploy di **`karim.biz.id`**. Seluruh komponen wajib Bootstrap 5, responsivitas lintas perangkat, validasi form, pengelolaan konten dinamis, dan deployment telah berjalan dengan baik.
>
> Terima kasih atas perhatiannya. Wassalamu'alaikum warahmatullahi wabarakatuh."

---

## Catatan Tambahan Sebelum Rekam

- Pastikan DNS `karim.biz.id` sudah mengarah ke `103.87.67.115` dan SSL HTTPS aktif (`sudo certbot --nginx -d karim.biz.id -d www.karim.biz.id`) agar address bar di video langsung tampil `https://karim.biz.id`.
- Ganti password admin CMS produksi via `npm run create-admin` di VPS sebelum atau sesudah rekaman jika mengetik password saat demo.
