import express from 'express';
import db from '../db/database.js';
import { generateStudentCode } from '../utils/codeGenerator.js';
import { logActivity } from '../utils/logger.js';

const router = express.Router();

// GET all students
router.get('/', (req, res) => {
  try {
    let students = db.getStudents();
    const { search, kelas } = req.query;

    if (search) {
      const q = search.toLowerCase();
      students = students.filter(
        (s) =>
          s.nama.toLowerCase().includes(q) ||
          s.kelas.toLowerCase().includes(q) ||
          s.kode_unik.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.nomor_telp.includes(q)
      );
    }

    if (kelas) {
      students = students.filter((s) => s.kelas.toLowerCase().includes(kelas.toLowerCase()));
    }

    res.json({ success: true, count: students.length, data: students });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST login student with password
router.post('/login', (req, res) => {
  try {
    const { student_id, password } = req.body;
    if (!student_id || !password) {
      return res.status(400).json({ success: false, error: 'ID siswa dan password wajib diisi' });
    }

    const student = db.getStudentById(student_id);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Profil siswa tidak ditemukan' });
    }

    // Password dari database (default '123456' jika belum diset)
    const expectedPassword = student.password || '123456';
    if (password !== expectedPassword) {
      return res.status(401).json({ success: false, error: 'Password siswa salah!' });
    }

    // Jangan kirim password ke client
    const { password: _pw, ...safeStudent } = student;
    res.json({
      success: true,
      message: `Login berhasil sebagai ${student.nama}`,
      data: safeStudent
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST change student password
router.post('/:id/change-password', (req, res) => {
  try {
    const { old_password, new_password } = req.body;
    const student = db.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Data siswa tidak ditemukan' });
    }

    const expectedPassword = student.password || '123456';
    if (old_password !== expectedPassword) {
      return res.status(400).json({ success: false, error: 'Password lama siswa tidak cocok!' });
    }

    if (!new_password || new_password.length < 4) {
      return res.status(400).json({ success: false, error: 'Password baru minimal 4 karakter' });
    }

    const updated = db.updateStudent(student.id, { password: new_password });

    // Jangan kirim password ke client
    const { password: _pw, ...safeUpdated } = updated;
    res.json({ success: true, message: 'Password siswa berhasil diperbarui', data: safeUpdated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST reset student password by admin/guru (tanpa password lama)
router.post('/:id/reset-password', (req, res) => {
  try {
    const { new_password } = req.body;
    const student = db.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Data siswa tidak ditemukan' });
    }

    if (!new_password || new_password.length < 4) {
      return res.status(400).json({ success: false, error: 'Password baru minimal 4 karakter' });
    }

    const updated = db.updateStudent(student.id, { password: new_password });

    logActivity({
      nama_siswa: student.nama,
      aktivitas: 'Reset Password Siswa',
      keterangan: `Password untuk siswa "${student.nama}" (${student.kode_unik}) telah diubah/direset oleh petugas perpustakaan.`
    });

    const { password: _pw, ...safeUpdated } = updated;
    res.json({
      success: true,
      message: `Password siswa ${student.nama} berhasil diperbarui`,
      data: safeUpdated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET student by id or code
router.get('/:id', (req, res) => {
  try {
    const student = db.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Data siswa tidak ditemukan' });
    }

    // Include student's loan history
    const loans = db.getBorrowings().filter((b) => b.kode_siswa === student.kode_unik);

    res.json({
      success: true,
      data: {
        ...student,
        loans
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create student
router.post('/', (req, res) => {
  try {
    const { nama, kelas, tanggal_lahir, nomor_telp, email, alamat, kode_unik, password } = req.body;

    if (!nama || !kelas || !tanggal_lahir || !nomor_telp || !email || !alamat) {
      return res.status(400).json({
        success: false,
        error: 'nama, kelas, tanggal_lahir, nomor_telp, email, dan alamat wajib diisi'
      });
    }

    if (!password || password.length < 4) {
      return res.status(400).json({
        success: false,
        error: 'Password siswa wajib diisi minimal 4 karakter'
      });
    }

    // kode_unik akan di-generate otomatis di db.createStudent() jika tidak diisi
    const newStudent = db.createStudent({
      nama,
      kelas,
      tanggal_lahir,
      nomor_telp,
      email,
      alamat,
      kode_unik: kode_unik || '',  // kosong = auto-generate di database.js
      password
    });

    logActivity({
      nama_siswa: newStudent.nama,
      aktivitas: 'Registrasi Siswa',
      keterangan: `Mendaftarkan siswa baru "${newStudent.nama}" (${newStudent.kode_unik}) kelas ${newStudent.kelas}.`
    });

    res.status(201).json({ success: true, data: newStudent });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT update student
router.put('/:id', (req, res) => {
  try {
    const updated = db.updateStudent(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Data siswa tidak ditemukan' });
    }

    logActivity({
      nama_siswa: updated.nama,
      aktivitas: 'Ubah Data Siswa',
      keterangan: `Memperbarui data siswa "${updated.nama}" (${updated.kode_unik}).`
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE student
router.delete('/:id', (req, res) => {
  try {
    const target = db.getStudentById(req.params.id);
    const deleted = db.deleteStudent(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Data siswa tidak ditemukan' });
    }

    if (target) {
      logActivity({
        nama_siswa: target.nama,
        aktivitas: 'Hapus Siswa',
        keterangan: `Menghapus data siswa "${target.nama}" (${target.kode_unik}).`
      });
    }

    res.json({ success: true, message: 'Data siswa berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
