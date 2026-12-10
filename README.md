# 🎫 IT Helpdesk Ticketing System

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat-square&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-18%2B-61DAFB?style=flat-square&logo=react&logoColor=black)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-010101?style=flat-square&logo=socket.io&logoColor=white)

Aplikasi web manajemen layanan dukungan teknis (*IT Helpdesk Ticketing System*) internal berbasis **REST API** dan **WebSocket (Socket.IO)**. Sistem ini memfasilitasi **Employee** untuk mendaftar akun, membuat tiket kendala teknis beserta lampiran bukti, dan berdiskusi secara langsung, sekaligus memudahkan **Admin** untuk memantau statistik dashboard, mengelola kategori kendala, memperbarui status tiket, dan menerima notifikasi *real-time* tanpa perlu me-refresh halaman.

---

## 📋 Daftar Isi

1. [Fitur Utama](#-fitur-utama)
2. [Tech Stack](#-tech-stack)
3. [Struktur Folder](#-struktur-folder)
4. [Cara Install & Run Lokal](#-cara-install--run-lokal)
5. [Instruksi Demo Real-Time (2 Browser)](#-instruksi-demo-real-time-2-browser)
6. [Screenshot UI Utama](#-screenshot-ui-utama)
7. [Daftar Endpoint API](#-daftar-endpoint-api)
8. [Keamanan & Penanganan Error](#-keamanan--penanganan-error)

---

## ✨ Fitur Utama

* **Autentikasi & Role-Based Access Control (RBAC):** Registrasi mandiri pengguna baru (terkunci otomatis pada peran `employee`), login berbasis **JWT**, fitur reset password, serta validasi hak akses di middleware REST API dan *handshake* WebSocket.
* **Siklus Hidup Tiket Terstruktur:** Pembuatan tiket dengan pilihan kategori, tingkat prioritas (`low`, `medium`, `high`), dan lampiran gambar (maks. 5 MB), serta pembaruan status (`open` → `in_progress` → `resolved` → `closed`).
* **Manajemen Kategori (Khusus Admin):** Halaman CRUD kategori kendala (`/categories`) untuk menambah, mencari, mengubah, dan menghapus kategori dengan validasi anti-duplikat dan proteksi relasi database.
* **Real-Time Update & Live Notification (Socket.IO):** Sinkronisasi otomatis tanpa *reload* halaman untuk event `ticket:created`, `ticket:updated`, dan `comment:created` dengan isolasi *room* (`admins` dan `user:<id>`).
* **Diskusi Komentar per Tiket:** Ruang percakapan dua arah antara `employee` dan `admin` di halaman detail tiket, lengkap dengan dukungan lampiran gambar.
* **Search, Filter & Pagination Server-Side:** Pencarian berdasarkan judul (`q`), filter berdasarkan `status` dan `category_id`, serta paginasi (`page`, `limit`) langsung pada query MySQL.
* **Dashboard Statistik & UX States:** Kartu ringkasan jumlah tiket per status, *skeleton loading*, *empty state*, *error state* dengan tombol muat ulang, *toast feedback*, serta tampilan responsif untuk desktop dan perangkat mobile.

---

## 🛠️ Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| **Frontend** | React.js (Vite), React Router DOM, Axios, Socket.IO Client, TanStack Table, Tailwind CSS, Lucide React |
| **Backend** | Node.js, Express.js, Socket.IO, JSON Web Token (`jsonwebtoken`), `bcrypt`, `multer`, `cors`, `dotenv` |
| **Database** | MySQL (`mysql2` connection pool) |
| **Version Control** | Git & GitHub |

---

## 📁 Struktur Folder

```text
helpdesk-ticketing-app/
├── database/
│   └── schema.sql                 # Skema tabel MySQL (users, categories, tickets, ticket_comments) & data awal
├── docs/
│   └── screenshots/               # Aset tangkapan layar UI utama untuk dokumentasi README
├── frontend/
│   ├── src/
│   │   ├── components/            # Komponen UI (Navbar, Sidebar, ProtectedRoute, dll.)
│   │   ├── context/               # AuthContext (manajemen sesi token & user)
│   │   ├── pages/
│   │   │   ├── Login.jsx          # Halaman masuk & reset password
│   │   │   ├── Register.jsx       # Halaman pendaftaran akun employee baru
│   │   │   ├── Dashboard.jsx      # Ringkasan statistik tiket & aktivitas terbaru
│   │   │   ├── TicketList.jsx     # Daftar tiket (search, filter, pagination) & form buat tiket
│   │   │   ├── TicketDetail.jsx   # Detail tiket, update status admin, & chat real-time
│   │   │   └── Categories.jsx     # Halaman CRUD manajemen kategori (khusus Admin)
│   │   ├── services/
│   │   │   └── api.js             # Instance Axios, interceptor JWT, & BASE_SERVER_URL
│   │   └── App.jsx                # Konfigurasi routing & proteksi rute peran
│   ├── .env.example               # Template environment variable frontend
│   └── package.json
├── src/
│   ├── config/
│   │   └── db.js                  # Konfigurasi connection pool MySQL
│   ├── controllers/
│   │   ├── authController.js      # Logika register, login, & reset password
│   │   ├── categoryController.js  # Logika CRUD kategori
│   │   ├── commentController.js   # Logika ambil & kirim komentar tiket
│   │   └── ticketController.js    # Logika CRUD tiket, filter, pagination, & notifikasi
│   ├── middleware/
│   │   ├── authMiddleware.js      # Verifikasi token JWT & pembatasan role (RBAC)
│   │   ├── errorHandler.js        # Class AppError & centralized globalErrorHandler
│   │   └── uploadMiddleware.js    # Validasi ekstensi/ukuran gambar & pembuatan folder uploads/
│   ├── routes/
│   │   ├── authRoutes.js          # Endpoint /api/auth
│   │   ├── categoryRoutes.js      # Endpoint /api/categories
│   │   ├── commentRoutes.js       # Endpoint /api/tickets/:id/comments
│   │   └── ticketRoutes.js        # Endpoint /api/tickets
│   ├── socket/
│   │   └── socketHandler.js       # Autentikasi JWT handshake & manajemen room Socket.IO
│   └── utils/
│       ├── sanitizer.js           # Sanitasi input teks
│       └── ticketHelper.js        # Query helper standar tiket (JOIN users & categories)
├── uploads/                       # Direktori penyimpanan lampiran gambar (dibuat otomatis)
├── .env.example                   # Template environment variable backend
├── app.js                         # Entry point HTTP server Express & Socket.IO
└── package.json
```

---

## 🚀 Cara Install & Run Lokal

### 1. Prasyarat Sistem
Pastikan perangkat sudah terpasang:
* **Node.js** versi 18 atau lebih baru (LTS)
* **MySQL Server** versi 8.0 atau lebih baru
* **Git**

### 2. Clone Repository
```bash
git clone [https://github.com/Mahendra-Arya/helpdesk-ticketing-app.git](https://github.com/Mahendra-Arya/helpdesk-ticketing-app.git)
cd helpdesk-ticketing-app
```

### 3. Setup Database MySQL
1. Buka terminal MySQL (atau MySQL Workbench / phpMyAdmin) lalu buat database baru:
   ```sql
   CREATE DATABASE helpdesk_ticketing;
   ```
2. Impor struktur tabel dari `database/schema.sql`:
   ```bash
   mysql -u root -p helpdesk_ticketing < database/schema.sql
   ```
   *(Pastikan tabel `users`, `categories`, `tickets`, dan `ticket_comments` berhasil dibuat beserta relasi foreign key).*

### 4. Setup & Jalankan Backend
Tetap di folder *root* (`helpdesk-ticketing-app`), install seluruh dependensi backend:
```bash
npm install
```
Salin file `.env.example` menjadi `.env`, lalu sesuaikan kredensialnya:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password_mysql_anda
DB_NAME=helpdesk_ticketing
JWT_SECRET=SECRET_KEY
CLIENT_URL=http://localhost:5173
```
Jalankan server backend:
```bash
npm run dev
# atau: node app.js
```
Pastikan di terminal muncul pesan `Server Helpdesk berjalan di http://localhost:3000`.

### 5. Setup & Jalankan Frontend
Buka **terminal baru**, masuk ke folder `frontend`, lalu install dependensi:
```bash
cd frontend
npm install
```
Salin file `frontend/.env.example` menjadi `frontend/.env`:
```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```
Jalankan server pengembangan frontend:
```bash
npm run dev
```
Buka browser ke alamat lokal yang ditampilkan Vite (umumnya `http://localhost:5173`).

---

## ⚡ Instruksi Demo Real-Time (2 Browser)

Untuk membuktikan fitur **WebSocket (Socket.IO)** berjalan secara *real-time* tanpa perlu me-refresh halaman, lakukan langkah pengujian berikut:

1. **Siapkan 2 Jendela Browser Terpisah:**
   * **Browser 1 (Jendela Normal):** Buka `http://localhost:5173`, daftar melalui halaman `/register` atau login menggunakan akun **Employee**.
   * **Browser 2 (Jendela Incognito / Private):** Buka `http://localhost:5173` dan login menggunakan akun **Admin**.
   *(Mode Incognito wajib dipakai pada Browser 2 agar penyimpanan `localStorage` token JWT kedua akun tidak saling menimpa).*

2. **Uji Pembuatan Tiket Live (`ticket:created`):**
   * Di **Browser 1 (Employee)**, buka menu **Daftar Tiket** → klik **Buat Tiket**, isi judul, kategori, prioritas, dan deskripsi, lalu klik **Kirim**.
   * Perhatikan **Browser 2 (Admin)**: ikon lonceng notifikasi di navbar langsung bertambah dan tiket baru otomatis masuk ke daftar tiket serta angka statistik dashboard tanpa me-refresh halaman.

3. **Uji Perubahan Status & Diskusi Komentar Live (`ticket:updated` & `comment:created`):**
   * Buka halaman **Detail Tiket** yang sama pada **Browser 1 (Employee)** dan **Browser 2 (Admin)**.
   * Di **Browser 2 (Admin)**, ubah status tiket (misalnya dari `open` menjadi `in_progress`) dan kirim pesan balasan pada kolom diskusi.
   * Perhatikan **Browser 1 (Employee)**: badge status tiket dan pesan komentar baru dari Admin langsung tampil di layar secara seketika tanpa *reload* dan tanpa duplikasi pesan.

---

## 🖼️ Screenshot UI Utama

### 1. Halaman Login & Registrasi Akun
![Halaman Login](docs/screenshot/halaman_login.png)
![Halaman Register](docs/screenshot/halaman_register.png)

### 2. Dashboard & Ringkasan Statistik Tiket
![Dashboard UI](docs/screenshot/halaman_dashboard.png)

### 3. Daftar Tiket (Search, Filter & Pagination)
![Daftar Tiket](docs/screenshot/halaman_daftartiket_user.png)

### 4. Form Tiket
![Form Tiket](docs/screenshot/tiket_form.png)

### 5. Detail Tiket & Komentar Real-Time (WebSocket)
![Detail Tiket](docs/screenshot/halaman_detail_tiket.png)
![Komentar Real-Time](docs/screenshot/halaman_komentar.png)

### 6. Manajemen Kategori (Khusus Admin)
![Manajemen Kategori](docs/screenshot/halaman_category_admin.png)
![Manajemen Kategori](docs/screenshot/category_form.png)

---

## 📡 Daftar Endpoint API

| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Publik | Registrasi pengguna baru (`role` otomatis `employee`) |
| `POST` | `/api/auth/login` | Publik | Autentikasi & penerbitan token JWT |
| `POST` | `/api/auth/reset-password` | Publik | Pembaruan kata sandi pengguna |
| `GET` | `/api/categories` | Authenticated | Mengambil seluruh daftar kategori |
| `POST` | `/api/categories` | Admin | Menambah kategori baru (dengan validasi anti-duplikat) |
| `PUT` | `/api/categories/:id` | Admin | Memperbarui data kategori |
| `DELETE` | `/api/categories/:id` | Admin | Menghapus kategori (terproteksi relasi tiket) |
| `GET` | `/api/tickets` | Authenticated | Daftar tiket (`?status=&category_id=&q=&page=&limit=`) |
| `GET` | `/api/tickets/:id` | Owner / Admin | Detail tiket dengan validasi kepemilikan |
| `POST` | `/api/tickets` | Authenticated | Membuat tiket baru (+ opsional lampiran gambar maks. 5 MB) |
| `PUT` | `/api/tickets/:id/status` | Admin | Memperbarui status tiket & catatan penanganan admin |
| `DELETE` | `/api/tickets/:id` | Admin | Menghapus tiket |
| `GET` | `/api/tickets/notifications/list` | Authenticated | Mengambil riwayat notifikasi tiket & diskusi sesuai peran |
| `GET` | `/api/tickets/:id/comments` | Owner / Admin | Mengambil riwayat komentar pada tiket |
| `POST` | `/api/tickets/:id/comments` | Owner / Admin | Mengirim komentar baru (+ opsional lampiran gambar) |
| `GET` | `/api/stats` | Authenticated | Statistik jumlah tiket berdasarkan status (`open`, `in_progress`, `resolved`, `closed`) |

---

## 🔒 Keamanan & Penanganan Error

* **Hashing Password & Proteksi Role:** Password pengguna di-hash dengan `bcrypt` sebelum disimpan ke MySQL, dan registrasi publik dikunci secara eksplisit pada peran `employee`.
* **Validasi Token Ganda (HTTP & WebSocket):** Middleware `authenticateToken` dan `authorizeRole` menjaga setiap endpoint REST API, sementara `socketHandler.js` memverifikasi token JWT pada fase *handshake* dan mengisolasi event ke room `admins` dan `user:<id>`.
* **Centralized Error Handling:** Seluruh error validasi input, otorisasi, Multer upload, maupun kode galat MySQL ditangani secara terpusat melalui `AppError` dan `globalErrorHandler` dengan format respons JSON yang seragam (`{ "code": <status>, "message": "<pesan>" }`).