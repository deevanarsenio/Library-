import supabase from './supabaseClient.js';

export class SupabaseSync {
  constructor() {
    this.isAvailable = false;
    this._writeQueue = Promise.resolve();
  }

  _enqueueWrite(label, fn) {
    const run = async () => {
      if (!this.isAvailable) {
        const ok = await this.checkConnection();
        if (!ok) {
          console.warn(`⚠️ Supabase tidak tersedia (${label}), perubahan hanya disimpan lokal.`);
          return { success: false, error: 'Supabase unavailable' };
        }
      }
      try {
        return await fn();
      } catch (e) {
        console.error(`❌ Supabase ${label} exception:`, e.message);
        return { success: false, error: e.message };
      }
    };
    const queued = this._writeQueue.then(run, run);
    this._writeQueue = queued.catch(() => {});
    return queued;
  }

  async flush() {
    await this._writeQueue;
  }

  async checkConnection() {
    try {
      const { error } = await supabase.from('buku').select('id').limit(1);
      if (error) {
        this.isAvailable = false;
        console.error('❌ Supabase checkConnection error:', error.message);
        return false;
      }
      this.isAvailable = true;
      return true;
    } catch (e) {
      this.isAvailable = false;
      console.error('❌ Supabase checkConnection exception:', e.message);
      return false;
    }
  }

  async loadAllFromSupabase() {
    try {
      await this.flush();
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
        console.warn('⚠️ Gagal mengambil beberapa tabel dari Supabase:', {
          buku: booksRes.error?.message,
          student: studentsRes.error?.message,
          peminjaman: borrowingsRes.error?.message,
          log: logsRes.error?.message
        });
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
  syncBook(book, action = 'upsert') {
    return this._enqueueWrite('syncBook', async () => {
      const { error } =
        action === 'delete'
          ? await supabase.from('buku').delete().match({ id: book.id })
          : await supabase.from('buku').upsert({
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
              ...(book.created_at ? { created_at: book.created_at } : {}),
              updated_at: new Date().toISOString()
            });
      if (error) {
        console.error('❌ Supabase syncBook error:', error.message);
        return { success: false, error: error.message };
      }
      return { success: true };
    });
  }

  syncStudent(student, action = 'upsert') {
    return this._enqueueWrite('syncStudent', async () => {
      const { error } =
        action === 'delete'
          ? await supabase.from('student').delete().match({ id: student.id })
          : await supabase.from('student').upsert({
              id: student.id,
              nama: student.nama,
              kelas: student.kelas,
              tanggal_lahir: student.tanggal_lahir,
              nomor_telp: student.nomor_telp,
              email: student.email,
              alamat: student.alamat,
              kode_unik: student.kode_unik,
              password: student.password || '123456',
              ...(student.created_at ? { created_at: student.created_at } : {}),
              updated_at: new Date().toISOString()
            });
      if (error) {
        console.error('❌ Supabase syncStudent error:', error.message);
        return { success: false, error: error.message };
      }
      return { success: true };
    });
  }

  syncBorrowing(borrowing, action = 'upsert') {
    return this._enqueueWrite('syncBorrowing', async () => {
      const { error } =
        action === 'delete'
          ? await supabase.from('peminjaman').delete().match({ id: borrowing.id })
          : await supabase.from('peminjaman').upsert({
              id: borrowing.id,
              kode_siswa: borrowing.kode_siswa,
              kode_buku: borrowing.kode_buku,
              tanggal_pinjam: borrowing.tanggal_pinjam,
              tanggal_jatuh_tempo: borrowing.tanggal_jatuh_tempo,
              tanggal_kembali: borrowing.tanggal_kembali,
              status: borrowing.status,
              denda: borrowing.denda,
              kode_unik: borrowing.kode_unik,
              ...(borrowing.created_at ? { created_at: borrowing.created_at } : {}),
              updated_at: new Date().toISOString()
            });
      if (error) {
        console.error('❌ Supabase syncBorrowing error:', error.message);
        return { success: false, error: error.message };
      }
      return { success: true };
    });
  }

  syncLog(log) {
    return this._enqueueWrite('syncLog', async () => {
      const { error } = await supabase.from('log').upsert({
        id: log.id,
        kode_peminjaman: log.kode_peminjaman,
        nama_siswa: log.nama_siswa,
        nama_buku: log.nama_buku,
        aktivitas: log.aktivitas,
        tanggal: log.tanggal,
        jam: log.jam,
        keterangan: log.keterangan,
        kode_unik: log.kode_unik,
        ...(log.created_at ? { created_at: log.created_at } : {})
      });
      if (error) {
        console.error('❌ Supabase syncLog error:', error.message);
        return { success: false, error: error.message };
      }
      return { success: true };
    });
  }
}

export const supabaseSync = new SupabaseSync();
export default supabaseSync;
