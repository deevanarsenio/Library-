# LibraSync - Sistem Perpustakaan & Toko Pintar (Library & Store Management System)

Aplikasi Full-Stack Manajemen Perpustakaan dan Sirkulasi Buku modern yang dibangun dengan:
- **Frontend**: Next.js 14, React 18, Tailwind CSS, Lucide Icons, Glassmorphism UI
- **Server**: Node.js & Express.js REST API
- **Database**: PostgreSQL DDL (`server/db/schema.sql`) + Embedded Database Engine + WatermelonDB Reactive Cache Sync

---

## 🗄️ Database Schemas (4 Core Tables)

1. **`buku` (Katalog Buku / Books)**
   - `id`: Integer Primary Key
   - `nama_buku`: String (e.g. "Laskar Pelangi")
   - `penulis`: String (e.g. "Andrea Hirata")
   - `penerbit`: String (e.g. "Bentang Pustaka")
   - `tahun_terbit`: Integer (e.g. 2005)
   - `kategori`: String (e.g. "Fiksi & Sastra")
   - `jumlah_stok`: Integer
   - `deskripsi_buku`: Text
   - `kode_buku`: String (ISBN / Barcode)
   - `kode_unik`: String (e.g. "BK-0001")
   - `cover_url`: String (Image URL)

2. **`student` (Data Siswa / Anggota)**
   - `id`: Integer Primary Key
   - `nama`: String
   - `kelas`: String (e.g. "XII MIPA 1")
   - `tanggal_lahir`: Date (YYYY-MM-DD)
   - `nomor_telp`: String (Phone / WA)
   - `email`: String
   - `alamat`: Text
   - `kode_unik`: String (e.g. "STD-2026-001")

3. **`peminjaman` (Sirkulasi Peminjaman)**
   - `id`: Integer Primary Key
   - `kode_siswa`: Ref `student(kode_unik)`
   - `kode_buku`: Ref `buku(kode_unik)`
   - `tanggal_pinjam`: Date
   - `tanggal_jatuh_tempo`: Date
   - `tanggal_kembali`: Date (Null jika masih aktif)
   - `status`: Enum/String (`'DIPINJAM'`, `'DIKEMBALIKAN'`, `'TERLAMBAT'`)
   - `denda`: Decimal (Rp 1.000 / hari keterlambatan)
   - `kode_unik`: String (e.g. "PINJAM-202608-0001")

4. **`log` (Audit Trail & Log Aktivitas)**
   - `id`: Integer Primary Key
   - `kode_peminjaman`: String
   - `nama_siswa`: String
   - `nama_buku`: String
   - `aktivitas`: String ('Peminjaman Baru', 'Pengembalian Buku', 'Perpanjangan Tenggat', 'Kirim Pengingat', dll)
   - `tanggal`: Date
   - `jam`: Time
   - `keterangan`: Text
   - `kode_unik`: String (e.g. "LOG-102911")

---

## 🚀 Fitur Utama

- 📚 **Bisa Pinjam & Kembalikan Buku**: Validasi stok real-time (buku stok 0 tidak bisa dipinjam), auto decrement saat dipinjam, auto increment saat dikembalikan, hitung denda keterlambatan otomatis.
- 📜 **History Peminjaman**: Filter status (*Semua, Sirkulasi Aktif, Dipinjam, Dikembalikan, Terlambat*), pencarian cepat, dan cetak slip struk peminjaman.
- ⏰ **Pengingat Tanggal Tenggat**: Peringatan visual status (*Terlambat / Overdue, Jatuh Tempo Hari Ini, Mendekati Tenggat*), kirim notifikasi WhatsApp/Email simulation, dan tombol perpanjang masa pinjam (+7 hari).
- 📑 **Log Aktivitas**: Setiap operasi peminjaman, pengembalian, perpanjangan, dan pengingat tercatat otomatis dalam tabel `log`.

---

## 💻 Cara Menjalankan

### 1. Menjalankan Backend Server (Port 5000)
```bash
cd server
npm install
npm start
```

### 2. Menjalankan Frontend Next.js (Port 3000)
```bash
cd client
npm install
npm run dev
```

Buka browser di: **`http://localhost:3000`**
