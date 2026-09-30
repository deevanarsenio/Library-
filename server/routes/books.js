import express from 'express';
import db from '../db/database.js';
import { generateBookCode } from '../utils/codeGenerator.js';
import { logActivity } from '../utils/logger.js';

const router = express.Router();

// GET all books with filtering
router.get('/', (req, res) => {
  try {
    let books = db.getBooks();
    const { search, kategori, stock_status } = req.query;

    if (search) {
      const q = search.toLowerCase();
      books = books.filter(
        (b) =>
          b.nama_buku.toLowerCase().includes(q) ||
          b.penulis.toLowerCase().includes(q) ||
          b.penerbit.toLowerCase().includes(q) ||
          b.kode_buku.toLowerCase().includes(q) ||
          b.kode_unik.toLowerCase().includes(q)
      );
    }

    if (kategori) {
      books = books.filter((b) => b.kategori.toLowerCase() === kategori.toLowerCase());
    }

    if (stock_status === 'available') {
      books = books.filter((b) => b.jumlah_stok > 0);
    } else if (stock_status === 'empty') {
      books = books.filter((b) => b.jumlah_stok <= 0);
    }

    res.json({ success: true, count: books.length, data: books });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET book by id or code
router.get('/:id', (req, res) => {
  try {
    const book = db.getBookById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, error: 'Buku tidak ditemukan' });
    }
    res.json({ success: true, data: book });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create book
router.post('/', (req, res) => {
  try {
    const {
      nama_buku,
      penulis,
      penerbit,
      tahun_terbit,
      kategori,
      jumlah_stok,
      deskripsi_buku,
      kode_buku,
      kode_unik,
      cover_url
    } = req.body;

    if (!nama_buku || !penulis || !penerbit || !kategori) {
      return res.status(400).json({
        success: false,
        error: 'nama_buku, penulis, penerbit, dan kategori wajib diisi'
      });
    }

    const currentCount = db.data.books.length;
    const finalKodeUnik = kode_unik || generateBookCode(currentCount + 1);

    const newBook = db.createBook({
      nama_buku,
      penulis,
      penerbit,
      tahun_terbit: Number(tahun_terbit) || new Date().getFullYear(),
      kategori,
      jumlah_stok: Number(jumlah_stok) !== undefined ? Number(jumlah_stok) : 1,
      deskripsi_buku: deskripsi_buku || '',
      kode_buku: kode_buku || `ISBN-${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      kode_unik: finalKodeUnik,
      cover_url: cover_url || ''
    });

    logActivity({
      nama_buku: newBook.nama_buku,
      aktivitas: 'Tambah Buku',
      keterangan: `Menambahkan buku baru "${newBook.nama_buku}" (${newBook.kode_unik}) oleh ${newBook.penulis} stok ${newBook.jumlah_stok}.`
    });

    res.status(201).json({ success: true, data: newBook });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT update book
router.put('/:id', (req, res) => {
  try {
    const updated = db.updateBook(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Buku tidak ditemukan' });
    }

    logActivity({
      nama_buku: updated.nama_buku,
      aktivitas: 'Ubah Buku',
      keterangan: `Memperbarui info buku "${updated.nama_buku}" (${updated.kode_unik}), stok sekarang: ${updated.jumlah_stok}.`
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE book
router.delete('/:id', (req, res) => {
  try {
    const target = db.getBookById(req.params.id);
    const deleted = db.deleteBook(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Buku tidak ditemukan' });
    }

    if (target) {
      logActivity({
        nama_buku: target.nama_buku,
        aktivitas: 'Hapus Buku',
        keterangan: `Menghapus buku "${target.nama_buku}" (${target.kode_unik}) dari katalog.`
      });
    }

    res.json({ success: true, message: 'Buku berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
