import db from '../db/database.js';

export function logActivity({
  kode_peminjaman = '-',
  nama_siswa = '-',
  nama_buku = '-',
  aktivitas = 'Aktivitas Sistem',
  keterangan = ''
}) {
  const today = new Date();
  const tanggal = today.toISOString().slice(0, 10);
  const jam = today.toTimeString().slice(0, 8);

  return db.createLog({
    kode_peminjaman,
    nama_siswa,
    nama_buku,
    aktivitas,
    tanggal,
    jam,
    keterangan
  });
}
