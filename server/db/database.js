import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import supabaseSync from './supabaseSync.js';
import {
  formatIndonesianPhone,
  createWhatsAppDirectUrl,
  generateReminderMessage,
  sendWhatsAppNotification
} from '../utils/whatsapp.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

// Default initial state
const initialData = {
  books: [],
  students: [],
  borrowings: [],
  logs: []
};

class Database {
  constructor() {
    this.data = { ...initialData };
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        delete parsed.shelves;
        if (Array.isArray(parsed.books)) {
          parsed.books = parsed.books.map(({ rak_id, ...b }) => b);
        }
        this.data = parsed;
        this.save();
      }
    } catch (err) {
      console.error('Error loading database file:', err);
    }
    this.init();
  }

  async init() {
    this.updateOverdueStatuses();
    await this.syncFromSupabase(true);
  }

  async syncFromSupabase(force = false) {
    if (this._syncPromise) {
      return this._syncPromise;
    }

    const now = Date.now();
    // Cache for 500ms to deduplicate concurrent requests on page load
    if (!force && this._lastSyncTime && (now - this._lastSyncTime < 500)) {
      return this.data;
    }

    this._syncPromise = (async () => {
      try {
        const remoteData = await supabaseSync.loadAllFromSupabase();
        if (remoteData) {
          this.data = remoteData;
          this.updateOverdueStatuses();
          this.save();
        }
      } catch (e) {
        console.warn('⚠️ Supabase auto-fetch standby:', e.message);
      } finally {
        this._lastSyncTime = Date.now();
        this._syncPromise = null;
      }
      return this.data;
    })();

    return this._syncPromise;
  }

  save() {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save database file:', err);
    }
  }

  // Auto-calculate overdue borrowings & late fines
  updateOverdueStatuses() {
    const today = new Date().toISOString().slice(0, 10);
    let changed = false;

    this.data.borrowings.forEach((b) => {
      if ((b.status === 'DIPINJAM' || b.status === 'TERLAMBAT') && !b.tanggal_kembali) {
        if (b.tanggal_jatuh_tempo < today) {
          const diffDays = Math.ceil(
            (new Date(today) - new Date(b.tanggal_jatuh_tempo)) / (1000 * 60 * 60 * 24)
          );
          const newDenda = Math.max(0, diffDays * 1000); // Rp 1.000 / day
          if (b.status !== 'TERLAMBAT' || Number(b.denda) !== newDenda) {
            b.status = 'TERLAMBAT';
            b.denda = newDenda;
            b.updated_at = new Date().toISOString();
            changed = true;
            supabaseSync.syncBorrowing(b, 'upsert');
          }
        }
      } else if (b.status === 'TERLAMBAT' && b.tanggal_kembali) {
        // Returned while late
        const diffDays = Math.ceil(
          (new Date(b.tanggal_kembali) - new Date(b.tanggal_jatuh_tempo)) / (1000 * 60 * 60 * 24)
        );
        const newDenda = Math.max(0, diffDays * 1000);
        if (Number(b.denda) !== newDenda) {
          b.denda = newDenda;
          b.updated_at = new Date().toISOString();
          changed = true;
          supabaseSync.syncBorrowing(b, 'upsert');
        }
      }
    });

    if (changed) {
      this.save();
    }
  }

  // --- BOOKS (BUKU) ---
  getBooks() {
    return this.data.books.map((b) => ({ ...b }));
  }

  getBookById(id) {
    const book = this.data.books.find(
      (b) => b.id === Number(id) || b.kode_unik === id || b.kode_buku === id
    );
    if (!book) return null;
    return { ...book };
  }

  createBook(bookData) {
    const id = this.data.books.length ? Math.max(...this.data.books.map((b) => b.id)) + 1 : 1;
    const newBook = {
      id,
      nama_buku: bookData.nama_buku,
      penulis: bookData.penulis,
      penerbit: bookData.penerbit,
      tahun_terbit: Number(bookData.tahun_terbit) || new Date().getFullYear(),
      kategori: bookData.kategori,
      jumlah_stok: Number(bookData.jumlah_stok) || 0,
      deskripsi_buku: bookData.deskripsi_buku || '',
      kode_buku: bookData.kode_buku || `ISBN-${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      kode_unik: bookData.kode_unik || `BK-${String(id).padStart(4, '0')}`,
      cover_url: bookData.cover_url || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.data.books.push(newBook);
    this.save();
    supabaseSync.syncBook(newBook, 'upsert');
    return newBook;
  }

  updateBook(id, bookData) {
    const index = this.data.books.findIndex(
      (b) => b.id === Number(id) || b.kode_unik === id || b.kode_buku === id
    );
    if (index === -1) return null;
    this.data.books[index] = {
      ...this.data.books[index],
      ...bookData,
      jumlah_stok: bookData.jumlah_stok !== undefined ? Number(bookData.jumlah_stok) : this.data.books[index].jumlah_stok,
      tahun_terbit: bookData.tahun_terbit !== undefined ? Number(bookData.tahun_terbit) : this.data.books[index].tahun_terbit,
      updated_at: new Date().toISOString()
    };
    this.save();
    supabaseSync.syncBook(this.data.books[index], 'upsert');
    return this.data.books[index];
  }

  deleteBook(id) {
    const index = this.data.books.findIndex((b) => b.id === Number(id) || b.kode_unik === id);
    if (index === -1) return false;
    const removed = this.data.books.splice(index, 1)[0];
    this.save();
    if (removed) supabaseSync.syncBook(removed, 'delete');
    return true;
  }

  // --- STUDENTS (SISWA) ---
  getStudents() {
    return this.data.students.map((s) => {
      const activeLoans = this.data.borrowings.filter(
        (b) => b.kode_siswa === s.kode_unik && (b.status === 'DIPINJAM' || b.status === 'TERLAMBAT')
      ).length;
      return {
        ...s,
        password: s.password || '123456',
        total_pinjaman_aktif: activeLoans
      };
    });
  }

  getStudentById(id) {
    const student = this.data.students.find(
      (s) => s.id === Number(id) || s.kode_unik === id || s.email === id
    );
    if (!student) return null;
    return {
      ...student,
      password: student.password || '123456'
    };
  }

  createStudent(studentData) {
    // Gunakan max ID dari semua siswa yang ada (bukan length) agar tidak collision setelah Supabase sync
    const maxId = this.data.students.length
      ? Math.max(...this.data.students.map((s) => s.id))
      : 0;
    const id = maxId + 1;
    const year = new Date().getFullYear();

    // Buat kode_unik berbasis id yang dijamin unik
    let finalKodeUnik = studentData.kode_unik;
    if (!finalKodeUnik) {
      const base = `STD-${year}-${String(id).padStart(3, '0')}`;
      // Cek apakah kode sudah ada, jika ada tambah suffix timestamp
      const exists = this.data.students.some((s) => s.kode_unik === base);
      finalKodeUnik = exists
        ? `STD-${year}-${String(id).padStart(3, '0')}-${Date.now().toString().slice(-4)}`
        : base;
    }

    const newStudent = {
      id,
      nama: studentData.nama,
      kelas: studentData.kelas,
      tanggal_lahir: studentData.tanggal_lahir,
      nomor_telp: studentData.nomor_telp,
      email: studentData.email,
      alamat: studentData.alamat,
      kode_unik: finalKodeUnik,
      password: studentData.password || '123456',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.data.students.push(newStudent);
    this.save();
    supabaseSync.syncStudent(newStudent, 'upsert');
    return newStudent;
  }

  updateStudent(id, studentData) {
    const index = this.data.students.findIndex((s) => s.id === Number(id) || s.kode_unik === id);
    if (index === -1) return null;
    this.data.students[index] = {
      ...this.data.students[index],
      ...studentData,
      updated_at: new Date().toISOString()
    };
    this.save();
    supabaseSync.syncStudent(this.data.students[index], 'upsert');
    return this.data.students[index];
  }

  deleteStudent(id) {
    const index = this.data.students.findIndex((s) => s.id === Number(id) || s.kode_unik === id);
    if (index === -1) return false;
    const removed = this.data.students.splice(index, 1)[0];
    this.save();
    if (removed) supabaseSync.syncStudent(removed, 'delete');
    return true;
  }

  // --- BORROWINGS (PEMINJAMAN) ---
  getBorrowings() {
    this.updateOverdueStatuses();
    return this.data.borrowings.map((b) => {
      const student = this.data.students.find((s) => s.kode_unik === b.kode_siswa);
      const book = this.data.books.find(
        (bk) => bk.kode_unik === b.kode_buku || bk.kode_buku === b.kode_buku
      );

      // Calculate days remaining or days late
      const today = new Date().toISOString().slice(0, 10);
      let sisa_hari = 0;
      let terlambat_hari = 0;

      const due = new Date(b.tanggal_jatuh_tempo);
      const curr = b.tanggal_kembali ? new Date(b.tanggal_kembali) : new Date(today);
      const diffTime = due - curr;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) {
        terlambat_hari = Math.abs(diffDays);
      } else {
        sisa_hari = diffDays;
      }

      return {
        ...b,
        student_nama: student ? student.nama : 'Siswa Tidak Ditemukan',
        student_kelas: student ? student.kelas : '-',
        student_telp: student ? student.nomor_telp : '-',
        student_email: student ? student.email : '-',
        book_nama: book ? book.nama_buku : 'Buku Tidak Ditemukan',
        book_kategori: book ? book.kategori : '-',
        book_penulis: book ? book.penulis : '-',
        book_cover: book ? book.cover_url : '',
        sisa_hari,
        terlambat_hari
      };
    });
  }

  getBorrowingById(id) {
    const list = this.getBorrowings();
    return list.find((b) => b.id === Number(id) || b.kode_unik === id);
  }

  createBorrowing(borrowData) {
    const book = this.data.books.find(
      (b) => b.kode_unik === borrowData.kode_buku || b.kode_buku === borrowData.kode_buku || b.id === Number(borrowData.kode_buku)
    );
    if (!book) {
      throw new Error('Buku tidak ditemukan');
    }
    if (book.jumlah_stok <= 0) {
      throw new Error(`Stok buku "${book.nama_buku}" sudah habis.`);
    }

    const student = this.data.students.find(
      (s) => s.kode_unik === borrowData.kode_siswa || s.id === Number(borrowData.kode_siswa)
    );
    if (!student) {
      throw new Error('Data siswa/anggota tidak ditemukan');
    }

    // Decrement stock
    book.jumlah_stok = Math.max(0, book.jumlah_stok - 1);
    book.updated_at = new Date().toISOString();
    supabaseSync.syncBook(book, 'upsert');

    const id = this.data.borrowings.length
      ? Math.max(...this.data.borrowings.map((b) => b.id)) + 1
      : 1;

    const todayStr = new Date().toISOString().slice(0, 10);
    const pinjamDate = borrowData.tanggal_pinjam || todayStr;
    let durasiHari = Number(borrowData.durasi_hari) || 7;
    // Maksimal peminjaman buku adalah 7 hari
    if (durasiHari > 7) {
      durasiHari = 7;
    } else if (durasiHari < 1) {
      durasiHari = 1;
    }

    // Default duration: 7 days if not provided, capped at max 7 days
    let jatuhTempoDate = borrowData.tanggal_jatuh_tempo;
    if (!jatuhTempoDate) {
      const d = new Date(pinjamDate);
      d.setDate(d.getDate() + durasiHari);
      jatuhTempoDate = d.toISOString().slice(0, 10);
    } else {
      const p = new Date(pinjamDate);
      const j = new Date(jatuhTempoDate);
      const diffTime = j.getTime() - p.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > 7) {
        const maxD = new Date(pinjamDate);
        maxD.setDate(maxD.getDate() + 7);
        jatuhTempoDate = maxD.toISOString().slice(0, 10);
        durasiHari = 7;
      }
    }

    const yearMonth = new Date().toISOString().slice(0, 7).replace('-', '');
    const uniqueCode = borrowData.kode_unik || `PINJAM-${yearMonth}-${String(id).padStart(4, '0')}`;

    // Status: if specified (e.g. MENUNGGU_AMBIL) use it, otherwise default to DIPINJAM
    const status = borrowData.status || 'DIPINJAM';
    const tanggalRencanaAmbil = borrowData.tanggal_rencana_ambil || pinjamDate;

    const newBorrowing = {
      id,
      kode_siswa: student.kode_unik,
      kode_buku: book.kode_unik,
      tanggal_pinjam: pinjamDate,
      tanggal_jatuh_tempo: jatuhTempoDate,
      tanggal_rencana_ambil: tanggalRencanaAmbil,
      durasi_hari: durasiHari,
      tanggal_kembali: null,
      status: status,
      denda: 0,
      kode_unik: uniqueCode,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.data.borrowings.push(newBorrowing);
    supabaseSync.syncBorrowing(newBorrowing, 'upsert');

    // Auto-create log entry
    if (status === 'MENUNGGU_AMBIL') {
      this.createLog({
        kode_peminjaman: uniqueCode,
        nama_siswa: student.nama,
        nama_buku: book.nama_buku,
        aktivitas: 'Reservasi / Booking Buku',
        tanggal: todayStr,
        jam: new Date().toTimeString().slice(0, 8),
        keterangan: `Siswa ${student.nama} (${student.kelas}) mereservasi buku "${book.nama_buku}" dari kelas. Rencana ambil: ${tanggalRencanaAmbil}. Stok di-hold (sisa: ${book.jumlah_stok}).`
      });
    } else {
      this.createLog({
        kode_peminjaman: uniqueCode,
        nama_siswa: student.nama,
        nama_buku: book.nama_buku,
        aktivitas: 'Peminjaman Baru',
        tanggal: todayStr,
        jam: new Date().toTimeString().slice(0, 8),
        keterangan: `Siswa ${student.nama} (${student.kelas}) meminjam buku "${book.nama_buku}". Jatuh tempo: ${jatuhTempoDate}. Sisa stok: ${book.jumlah_stok}.`
      });
    }

    this.save();
    return this.getBorrowingById(newBorrowing.id);
  }

  handoverBorrowing(id) {
    const index = this.data.borrowings.findIndex(
      (b) => b.id === Number(id) || b.kode_unik === id
    );
    if (index === -1) {
      throw new Error('Data reservasi/peminjaman tidak ditemukan');
    }

    const borrowing = this.data.borrowings[index];
    if (borrowing.status !== 'MENUNGGU_AMBIL') {
      throw new Error(`Buku tidak dalam status menunggu ambil (Status saat ini: ${borrowing.status})`);
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const durasi = Number(borrowing.durasi_hari) || 7;
    const due = new Date();
    due.setDate(due.getDate() + durasi);
    const newDueDate = due.toISOString().slice(0, 10);

    borrowing.status = 'DIPINJAM';
    borrowing.tanggal_pinjam = todayStr;
    borrowing.tanggal_jatuh_tempo = newDueDate;
    borrowing.updated_at = new Date().toISOString();

    supabaseSync.syncBorrowing(borrowing, 'upsert');

    const student = this.data.students.find((s) => s.kode_unik === borrowing.kode_siswa);
    const book = this.data.books.find((b) => b.kode_unik === borrowing.kode_buku);

    this.createLog({
      kode_peminjaman: borrowing.kode_unik,
      nama_siswa: student ? student.nama : 'Siswa',
      nama_buku: book ? book.nama_buku : 'Buku',
      aktivitas: 'Penyerahan Buku (Serah Terima)',
      tanggal: todayStr,
      jam: new Date().toTimeString().slice(0, 8),
      keterangan: `Guru menyerahkan fisik buku "${book ? book.nama_buku : ''}" kepada ${student ? student.nama : ''}. Status aktif DIPINJAM s/d ${newDueDate}.`
    });

    this.save();
    return this.getBorrowingById(borrowing.id);
  }

  requestReturnBorrowing(id) {
    const index = this.data.borrowings.findIndex(
      (b) => b.id === Number(id) || b.kode_unik === id
    );
    if (index === -1) {
      throw new Error('Data peminjaman tidak ditemukan');
    }

    const borrowing = this.data.borrowings[index];
    if (borrowing.status !== 'DIPINJAM' && borrowing.status !== 'TERLAMBAT') {
      throw new Error(`Buku tidak dalam status dipinjam/terlambat (Status saat ini: ${borrowing.status})`);
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    borrowing.status = 'MENUNGGU_KEMBALI';
    borrowing.updated_at = new Date().toISOString();

    supabaseSync.syncBorrowing(borrowing, 'upsert');

    const student = this.data.students.find((s) => s.kode_unik === borrowing.kode_siswa);
    const book = this.data.books.find((b) => b.kode_unik === borrowing.kode_buku);

    this.createLog({
      kode_peminjaman: borrowing.kode_unik,
      nama_siswa: student ? student.nama : 'Siswa',
      nama_buku: book ? book.nama_buku : 'Buku',
      aktivitas: 'Pengajuan Pengembalian',
      tanggal: todayStr,
      jam: new Date().toTimeString().slice(0, 8),
      keterangan: `Siswa ${student ? student.nama : ''} mengajukan pengembalian buku "${book ? book.nama_buku : ''}". Menunggu verifikasi fisik oleh guru.`
    });

    this.save();
    return this.getBorrowingById(borrowing.id);
  }

  cancelBorrowing(id, reason = '') {
    const index = this.data.borrowings.findIndex(
      (b) => b.id === Number(id) || b.kode_unik === id
    );
    if (index === -1) {
      throw new Error('Data peminjaman/reservasi tidak ditemukan');
    }

    const borrowing = this.data.borrowings[index];
    if (borrowing.status !== 'MENUNGGU_AMBIL') {
      throw new Error('Hanya reservasi berstatus "Menunggu Ambil" yang dapat dibatalkan');
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    borrowing.status = 'DIBATALKAN';
    borrowing.updated_at = new Date().toISOString();

    // Increment back stock
    const book = this.data.books.find((b) => b.kode_unik === borrowing.kode_buku);
    if (book) {
      book.jumlah_stok += 1;
      book.updated_at = new Date().toISOString();
      supabaseSync.syncBook(book, 'upsert');
    }

    supabaseSync.syncBorrowing(borrowing, 'upsert');

    const student = this.data.students.find((s) => s.kode_unik === borrowing.kode_siswa);

    this.createLog({
      kode_peminjaman: borrowing.kode_unik,
      nama_siswa: student ? student.nama : 'Siswa',
      nama_buku: book ? book.nama_buku : 'Buku',
      aktivitas: 'Pembatalan Reservasi',
      tanggal: todayStr,
      jam: new Date().toTimeString().slice(0, 8),
      keterangan: `Reservasi buku "${book ? book.nama_buku : ''}" oleh ${student ? student.nama : ''} dibatalkan. Stok buku dikembalikan (+1). ${reason ? `Alasan: ${reason}` : ''}`
    });

    this.save();
    return this.getBorrowingById(borrowing.id);
  }

  returnBorrowing(id, returnData = {}) {
    const index = this.data.borrowings.findIndex(
      (b) => b.id === Number(id) || b.kode_unik === id
    );
    if (index === -1) {
      throw new Error('Data peminjaman tidak ditemukan');
    }

    const borrowing = this.data.borrowings[index];
    if (borrowing.status === 'DIKEMBALIKAN') {
      throw new Error('Buku sudah pernah dikembalikan sebelumnya');
    }
    if (borrowing.status === 'DIBATALKAN') {
      throw new Error('Peminjaman ini telah dibatalkan');
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const returnDate = returnData.tanggal_kembali || todayStr;

    // Calculate fine if returned late
    let denda = 0;
    if (returnDate > borrowing.tanggal_jatuh_tempo) {
      const diffDays = Math.ceil(
        (new Date(returnDate) - new Date(borrowing.tanggal_jatuh_tempo)) / (1000 * 60 * 60 * 24)
      );
      denda = diffDays * 1000;
    }

    borrowing.tanggal_kembali = returnDate;
    borrowing.status = 'DIKEMBALIKAN';
    borrowing.denda = denda;
    borrowing.updated_at = new Date().toISOString();

    // Increment stock
    const book = this.data.books.find((b) => b.kode_unik === borrowing.kode_buku);
    if (book) {
      book.jumlah_stok += 1;
      book.updated_at = new Date().toISOString();
      supabaseSync.syncBook(book, 'upsert');
    }

    supabaseSync.syncBorrowing(borrowing, 'upsert');

    const student = this.data.students.find((s) => s.kode_unik === borrowing.kode_siswa);

    // Auto-create log entry
    this.createLog({
      kode_peminjaman: borrowing.kode_unik,
      nama_siswa: student ? student.nama : 'Siswa',
      nama_buku: book ? book.nama_buku : 'Buku',
      aktivitas: 'Verifikasi Pengembalian Buku',
      tanggal: todayStr,
      jam: new Date().toTimeString().slice(0, 8),
      keterangan: `Guru memverifikasi dan menerima kembali buku "${book ? book.nama_buku : ''}" dari ${student ? student.nama : ''}.${
        denda > 0 ? ` Denda keterlambatan: Rp ${denda.toLocaleString('id-ID')}` : ' Tepat waktu tanpa denda.'
      }`
    });

    this.save();
    return this.getBorrowingById(borrowing.id);
  }

  extendBorrowing(id, days = 7) {
    const index = this.data.borrowings.findIndex(
      (b) => b.id === Number(id) || b.kode_unik === id
    );
    if (index === -1) {
      throw new Error('Data peminjaman tidak ditemukan');
    }

    const borrowing = this.data.borrowings[index];
    if (borrowing.status === 'DIKEMBALIKAN') {
      throw new Error('Peminjaman sudah selesai dikembalikan, tidak dapat diperpanjang');
    }

    const safeDays = Math.min(Math.max(1, Number(days) || 7), 7);
    const currentDue = new Date(borrowing.tanggal_jatuh_tempo);
    currentDue.setDate(currentDue.getDate() + safeDays);
    const newDueDate = currentDue.toISOString().slice(0, 10);
    const oldDueDate = borrowing.tanggal_jatuh_tempo;

    borrowing.tanggal_jatuh_tempo = newDueDate;

    // Recalculate status
    const todayStr = new Date().toISOString().slice(0, 10);
    if (newDueDate >= todayStr) {
      borrowing.status = 'DIPINJAM';
      borrowing.denda = 0;
    }
    borrowing.updated_at = new Date().toISOString();
    supabaseSync.syncBorrowing(borrowing, 'upsert');

    const student = this.data.students.find((s) => s.kode_unik === borrowing.kode_siswa);
    const book = this.data.books.find((b) => b.kode_unik === borrowing.kode_buku);

    this.createLog({
      kode_peminjaman: borrowing.kode_unik,
      nama_siswa: student ? student.nama : 'Siswa',
      nama_buku: book ? book.nama_buku : 'Buku',
      aktivitas: 'Perpanjangan Tenggat',
      tanggal: todayStr,
      jam: new Date().toTimeString().slice(0, 8),
      keterangan: `Masa pinjam diperpanjang +${safeDays} hari dari ${oldDueDate} menjadi ${newDueDate}.`
    });

    this.save();
    return this.getBorrowingById(borrowing.id);
  }

  async sendReminder(id, method = 'WhatsApp', customNote = '') {
    const borrowing = this.getBorrowingById(id);
    if (!borrowing) {
      throw new Error('Data peminjaman tidak ditemukan');
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const phone = formatIndonesianPhone(borrowing.student_telp);
    const message = generateReminderMessage(borrowing, customNote);
    const whatsappUrl = createWhatsAppDirectUrl(phone, message);

    this.createLog({
      kode_peminjaman: borrowing.kode_unik,
      nama_siswa: borrowing.student_nama,
      nama_buku: borrowing.book_nama,
      aktivitas: 'Kirim Pengingat',
      tanggal: todayStr,
      jam: new Date().toTimeString().slice(0, 8),
      keterangan: `Pesan pengingat dikirim via ${method} ke ${phone || borrowing.student_email || '-'}. Status: ${borrowing.status}, Jatuh Tempo: ${borrowing.tanggal_jatuh_tempo}.`
    });

    this.save();
    return {
      success: true,
      message: `Notifikasi pengingat berhasil dikirim ke ${borrowing.student_nama} via ${method}`,
      recipient: phone || borrowing.student_email,
      phone,
      whatsappUrl,
      previewMessage: message
    };
  }

  // --- LOGS ---
  getLogs() {
    return [...this.data.logs].reverse(); // newest first
  }

  createLog(logData) {
    const id = this.data.logs.length ? Math.max(...this.data.logs.map((l) => l.id)) + 1 : 1;
    const newLog = {
      id,
      kode_peminjaman: logData.kode_peminjaman || '-',
      nama_siswa: logData.nama_siswa || '-',
      nama_buku: logData.nama_buku || '-',
      aktivitas: logData.aktivitas || 'Aktivitas Umum',
      tanggal: logData.tanggal || new Date().toISOString().slice(0, 10),
      jam: logData.jam || new Date().toTimeString().slice(0, 8),
      keterangan: logData.keterangan || '',
      kode_unik: logData.kode_unik || `LOG-${Math.floor(100000 + Math.random() * 900000)}`,
      created_at: new Date().toISOString()
    };
    this.data.logs.push(newLog);
    this.save();
    supabaseSync.syncLog(newLog);
    return newLog;
  }

  // --- STATS & ANALYTICS ---
  getStats() {
    this.updateOverdueStatuses();
    const totalBuku = this.data.books.reduce((acc, b) => acc + (Number(b.jumlah_stok) || 0), 0);
    const totalJudul = this.data.books.length;
    const totalSiswa = this.data.students.length;

    const dipinjam = this.data.borrowings.filter((b) => b.status === 'DIPINJAM').length;
    const terlambat = this.data.borrowings.filter((b) => b.status === 'TERLAMBAT').length;
    const dikembalikan = this.data.borrowings.filter((b) => b.status === 'DIKEMBALIKAN').length;
    const menungguAmbil = this.data.borrowings.filter((b) => b.status === 'MENUNGGU_AMBIL').length;
    const menungguKembali = this.data.borrowings.filter((b) => b.status === 'MENUNGGU_KEMBALI').length;
    const dibatalkan = this.data.borrowings.filter((b) => b.status === 'DIBATALKAN').length;
    const totalPeminjaman = this.data.borrowings.length;

    // Upcoming due soon (within 3 days)
    const today = new Date();
    const threeDaysLater = new Date();
    threeDaysLater.setDate(today.getDate() + 3);
    const todayStr = today.toISOString().slice(0, 10);
    const threeDaysStr = threeDaysLater.toISOString().slice(0, 10);

    const mendekatiTenggat = this.data.borrowings.filter(
      (b) =>
        b.status === 'DIPINJAM' &&
        b.tanggal_jatuh_tempo >= todayStr &&
        b.tanggal_jatuh_tempo <= threeDaysStr
    ).length;

    // Popular categories
    const categoryMap = {};
    this.data.books.forEach((b) => {
      categoryMap[b.kategori] = (categoryMap[b.kategori] || 0) + 1;
    });

    return {
      totalBuku,
      totalJudul,
      totalSiswa,
      activeLoans: dipinjam,
      overdueLoans: terlambat,
      returnedLoans: dikembalikan,
      menungguAmbil,
      menungguKembali,
      dibatalkan,
      totalPeminjaman,
      mendekatiTenggat,
      categories: categoryMap,
      recentLogs: this.data.logs.slice(-6).reverse()
    };
  }
}

export const db = new Database();
export default db;
