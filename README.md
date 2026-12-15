# Aplikasi Absensi WFH Karyawan

Aplikasi web untuk absensi karyawan yang bekerja dari rumah (WFH) dan monitoring oleh Admin HRD.
Dibuat untuk Fullstack Developer Skill Test (NestJS, MySQL, React.js).

- **Karyawan**: login, absen (tanggal dan jam dicatat server) dengan foto bukti, lihat riwayat absensi sendiri.
- **Admin HRD**: tambah, ubah, dan nonaktifkan data karyawan, serta memantau absensi semua karyawan (**view only**).

## Pemetaan terhadap objective di brief

| Objective | Bagaimana dipenuhi |
|---|---|
| **Backend**: struktur database yang tepat | Tabel `akun` dan `absen_kehadiran`, enum, unique constraint satu absen per hari, waktu disimpan UTC, soft delete. Lihat [Skema database](#skema-database) |
| **Backend**: terhubung ke database | Seluruh koneksi (host, port, user, password, nama database) diatur lewat variabel lingkungan. Diuji pada **MySQL 8** (lihat [batasan](#keputusan-desain-dan-batasan)) |
| **Backend**: API dengan konsep microservices | Dua service NestJS terpisah, masing-masing dengan database sendiri, tanpa foreign key lintas database, token dipakai bersama |
| **Backend**: create, read, update, delete lewat API | CRUD penuh pada akun karyawan (`/akun`). Absensi hanya create dan read, sesuai brief (admin **view only**) |
| **Frontend**: halaman dengan framework JavaScript | React + TypeScript: Login, Absen, Riwayat Absensi, Data Karyawan, Monitoring Absensi. Tampilan responsif: di HP menu utama berupa bottom navigation |
| **Frontend**: memanggil API ke/dari backend | Memanggil dua service dengan token JWT, penanganan error dan sesi habis |
| **Frontend**: custom component | `Button`, `Input` (dengan tombol lihat kata sandi), `Select`, `Modal`, `Badge`, `Alert`, `Pagination`, `DataTable`, `PhotoUpload`, `CameraCapture` (kamera langsung di halaman), `UserMenu`, `FotoModal`, `AuthImage` (di `frontend/src/components/`) |

## Arsitektur

Backend dibagi menjadi dua microservice dengan database masing-masing. Keduanya berbagi `JWT_SECRET`, sehingga
token yang diterbitkan Auth Service bisa diverifikasi Attendance Service tanpa saling memanggil.

```
                    ┌────────────────────────┐
                    │  Frontend (React, :5173)│
                    └───────┬────────┬────────┘
              login, akun   │        │   absensi, foto
                            ▼        ▼
        ┌───────────────────────┐  ┌──────────────────────────┐
        │ Auth-Employee Service │  │    Attendance Service    │
        │ NestJS  :3001         │  │    NestJS  :3002         │
        │ login, JWT, CRUD akun │  │ absen, riwayat, monitor  │
        └───────────┬───────────┘  └────────────┬─────────────┘
                    ▼                           ▼
              MySQL: auth_db            MySQL: attendance_db
              tabel akun                tabel absen_kehadiran
                                        + folder uploads/ (foto)
```

| Bagian | Teknologi |
|---|---|
| `auth-service` | NestJS, TypeORM, MySQL, JWT (Passport), bcrypt, Swagger |
| `attendance-service` | NestJS, TypeORM, MySQL, JWT (Passport), Multer, Swagger |
| `frontend` | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Vitest |

## Struktur folder

```
.
├── docker-compose.yml        # menjalankan seluruh aplikasi sekaligus
├── .env.example              # contoh variabel untuk Docker Compose (salin menjadi .env)
├── docker/mysql/init.sql     # membuat database auth_db dan attendance_db
├── docs/                     # diagram: use case, activity, ERD, arsitektur
├── frontend/                 # aplikasi web React
└── services/
    ├── auth-service/         # service 1: login, JWT, data karyawan
    └── attendance-service/   # service 2: absensi dan foto bukti
```

## Menjalankan aplikasi

### Opsi A: Docker (disarankan)

Prasyarat: Docker Desktop (atau Docker Engine dengan Compose v2). Tidak perlu memasang Node.js maupun MySQL.

```bash
# 1. Salin file lingkungan, lalu isi nilainya
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env

# 2. Bangun dan jalankan semuanya
docker compose up --build -d

# 3. Cek status (semua "running", mysql "healthy")
docker compose ps
```

Di file `.env`, **wajib** mengganti `JWT_SECRET` dengan teks acak yang panjang. Compose berhenti dengan pesan
kesalahan jika `JWT_SECRET` atau `ADMIN_PASSWORD` kosong.

| Alamat | Keterangan |
|---|---|
| http://localhost:5173 | Aplikasi (front-end) |
| http://localhost:3001/api/docs | Swagger Auth Service |
| http://localhost:3002/api/docs | Swagger Attendance Service |

```bash
docker compose logs -f auth-service   # lihat log satu service
docker compose down                   # hentikan (data tetap tersimpan)
docker compose down -v                # hentikan dan HAPUS semua data (mulai dari nol)
```

### Opsi B: Manual (untuk pengembangan)

Prasyarat: Node.js 22 (LTS) dan MySQL 8.

**1. Siapkan MySQL**

Dengan Docker (port host **3307**). Salin dulu `.env.example` menjadi `.env` di folder utama, karena Compose
membaca file itu bahkan saat hanya satu service yang dijalankan:

```bash
cp .env.example .env
docker compose up -d mysql
```

Atau pakai MySQL sendiri: buat dua database, lalu sesuaikan `DB_PORT`, `DB_USER`, dan `DB_PASSWORD` di tiap `.env`.

```sql
CREATE DATABASE auth_db;
CREATE DATABASE attendance_db;
```

Tabel dibuat otomatis saat service pertama kali berjalan (`DB_SYNC=true`, hanya untuk development).

**2. Auth Service (port 3001)**

```bash
cd services/auth-service
cp .env.example .env
npm install
npm run start:dev
```

**3. Attendance Service (port 3002)**

```bash
cd services/attendance-service
cp .env.example .env
npm install
npm run start:dev
```

> `JWT_SECRET` di kedua file `.env` **harus sama persis**. Jika berbeda, semua request ke Attendance Service
> akan ditolak dengan `401 Unauthorized`.

**4. Frontend (port 5173)**

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Buka http://localhost:5173.

## Akun demo

| Peran | Email | Kata sandi |
|---|---|---|
| Admin HRD | `admin@perusahaan.com` | `Admin12345!` |

Akun Admin HRD dibuat otomatis saat Auth Service pertama kali berjalan, dari `ADMIN_EMAIL` dan `ADMIN_PASSWORD`
di `.env` (nilai di tabel adalah nilai bawaan `.env.example`). Akun karyawan dibuat oleh admin lewat menu
**Data Karyawan**, lalu karyawan bisa login dengan email dan kata sandi tersebut.

## Alur penggunaan

1. Login sebagai **Admin HRD**, buka **Data Karyawan**, lalu klik **+ Tambah Karyawan**.
2. Keluar, lalu login sebagai karyawan yang baru dibuat.
3. Di menu **Absen**, ambil foto lewat kamera atau pilih dari file, isi catatan (opsional), lalu klik **Absen Sekarang**.
4. Buka menu **Riwayat Absensi** untuk melihat absensi sendiri (bisa difilter berdasarkan tanggal), termasuk foto buktinya.
5. Login lagi sebagai admin, buka **Monitoring Absensi**, lalu filter berdasarkan tanggal, karyawan, atau status.

## Aturan bisnis

- **Waktu dicatat server.** Tanggal dan jam absen diambil dari server (disimpan UTC, ditampilkan WIB), bukan dari perangkat pengguna.
- **Satu absen per hari.** Dijaga oleh unique constraint `(id_akun, tgl_absensi)` di database, sehingga request ganda pun tetap aman.
- **Status kehadiran.** Absen setelah `LATE_AFTER` (default **09:00 WIB**) berstatus `LATE` (Terlambat), selainnya `ON_TIME` (Tepat waktu). Jam batas dan zona waktu dapat diubah di konfigurasi Attendance Service.
- **Foto bukti wajib.** Format JPG, PNG, atau WEBP, maksimal `MAX_UPLOAD_MB` (default 2 MB). Isi file diperiksa lewat byte awalnya, bukan hanya ekstensi. Foto hanya dapat dibuka oleh pemiliknya atau Admin HRD.
- **Admin hanya melihat absensi.** Tidak ada endpoint ubah atau hapus absensi.
- **Penghapusan karyawan = nonaktif (soft delete).** Akun dinonaktifkan agar riwayat absensinya tetap utuh. Akun nonaktif tidak bisa login dan dapat diaktifkan kembali. Admin tidak dapat menonaktifkan akunnya sendiri.
- **Role admin tidak dapat dibuat lewat API.** Akun yang dibuat dari menu Data Karyawan selalu berperan `KARYAWAN`.

## Endpoint utama

Semua endpoint (kecuali login) memerlukan header `Authorization: Bearer <token>`.

### Auth Service (`:3001`)

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| POST | `/auth/login` | Publik | Login, mengembalikan JWT |
| GET | `/auth/me` | Login | Profil akun saat ini |
| POST | `/akun` | Admin HRD | Tambah karyawan |
| GET | `/akun?search=&page=&limit=` | Admin HRD | Daftar karyawan (cari nama atau email) |
| GET | `/akun/:id` | Admin HRD | Detail karyawan |
| PATCH | `/akun/:id` | Admin HRD | Ubah data, ganti kata sandi, aktifkan kembali |
| DELETE | `/akun/:id` | Admin HRD | Nonaktifkan karyawan |

### Attendance Service (`:3002`)

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| POST | `/absensi` | Karyawan | Absen (`multipart/form-data`: `foto`, `catatan`) |
| GET | `/absensi/me/hari-ini` | Karyawan | Status absen hari ini |
| GET | `/absensi/me` | Karyawan | Riwayat sendiri (filter tanggal, paginasi) |
| GET | `/absensi` | Admin HRD | Monitoring semua absensi (filter `tanggal_mulai`, `tanggal_selesai`, `id_akun`, `status`) |
| GET | `/absensi/:id/foto` | Pemilik atau Admin | Foto bukti |

Kode status yang umum: `400` (validasi), `401` (belum login atau token tidak valid), `403` (bukan hak akses),
`404`, `409` (data ganda, mis. sudah absen hari ini), `413` (foto terlalu besar).

## Skema database

**`auth_db.akun`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id_akun` | INT, PK, auto increment | |
| `nama` | VARCHAR(100) | |
| `email` | VARCHAR(120), unique | |
| `password_hash` | VARCHAR(255) | bcrypt, tidak ikut terbaca di query biasa |
| `role` | ENUM(`ADMIN_HRD`, `KARYAWAN`) | default `KARYAWAN` |
| `posisi`, `departemen` | VARCHAR(100), nullable | |
| `is_active` | BOOLEAN | default `true` |
| `created_at`, `updated_at` | DATETIME | |

**`attendance_db.absen_kehadiran`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id_kehadiran` | INT, PK, auto increment | |
| `id_akun` | INT | Referensi logis ke `akun.id_akun` |
| `tgl_absensi` | DATE, indexed | Tanggal hari kerja menurut WIB |
| `waktu_absensi` | DATETIME | Waktu absen (UTC), diisi server |
| `status` | ENUM(`ON_TIME`, `LATE`) | |
| `bukti_foto` | VARCHAR(255) | Nama file di folder `uploads/` |
| `catatan` | VARCHAR(255), nullable | |
| `created_at` | DATETIME | |

Unique constraint: `uq_akun_tanggal (id_akun, tgl_absensi)`.

## Keputusan desain dan batasan

- **Diuji pada MySQL 8.** Koneksi database diatur lewat variabel lingkungan dan memakai TypeORM, sehingga secara prinsip dapat dialihkan ke database lain dengan mengganti driver dan konfigurasi. Hal itu belum diuji.
- **Tidak ada foreign key antar database.** `absen_kehadiran.id_akun` hanya referensi logis, karena tabel `akun` berada di database lain. Ini konsekuensi pemisahan microservices.
- **Attendance Service tidak mengecek status akun.** Auth Service memeriksa `is_active` ke database di setiap request, sedangkan Attendance Service hanya memverifikasi tanda tangan token. Karyawan yang dinonaktifkan tidak bisa login lagi, tetapi token yang sudah terbit tetap berlaku di Attendance Service sampai kedaluwarsa (`JWT_EXPIRES_IN_SECONDS`, default 8 jam).
- **`DB_SYNC=true` hanya untuk development.** Untuk produksi, ganti dengan migrasi dan set `DB_SYNC=false`.
- **Foto disimpan di disk** (`UPLOAD_DIR`), bukan di database. Pada Docker, folder itu berada di volume `uploads_data` sehingga foto tidak hilang saat container dibuat ulang.
- **Sesi frontend disimpan di `localStorage`.** Saat server membalas `401`, aplikasi otomatis keluar dan kembali ke halaman login.
- **Kamera di halaman memerlukan HTTPS atau `localhost`.** Tombol "Ambil dari kamera" memakai `getUserMedia`, yang hanya tersedia pada koneksi aman. Pada alamat lain (misalnya HP yang membuka aplikasi lewat IP jaringan lokal dengan `http://`), tombol itu otomatis membuka kamera bawaan perangkat lewat input file.

## Pengujian

```bash
cd frontend
npm run typecheck   # pemeriksaan tipe TypeScript
npm test            # unit test (Vitest)
npm run build       # build produksi
```

Unit test front-end mencakup klien API (format pesan error, penyertaan token, penanganan `401`), validasi unggah foto,
alur login, dan pembatasan halaman per role.

Pengujian manual yang saya jalankan (lewat Swagger dan antarmuka):

1. Login Admin HRD berhasil. Admin menambah karyawan (`201`), dan email yang sama ditolak (`409`).
2. Karyawan mengakses `/akun` ditolak (`403`).
3. Karyawan absen dengan foto (`201`). Absen kedua di hari yang sama ditolak (`409`).
4. File teks berekstensi `.jpg` ditolak (`400`). Foto di atas 2 MB ditolak (`413`).
5. Admin memantau absensi (filter tanggal, karyawan, status) dan membuka foto. Karyawan lain tidak bisa membuka foto tersebut (`403`).
6. Admin menonaktifkan karyawan, lalu karyawan itu tidak bisa login (`401`).

## Variabel lingkungan

Lihat `.env.example` di folder utama (untuk Docker Compose) dan di setiap service. Jangan commit file `.env`.

| Variabel | Dipakai oleh | Fungsi |
|---|---|---|
| `JWT_SECRET` | Auth, Attendance | Harus sama di kedua service. Wajib diisi |
| `JWT_EXPIRES_IN_SECONDS` | Auth | Masa berlaku token (default 28800) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Auth | Akun Admin HRD awal |
| `MYSQL_ROOT_PASSWORD` | Docker Compose | Kata sandi MySQL (default `root`) |
| `LATE_AFTER`, `TIMEZONE` | Attendance | Batas jam terlambat dan zona waktu |
| `UPLOAD_DIR`, `MAX_UPLOAD_MB` | Attendance | Lokasi dan batas ukuran foto |
| `VITE_AUTH_URL`, `VITE_ATTENDANCE_URL` | Frontend | Alamat kedua service |