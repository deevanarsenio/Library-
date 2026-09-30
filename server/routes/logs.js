import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// GET all logs
router.get('/', (req, res) => {
  try {
    let logs = db.getLogs();
    const { search, aktivitas, limit } = req.query;

    if (search) {
      const q = search.toLowerCase();
      logs = logs.filter(
        (l) =>
          l.nama_siswa.toLowerCase().includes(q) ||
          l.nama_buku.toLowerCase().includes(q) ||
          l.kode_peminjaman.toLowerCase().includes(q) ||
          l.kode_unik.toLowerCase().includes(q) ||
          l.keterangan.toLowerCase().includes(q)
      );
    }

    if (aktivitas) {
      logs = logs.filter((l) => l.aktivitas.toLowerCase() === aktivitas.toLowerCase());
    }

    if (limit) {
      logs = logs.slice(0, Number(limit));
    }

    res.json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST custom log (if needed)
router.post('/', (req, res) => {
  try {
    const { kode_peminjaman, nama_siswa, nama_buku, aktivitas, keterangan } = req.body;
    const log = db.createLog({
      kode_peminjaman,
      nama_siswa,
      nama_buku,
      aktivitas,
      keterangan
    });
    res.status(201).json({ success: true, data: log });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
