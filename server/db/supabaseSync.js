import supabase from './supabaseClient.js';

export class SupabaseSync {
  constructor() {
    this.isAvailable = false;
  }

  async checkConnection() {
    try {
      const { data, error } = await supabase.from('buku').select('id').limit(1);
      if (error) {
        this.isAvailable = false;
        return false;
      }
      this.isAvailable = true;
      return true;
    } catch (e) {
      this.isAvailable = false;
      return false;
    }
  }

  async loadAllFromSupabase() {
    try {
      const isConnected = await this.checkConnection();
      if (!isConnected) return null;

      const [booksRes, studentsRes, borrowingsRes, logsRes] = await Promise.all([
        supabase.from('buku').select('*').order('id', { ascending: true }),
        supabase.from('student').select('*').order('id', { ascending: true }),
        supabase.from('peminjaman').select('*').order('id', { ascending: true }),
        supabase.from('log').select('*').order('id', { ascending: true })
      ]);

      if (
        booksRes.error ||
        studentsRes.error ||
        borrowingsRes.error ||
        logsRes.error
      ) {
        console.warn('⚠️ Gagal mengambil beberapa tabel dari Supabase');
        return null;
      }

      const books = (booksRes.data || []).map(({ rak_id, ...book }) => book);

      return {
        books,
        students: studentsRes.data || [],
        borrowings: borrowingsRes.data || [],
        logs: logsRes.data || []
      };
    } catch (err) {
      console.error('Error saat load data dari Supabase:', err.message);
      return null;
    }
  }

  // --- SYNC INSERT / UPDATE / DELETE TO SUPABASE ---
  async syncBook(book, action = 'upsert') {
    if (!this.isAvailable) return;
    try {
      if (action === 'delete') {
        await supabase.from('buku').delete().match({ id: book.id });
      } else {
        await supabase.from('buku').upsert({
          id: book.id,
          nama_buku: book.nama_buku,
          penulis: book.penulis,
          penerbit: book.penerbit,
          tahun_terbit: book.tahun_terbit,
          kategori: book.kategori,
          jumlah_stok: book.jumlah_stok,
          deskripsi_buku: book.deskripsi_buku,
          kode_buku: book.kode_buku,
          kode_unik: book.kode_unik,
          cover_url: book.cover_url,
          updated_at: new Date().toISOString()
        });
      }
    } catch (e) {
      console.error('Supabase syncBook error:', e.message);
    }
  }

  async syncStudent(student, action = 'upsert') {
    if (!this.isAvailable) return;
    try {
      if (action === 'delete') {
        await supabase.from('student').delete().match({ id: student.id });
      } else {
        await supabase.from('student').upsert({
          id: student.id,
          nama: student.nama,
          kelas: student.kelas,
          tanggal_lahir: student.tanggal_lahir,
          nomor_telp: student.nomor_telp,
          email: student.email,
          alamat: student.alamat,
          kode_unik: student.kode_unik,
          password: student.password || '123456',
          updated_at: new Date().toISOString()
        });
      }
    } catch (e) {
      console.error('Supabase syncStudent error:', e.message);
    }
  }

  async syncBorrowing(borrowing, action = 'upsert') {
    if (!this.isAvailable) return;
    try {
      if (action === 'delete') {
        await supabase.from('peminjaman').delete().match({ id: borrowing.id });
      } else {
        await supabase.from('peminjaman').upsert({
          id: borrowing.id,
          kode_siswa: borrowing.kode_siswa,
          kode_buku: borrowing.kode_buku,
          tanggal_pinjam: borrowing.tanggal_pinjam,
          tanggal_jatuh_tempo: borrowing.tanggal_jatuh_tempo,
          tanggal_kembali: borrowing.tanggal_kembali,
          status: borrowing.status,
          denda: borrowing.denda,
          kode_unik: borrowing.kode_unik,
          updated_at: new Date().toISOString()
        });
      }
    } catch (e) {
      console.error('Supabase syncBorrowing error:', e.message);
    }
  }

  async syncLog(log) {
    if (!this.isAvailable) return;
    try {
      await supabase.from('log').upsert({
        id: log.id,
        kode_peminjaman: log.kode_peminjaman,
        nama_siswa: log.nama_siswa,
        nama_buku: log.nama_buku,
        aktivitas: log.aktivitas,
        tanggal: log.tanggal,
        jam: log.jam,
        keterangan: log.keterangan,
        kode_unik: log.kode_unik
      });
    } catch (e) {
      console.error('Supabase syncLog error:', e.message);
    }
  }
}

export const supabaseSync = new SupabaseSync();
export default supabaseSync;
