import db from './database.js';

export function seedData() {
  console.log('🌱 Seeding Library & Store Database...');

  // Reset data
  db.data = {
    books: [],
    students: [],
    borrowings: [],
    logs: []
  };

  // 1. Seed Books (Buku)
  const books = [
    {
      id: 1,
      nama_buku: 'Laskar Pelangi',
      penulis: 'Andrea Hirata',
      penerbit: 'Bentang Pustaka',
      tahun_terbit: 2005,
      kategori: 'Fiksi & Sastra',
      jumlah_stok: 7,
      deskripsi_buku: 'Kisah perjuangan sepuluh anak Belitung dalam menggapai mimpi dan menempuh pendidikan di tengah keterbatasan.',
      kode_buku: '978-979-3062-79-2',
      kode_unik: 'BK-0001',
      cover_url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 2,
      nama_buku: 'Bumi Manusia',
      penulis: 'Pramoedya Ananta Toer',
      penerbit: 'Lentera Dipantara',
      tahun_terbit: 1980,
      kategori: 'Fiksi & Sastra',
      jumlah_stok: 4,
      deskripsi_buku: 'Novel sejarah mahakarya roman tetralogi Pulau Buru berlatar kebangkitan nasional pada awal abad ke-20.',
      kode_buku: '978-979-97312-3-4',
      kode_unik: 'BK-0002',
      cover_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 3,
      nama_buku: 'Clean Code: A Handbook of Agile Software Craftsmanship',
      penulis: 'Robert C. Martin',
      penerbit: 'Prentice Hall',
      tahun_terbit: 2008,
      kategori: 'Teknologi & Komputer',
      jumlah_stok: 5,
      deskripsi_buku: 'Panduan fundamental best practice menulis kode yang bersih, mudah dirawat, dan terstruktur dengan standar tinggi.',
      kode_buku: '978-0132350884',
      kode_unik: 'BK-0003',
      cover_url: 'https://images.unsplash.com/photo-1532012164546-f432f2e37b73?auto=format&fit=crop&q=80&w=400',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 4,
      nama_buku: 'Designing Data-Intensive Applications',
      penulis: 'Martin Kleppmann',
      penerbit: "O'Reilly Media",
      tahun_terbit: 2017,
      kategori: 'Teknologi & Komputer',
      jumlah_stok: 3,
      deskripsi_buku: 'Prinsip arsitektur sistem data modern, distributed systems, caching, replication, dan data pipeline skala besar.',
      kode_buku: '978-1449373320',
      kode_unik: 'BK-0004',
      cover_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=400',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 5,
      nama_buku: 'Filosofi Teras: Hindari Stres dengan Filosofi Stoisisme',
      penulis: 'Henry Manampiring',
      penerbit: 'Penerbit Buku Kompas',
      tahun_terbit: 2018,
      kategori: 'Pengembangan Diri',
      jumlah_stok: 6,
      deskripsi_buku: 'Penerapan filosofi Stoa kuno untuk mengelola emosi negatif, kecemasan, dan membangun ketenangan batin.',
      kode_buku: '978-602-412-518-9',
      kode_unik: 'BK-0005',
      cover_url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=400',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 6,
      nama_buku: 'Atomic Habits: Perubahan Kecil yang Memberikan Hasil Luar Biasa',
      penulis: 'James Clear',
      penerbit: 'Gramedia Pustaka Utama',
      tahun_terbit: 2019,
      kategori: 'Pengembangan Diri',
      jumlah_stok: 8,
      deskripsi_buku: 'Metode praktis membentuk kebiasaan baik, meruntuhkan kebiasaan buruk, dan menguasai langkah kecil untuk hasil optimal.',
      kode_buku: '978-602-06-3317-6',
      kode_unik: 'BK-0006',
      cover_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=400',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 7,
      nama_buku: 'Cosmos: Penjelajahan Alam Semesta',
      penulis: 'Carl Sagan',
      penerbit: 'Kepustakaan Populer Gramedia',
      tahun_terbit: 1980,
      kategori: 'Sains & Alam',
      jumlah_stok: 2,
      deskripsi_buku: 'Eksplorasi ilmiah tentang asal-usul alam semesta, galaksi, evolusi kehidupan, dan tempat manusia di kosmos.',
      kode_buku: '978-602-424-225-1',
      kode_unik: 'BK-0007',
      cover_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=400',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 8,
      nama_buku: 'Nusantara: Sejarah Indonesia Modern',
      penulis: 'Bernard H. M. Vlekke',
      penerbit: 'Komunitas Bambu',
      tahun_terbit: 2008,
      kategori: 'Sejarah & Sosial',
      jumlah_stok: 5,
      deskripsi_buku: 'Rekonstruksi komprehensif perjalanan sejarah kepulauan Indonesia dari zaman kerajaan kuno hingga masa kemerdekaan.',
      kode_buku: '978-979-3731-33-9',
      kode_unik: 'BK-0008',
      cover_url: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&q=80&w=400',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  db.data.books = books;

  // 2. Seed Students (Siswa)
  const students = [
    {
      id: 1,
      nama: 'Ahmad Rizky Pratama',
      kelas: 'XII MIPA 1',
      tanggal_lahir: '2008-04-14',
      nomor_telp: '081234567890',
      email: 'rizky.pratama@sekolah.sch.id',
      alamat: 'Jl. Merak No. 12, Kebayoran Baru, Jakarta Selatan',
      kode_unik: 'STD-2026-001',
      password: '123',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 2,
      nama: 'Siti Nurhaliza',
      kelas: 'XI IPS 2',
      tanggal_lahir: '2009-08-22',
      nomor_telp: '081398765432',
      email: 'siti.nurhaliza@sekolah.sch.id',
      alamat: 'Jl. Anggrek No. 45, Tebet, Jakarta Selatan',
      kode_unik: 'STD-2026-002',
      password: '123',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 3,
      nama: 'Dimas Aditya Saputra',
      kelas: 'XII Rekayasa Perangkat Lunak',
      tanggal_lahir: '2008-01-30',
      nomor_telp: '085712348765',
      email: 'dimas.aditya@sekolah.sch.id',
      alamat: 'Jl. Melati Blok C-8, Pondok Indah, Jakarta',
      kode_unik: 'STD-2026-003',
      password: '123',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 4,
      nama: 'Dewi Lestari Putri',
      kelas: 'X Bahasa 1',
      tanggal_lahir: '2010-11-05',
      nomor_telp: '082155667788',
      email: 'dewi.putri@sekolah.sch.id',
      alamat: 'Jl. Cempaka Putih No. 89, Jakarta Pusat',
      kode_unik: 'STD-2026-004',
      password: '123',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 5,
      nama: 'Budi Santoso',
      kelas: 'XII IPS 1',
      tanggal_lahir: '2008-07-19',
      nomor_telp: '087890123456',
      email: 'budi.santoso@sekolah.sch.id',
      alamat: 'Jl. Kenanga No. 21, Rawamangun, Jakarta Timur',
      kode_unik: 'STD-2026-005',
      password: '123',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  db.data.students = students;

  // 3. Seed Borrowings (Peminjaman)
  // Create relative dates: some active, some due soon, some overdue, some returned
  const today = new Date();
  const getOffsetDate = (offsetDays) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  };

  const borrowings = [
    {
      id: 1,
      kode_siswa: 'STD-2026-001',
      kode_buku: 'BK-0003',
      tanggal_pinjam: getOffsetDate(-12),
      tanggal_jatuh_tempo: getOffsetDate(-5), // Overdue by 5 days
      tanggal_kembali: null,
      status: 'TERLAMBAT',
      denda: 5000,
      kode_unik: 'PINJAM-202608-0001',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 2,
      kode_siswa: 'STD-2026-002',
      kode_buku: 'BK-0001',
      tanggal_pinjam: getOffsetDate(-5),
      tanggal_jatuh_tempo: getOffsetDate(2), // Due in 2 days (Due soon)
      tanggal_kembali: null,
      status: 'DIPINJAM',
      denda: 0,
      kode_unik: 'PINJAM-202608-0002',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 3,
      kode_siswa: 'STD-2026-003',
      kode_buku: 'BK-0004',
      tanggal_pinjam: getOffsetDate(-2),
      tanggal_jatuh_tempo: getOffsetDate(5), // Active safe
      tanggal_kembali: null,
      status: 'DIPINJAM',
      denda: 0,
      kode_unik: 'PINJAM-202608-0003',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 4,
      kode_siswa: 'STD-2026-004',
      kode_buku: 'BK-0005',
      tanggal_pinjam: getOffsetDate(-18),
      tanggal_jatuh_tempo: getOffsetDate(-11),
      tanggal_kembali: getOffsetDate(-10), // Returned 1 day late
      status: 'DIKEMBALIKAN',
      denda: 1000,
      kode_unik: 'PINJAM-202608-0004',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 5,
      kode_siswa: 'STD-2026-005',
      kode_buku: 'BK-0006',
      tanggal_pinjam: getOffsetDate(-15),
      tanggal_jatuh_tempo: getOffsetDate(-8),
      tanggal_kembali: getOffsetDate(-8), // Returned on time
      status: 'DIKEMBALIKAN',
      denda: 0,
      kode_unik: 'PINJAM-202608-0005',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  db.data.borrowings = borrowings;

  // 4. Seed Logs (Log Aktivitas)
  const logs = [
    {
      id: 1,
      kode_peminjaman: 'PINJAM-202608-0005',
      nama_siswa: 'Budi Santoso',
      nama_buku: 'Atomic Habits',
      aktivitas: 'Peminjaman Baru',
      tanggal: getOffsetDate(-15),
      jam: '08:45:10',
      keterangan: 'Siswa Budi Santoso (XII IPS 1) meminjam buku Atomic Habits selama 7 hari.',
      kode_unik: 'LOG-102911',
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      kode_peminjaman: 'PINJAM-202608-0005',
      nama_siswa: 'Budi Santoso',
      nama_buku: 'Atomic Habits',
      aktivitas: 'Pengembalian Buku',
      tanggal: getOffsetDate(-8),
      jam: '13:15:22',
      keterangan: 'Buku dikembalikan tepat waktu tanpa denda keterlambatan.',
      kode_unik: 'LOG-102912',
      created_at: new Date().toISOString()
    },
    {
      id: 3,
      kode_peminjaman: 'PINJAM-202608-0004',
      nama_siswa: 'Dewi Lestari Putri',
      nama_buku: 'Filosofi Teras',
      aktivitas: 'Peminjaman Baru',
      tanggal: getOffsetDate(-18),
      jam: '09:20:00',
      keterangan: 'Siswa Dewi Lestari Putri (X Bahasa 1) meminjam buku Filosofi Teras.',
      kode_unik: 'LOG-102913',
      created_at: new Date().toISOString()
    },
    {
      id: 4,
      kode_peminjaman: 'PINJAM-202608-0004',
      nama_siswa: 'Dewi Lestari Putri',
      nama_buku: 'Filosofi Teras',
      aktivitas: 'Pengembalian Buku',
      tanggal: getOffsetDate(-10),
      jam: '10:05:40',
      keterangan: 'Buku dikembalikan terlambat 1 hari. Denda Rp 1.000 telah lunas.',
      kode_unik: 'LOG-102914',
      created_at: new Date().toISOString()
    },
    {
      id: 5,
      kode_peminjaman: 'PINJAM-202608-0001',
      nama_siswa: 'Ahmad Rizky Pratama',
      nama_buku: 'Clean Code',
      aktivitas: 'Peminjaman Baru',
      tanggal: getOffsetDate(-12),
      jam: '11:30:15',
      keterangan: 'Siswa Ahmad Rizky Pratama (XII MIPA 1) meminjam buku Clean Code.',
      kode_unik: 'LOG-102915',
      created_at: new Date().toISOString()
    },
    {
      id: 6,
      kode_peminjaman: 'PINJAM-202608-0001',
      nama_siswa: 'Ahmad Rizky Pratama',
      nama_buku: 'Clean Code',
      aktivitas: 'Kirim Pengingat',
      tanggal: getOffsetDate(-2),
      jam: '14:00:00',
      keterangan: 'Pemberitahuan tenggat waktu dikirim via WhatsApp ke 081234567890.',
      kode_unik: 'LOG-102916',
      created_at: new Date().toISOString()
    },
    {
      id: 7,
      kode_peminjaman: 'PINJAM-202608-0002',
      nama_siswa: 'Siti Nurhaliza',
      nama_buku: 'Laskar Pelangi',
      aktivitas: 'Peminjaman Baru',
      tanggal: getOffsetDate(-5),
      jam: '10:12:00',
      keterangan: 'Siswa Siti Nurhaliza (XI IPS 2) meminjam novel Laskar Pelangi.',
      kode_unik: 'LOG-102917',
      created_at: new Date().toISOString()
    },
    {
      id: 8,
      kode_peminjaman: 'PINJAM-202608-0003',
      nama_siswa: 'Dimas Aditya Saputra',
      nama_buku: 'Designing Data-Intensive Applications',
      aktivitas: 'Peminjaman Baru',
      tanggal: getOffsetDate(-2),
      jam: '15:40:55',
      keterangan: 'Siswa Dimas Aditya (XII RPL) meminjam Designing Data-Intensive Applications.',
      kode_unik: 'LOG-102918',
      created_at: new Date().toISOString()
    }
  ];

  db.data.logs = logs;
  db.save();
  console.log('✅ Seed completed successfully! All 4 entities initialized.');
}

if (process.argv[1].endsWith('seed.js')) {
  seedData();
}
