import supabase from './db/supabaseClient.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'db/data.json');

async function clearData() {
  console.log('🧹 Mulai membersihkan data dummy...');

  try {
    // 1. Clear Supabase Tables
    console.log('🗑️ Menghapus data dari Supabase Cloud...');
    
    // Peminjaman first (dependent on books and students)
    const { error: errBorrow } = await supabase.from('peminjaman').delete().neq('id', 0);
    if (errBorrow) console.warn('Peminjaman delete warn:', errBorrow.message);
    else console.log('✅ Tabel peminjaman di Supabase berhasil dikosongkan');

    // Logs
    const { error: errLogs } = await supabase.from('log').delete().neq('id', 0);
    if (errLogs) console.warn('Log delete warn:', errLogs.message);
    else console.log('✅ Tabel log di Supabase berhasil dikosongkan');

    // Buku
    const { error: errBooks } = await supabase.from('buku').delete().neq('id', 0);
    if (errBooks) console.warn('Buku delete warn:', errBooks.message);
    else console.log('✅ Tabel buku di Supabase berhasil dikosongkan');

    // Student
    const { error: errStudents } = await supabase.from('student').delete().neq('id', 0);
    if (errStudents) console.warn('Student delete warn:', errStudents.message);
    else console.log('✅ Tabel student di Supabase berhasil dikosongkan');

    // 2. Clear Local data.json
    const emptyData = {
      books: [],
      students: [],
      borrowings: [],
      logs: []
    };

    fs.writeFileSync(DATA_FILE, JSON.stringify(emptyData, null, 2), 'utf-8');
    console.log('✅ File lokal server/db/data.json berhasil di-reset');

    console.log('🎉 Pembersihan selesai! Semua data palsu/dummy telah dihapus secara permanen.');
  } catch (err) {
    console.error('❌ Terjadi kesalahan saat menghapus data:', err);
  }
}

clearData();
