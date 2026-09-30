import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// GET all borrowings with extensive filters
router.get('/', (req, res) => {
  try {
    let list = db.getBorrowings();
    const { status, search, kode_siswa, kode_buku, sort } = req.query;

    if (status && status !== 'ALL') {
      list = list.filter((b) => b.status.toUpperCase() === status.toUpperCase());
    }

    if (kode_siswa) {
      list = list.filter((b) => b.kode_siswa === kode_siswa);
    }

    if (kode_buku) {
      list = list.filter((b) => b.kode_buku === kode_buku);
    }

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (b) =>
          b.kode_unik.toLowerCase().includes(q) ||
          b.student_nama.toLowerCase().includes(q) ||
          b.book_nama.toLowerCase().includes(q) ||
          b.kode_siswa.toLowerCase().includes(q) ||
          b.kode_buku.toLowerCase().includes(q) ||
          (b.student_kelas && b.student_kelas.toLowerCase().includes(q))
      );
    }

    // Sorting
    if (sort === 'oldest') {
      list.sort((a, b) => new Date(a.tanggal_pinjam) - new Date(b.tanggal_pinjam));
    } else if (sort === 'due_soon') {
      list.sort((a, b) => new Date(a.tanggal_jatuh_tempo) - new Date(b.tanggal_jatuh_tempo));
    } else {
      // default: newest
      list.sort((a, b) => new Date(b.created_at || b.tanggal_pinjam) - new Date(a.created_at || a.tanggal_pinjam));
    }

    res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET reminders list (overdue or due within 3 days)
router.get('/reminders', (req, res) => {
  try {
    const list = db.getBorrowings();
    const today = new Date().toISOString().slice(0, 10);
    const threeDaysLater = new Date();
    threeDaysLater.setDate(threeDaysLater.getDate() + 3);
    const threeDaysStr = threeDaysLater.toISOString().slice(0, 10);

    const overdue = list.filter((b) => b.status === 'TERLAMBAT');
    const dueSoon = list.filter(
      (b) =>
        b.status === 'DIPINJAM' &&
        b.tanggal_jatuh_tempo >= today &&
        b.tanggal_jatuh_tempo <= threeDaysStr
    );
    const dueToday = list.filter(
      (b) => b.status === 'DIPINJAM' && b.tanggal_jatuh_tempo === today
    );

    res.json({
      success: true,
      data: {
        total_alert: overdue.length + dueSoon.length,
        overdue,
        dueSoon,
        dueToday
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single borrowing
router.get('/:id', (req, res) => {
  try {
    const item = db.getBorrowingById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Peminjaman tidak ditemukan' });
    }

    // Related logs
    const logs = db.getLogs().filter((l) => l.kode_peminjaman === item.kode_unik);

    res.json({ success: true, data: { ...item, logs } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST borrow / reserve book
router.post('/', (req, res) => {
  try {
    const {
      kode_siswa,
      kode_buku,
      tanggal_pinjam,
      tanggal_jatuh_tempo,
      durasi_hari,
      kode_unik,
      status,
      tanggal_rencana_ambil
    } = req.body;

    if (!kode_siswa || !kode_buku) {
      return res.status(400).json({
        success: false,
        error: 'kode_siswa dan kode_buku wajib diisi'
      });
    }

    if (durasi_hari && Number(durasi_hari) > 7) {
      return res.status(400).json({
        success: false,
        error: 'Maksimal masa peminjaman buku adalah 7 hari'
      });
    }

    if (tanggal_pinjam && tanggal_jatuh_tempo) {
      const p = new Date(tanggal_pinjam);
      const j = new Date(tanggal_jatuh_tempo);
      const diffDays = Math.round((j - p) / (1000 * 60 * 60 * 24));
      if (diffDays > 7) {
        return res.status(400).json({
          success: false,
          error: 'Masa peminjaman buku maksimal hanya 7 hari'
        });
      }
    }

    const newBorrowing = db.createBorrowing({
      kode_siswa,
      kode_buku,
      tanggal_pinjam,
      tanggal_jatuh_tempo,
      durasi_hari,
      kode_unik,
      status,
      tanggal_rencana_ambil
    });

    res.status(201).json({
      success: true,
      message:
        status === 'MENUNGGU_AMBIL'
          ? 'Reservasi buku berhasil dibuat! Silakan ambil di meja guru/perpus.'
          : 'Peminjaman buku berhasil dicatat',
      data: newBorrowing
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PUT handover book (Guru serahkan buku ke siswa)
router.put('/:id/handover', (req, res) => {
  try {
    const item = db.handoverBorrowing(req.params.id);
    res.json({
      success: true,
      message: `Fisik buku berhasil diserahkan ke ${item.student_nama}. Status kini DIPINJAM.`,
      data: item
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PUT request return (Murid ajukan pengembalian)
router.put('/:id/request-return', (req, res) => {
  try {
    const item = db.requestReturnBorrowing(req.params.id);
    res.json({
      success: true,
      message: 'Pengajuan pengembalian berhasil dikirim. Silakan serahkan buku ke guru untuk verifikasi.',
      data: item
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PUT cancel reservation (Batalkan reservasi)
router.put('/:id/cancel', (req, res) => {
  try {
    const { reason } = req.body || {};
    const item = db.cancelBorrowing(req.params.id, reason);
    res.json({
      success: true,
      message: 'Reservasi buku berhasil dibatalkan dan stok telah dikembalikan.',
      data: item
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PUT return book / verify return
router.put('/:id/return', (req, res) => {
  try {
    const { tanggal_kembali } = req.body;
    const returned = db.returnBorrowing(req.params.id, { tanggal_kembali });

    res.json({
      success: true,
      message: 'Pengembalian buku berhasil diverifikasi dan stok telah ditambahkan.',
      data: returned
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

router.put('/:id/verify-return', (req, res) => {
  try {
    const { tanggal_kembali } = req.body;
    const returned = db.returnBorrowing(req.params.id, { tanggal_kembali });

    res.json({
      success: true,
      message: 'Pengembalian buku berhasil diverifikasi oleh guru.',
      data: returned
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PUT extend borrowing
router.put('/:id/extend', (req, res) => {
  try {
    const rawDays = Number(req.body.days) || 7;
    if (rawDays > 7) {
      return res.status(400).json({
        success: false,
        error: 'Perpanjangan masa pinjam maksimal 7 hari'
      });
    }
    const days = Math.min(Math.max(1, rawDays), 7);
    const extended = db.extendBorrowing(req.params.id, days);

    res.json({
      success: true,
      message: `Masa peminjaman berhasil diperpanjang +${days} hari`,
      data: extended
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST send reminder
router.post('/:id/remind', async (req, res) => {
  try {
    const { method = 'WhatsApp', customNote = '' } = req.body;
    const result = await db.sendReminder(req.params.id, method, customNote);
    res.json(result);
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

export default router;
