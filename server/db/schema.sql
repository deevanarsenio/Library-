-- PostgreSQL Schema for Library & Store Management System

-- 1. Table Buku (Books)
CREATE TABLE IF NOT EXISTS buku (
    id SERIAL PRIMARY KEY,
    nama_buku VARCHAR(255) NOT NULL,
    penulis VARCHAR(255) NOT NULL,
    penerbit VARCHAR(255) NOT NULL,
    tahun_terbit INTEGER NOT NULL,
    kategori VARCHAR(100) NOT NULL,
    jumlah_stok INTEGER NOT NULL DEFAULT 0,
    deskripsi_buku TEXT,
    kode_buku VARCHAR(100) NOT NULL, -- ISBN or barcode
    kode_unik VARCHAR(50) UNIQUE NOT NULL,
    cover_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Table Student (Siswa)
CREATE TABLE IF NOT EXISTS student (
    id SERIAL PRIMARY KEY,
    nama VARCHAR(255) NOT NULL,
    kelas VARCHAR(100) NOT NULL,
    tanggal_lahir DATE NOT NULL,
    nomor_telp VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL,
    alamat TEXT NOT NULL,
    kode_unik VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) DEFAULT '123456',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Table Peminjaman (Borrowings / Loans)
CREATE TABLE IF NOT EXISTS peminjaman (
    id SERIAL PRIMARY KEY,
    kode_siswa VARCHAR(50) NOT NULL REFERENCES student(kode_unik) ON DELETE CASCADE,
    kode_buku VARCHAR(100) NOT NULL REFERENCES buku(kode_unik) ON DELETE CASCADE,
    tanggal_pinjam DATE NOT NULL DEFAULT CURRENT_DATE,
    tanggal_jatuh_tempo DATE NOT NULL,
    tanggal_kembali DATE,
    status VARCHAR(50) NOT NULL DEFAULT 'DIPINJAM', -- 'DIPINJAM', 'DIKEMBALIKAN', 'TERLAMBAT'
    denda DECIMAL(12, 2) DEFAULT 0,
    kode_unik VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Table Log (Activity & Audit Logs)
CREATE TABLE IF NOT EXISTS log (
    id SERIAL PRIMARY KEY,
    kode_peminjaman VARCHAR(50),
    nama_siswa VARCHAR(255) NOT NULL,
    nama_buku VARCHAR(255) NOT NULL,
    aktivitas VARCHAR(100) NOT NULL, -- 'Peminjaman Baru', 'Pengembalian Buku', 'Perpanjangan Tenggat', 'Kirim Pengingat'
    tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
    jam TIME NOT NULL DEFAULT CURRENT_TIME,
    keterangan TEXT,
    kode_unik VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for lightning-fast queries
CREATE INDEX IF NOT EXISTS idx_buku_kategori ON buku(kategori);
CREATE INDEX IF NOT EXISTS idx_peminjaman_status ON peminjaman(status);
CREATE INDEX IF NOT EXISTS idx_peminjaman_jatuh_tempo ON peminjaman(tanggal_jatuh_tempo);
CREATE INDEX IF NOT EXISTS idx_log_tanggal ON log(tanggal);
