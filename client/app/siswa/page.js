'use client';
import { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Search,
  Edit2,
  Trash2,
  BookOpen,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Sparkles,
  X,
  History,
  KeyRound,
  Eye,
  EyeOff,
  ShieldAlert,
} from 'lucide-react';
import api from '../../lib/api';
import RoleGuard from '../../components/RoleGuard';
import { showToast } from '../../components/Toast';

export const KELAS_OPTIONS = [
  'Kelas VII',
  'Kelas VIII',
  'Kelas IX',
  'Kelas X',
  'Kelas XI',
  'Kelas XII'
];

export default function SiswaPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('ALL');

  // Modal Add/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    nama: '',
    kelas: '',
    tanggal_lahir: '2008-01-01',
    nomor_telp: '',
    email: '',
    alamat: '',
    kode_unik: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Student Profile / Loan Detail Modal
  const [viewingStudent, setViewingStudent] = useState(null);

  // Reset Student Password Modal (Admin/Guru)
  const [resettingPasswordStudent, setResettingPasswordStudent] = useState(null);
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [submittingReset, setSubmittingReset] = useState(false);

  // State to track password visibility on cards (teacher view)
  const [visiblePasswords, setVisiblePasswords] = useState({});

  const togglePasswordVisibility = (id) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.getStudents({ search });
      if (res.success) {
        setStudents(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search]);

  const openAddModal = () => {
    setEditingStudent(null);
    setShowPassword(false);
    setFormData({
      nama: '',
      kelas: 'Kelas VII',
      tanggal_lahir: '2010-05-15',
      nomor_telp: '',
      email: '',
      alamat: '',
      kode_unik: '',
      password: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (s) => {
    setEditingStudent(s);
    setShowPassword(false);
    setFormData({
      nama: s.nama,
      kelas: s.kelas || 'Kelas VII',
      tanggal_lahir: s.tanggal_lahir,
      nomor_telp: s.nomor_telp,
      email: s.email,
      alamat: s.alamat,
      kode_unik: s.kode_unik,
      password: s.password || '123456'
    });
    setIsModalOpen(true);
  };

  const openViewProfile = async (s) => {
    try {
      const res = await api.getStudent(s.id || s.kode_unik);
      if (res.success) {
        setViewingStudent(res.data);
      }
    } catch (e) {
      setViewingStudent(s);
    }
  };

  const openResetPasswordModal = (s) => {
    setResettingPasswordStudent(s);
    setResetNewPassword('');
    setShowResetPassword(false);
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetNewPassword || resetNewPassword.length < 4) {
      showToast('Password baru minimal 4 karakter', 'error');
      return;
    }

    setSubmittingReset(true);
    try {
      const res = await api.resetStudentPassword(
        resettingPasswordStudent.id || resettingPasswordStudent.kode_unik,
        resetNewPassword
      );
      if (res.success) {
        showToast(
          `Password untuk siswa "${resettingPasswordStudent.nama}" berhasil diperbarui!`,
          'success',
          'Password Diperbarui'
        );
        setResettingPasswordStudent(null);
        setResetNewPassword('');
        fetchStudents();
      } else {
        showToast(res.error || 'Gagal mengubah password', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Gagal mengubah password', 'error');
    } finally {
      setSubmittingReset(false);
    }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`Yakin ingin menghapus siswa "${s.nama}"?`)) return;
    try {
      const res = await api.deleteStudent(s.id || s.kode_unik);
      if (res.success) {
        showToast(`Data siswa "${s.nama}" berhasil dihapus`, 'success');
        fetchStudents();
      }
    } catch (err) {
      showToast(err.message || 'Gagal menghapus siswa', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validasi password saat tambah baru
    if (!editingStudent && (!formData.password || formData.password.length < 4)) {
      showToast('Password siswa wajib diisi minimal 4 karakter', 'error');
      return;
    }
    // Saat edit: jika password diisi, minimal 4 karakter
    if (editingStudent && formData.password && formData.password.length < 4) {
      showToast('Password baru minimal 4 karakter', 'error');
      return;
    }

    setSubmitting(true);
    try {
      // Saat edit dan password kosong, jangan kirim field password (tidak mengubah)
      const payload = { ...formData };
      if (editingStudent && !payload.password) {
        delete payload.password;
      }

      if (editingStudent) {
        const res = await api.updateStudent(
          editingStudent.id || editingStudent.kode_unik,
          payload
        );
        if (res.success) {
          showToast(`Data siswa "${formData.nama}" berhasil diperbarui`, 'success');
          setIsModalOpen(false);
          fetchStudents();
        }
      } else {
        const res = await api.createStudent(payload);
        if (res.success) {
          showToast(`Siswa "${formData.nama}" berhasil didaftarkan`, 'success');
          setIsModalOpen(false);
          fetchStudents();
        }
      }
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan data siswa', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredStudents = students.filter((s) => {
    if (selectedGradeFilter === 'ALL') return true;
    if (!s.kelas) return false;
    const k = s.kelas.trim().toUpperCase();
    const grade = selectedGradeFilter;
    if (grade === 'VII') return (k.startsWith('VII') && !k.startsWith('VIII')) || k.includes('KELAS 7') || k.includes('KELAS VII');
    if (grade === 'VIII') return k.startsWith('VIII') || k.includes('KELAS 8') || k.includes('KELAS VIII');
    if (grade === 'IX') return k.startsWith('IX') || k.includes('KELAS 9') || k.includes('KELAS IX');
    if (grade === 'X') return (k.startsWith('X') && !k.startsWith('XI') && !k.startsWith('XII')) || k.includes('KELAS 10') || k.includes('KELAS X');
    if (grade === 'XI') return (k.startsWith('XI') && !k.startsWith('XII')) || k.includes('KELAS 11') || k.includes('KELAS XI');
    if (grade === 'XII') return k.startsWith('XII') || k.includes('KELAS 12') || k.includes('KELAS XII');
    return true;
  });

  return (
    <RoleGuard requiredRole="GURU">
      <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-red-600" />
            Data Siswa & Keanggotaan
          </h1>
          <p className="text-xs text-slate-500">
            Daftar anggota perpustakaan, profil kontak, kelas, dan riwayat peminjaman siswa
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-sm flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Daftarkan Siswa Baru</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama siswa, kelas, kode unik, telepon..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs"
            />
          </div>
          <div className="text-xs text-slate-500 font-semibold self-end md:self-auto">
            Total Terdaftar: <span className="text-slate-900 font-bold">{students.length} Siswa</span>
          </div>
        </div>

        {/* Quick Filter by Grade Level */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-slate-100 text-xs">
          <span className="text-slate-500 font-medium text-[11px] mr-1 flex-shrink-0">Tingkat Kelas:</span>
          {[
            { id: 'ALL', label: 'Semua Kelas' },
            { id: 'VII', label: 'Kelas VII' },
            { id: 'VIII', label: 'Kelas VIII' },
            { id: 'IX', label: 'Kelas IX' },
            { id: 'X', label: 'Kelas X' },
            { id: 'XI', label: 'Kelas XI' },
            { id: 'XII', label: 'Kelas XII' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedGradeFilter(tab.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedGradeFilter === tab.id
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Student Cards Grid */}
      {loading ? (
        <div className="py-24 text-center text-slate-500 text-sm animate-pulse">
          Memuat data siswa...
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center space-y-3 shadow-sm">
          <Users className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">Tidak ada data siswa</h3>
          <p className="text-xs text-slate-500">
            {selectedGradeFilter !== 'ALL'
              ? `Tidak ada siswa di ${selectedGradeFilter}. Coba pilih tingkat kelas lain atau daftarkan baru.`
              : 'Coba ubah kata kunci pencarian atau daftarkan anggota baru.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredStudents.map((student) => (
            <div
              key={student.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-red-300 hover:shadow-md flex flex-col justify-between space-y-4 group transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-red-700 bg-red-50 px-2.5 py-0.5 rounded border border-red-200">
                    {student.kode_unik}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                    {student.kelas}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-red-700 transition-colors">
                    {student.nama}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span>{student.nomor_telp}</span>
                  </p>
                  <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                    <span className="truncate">{student.email}</span>
                  </p>
                  <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                    <span className="truncate">{student.alamat}</span>
                  </p>
                </div>

                {/* Password Info for Teacher with Toggle */}
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-slate-600 flex items-center gap-1.5 text-[11px] font-medium">
                    <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                    <span>Password:</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-700 tracking-wider">
                      {visiblePasswords[student.id] ? (student.password || '123456') : '••••••'}
                    </span>
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility(student.id)}
                      className="text-slate-400 hover:text-slate-700 p-0.5 rounded transition-colors cursor-pointer"
                      title={visiblePasswords[student.id] ? 'Sembunyikan password' : 'Lihat password siswa'}
                    >
                      {visiblePasswords[student.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Footer details & Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500">Pinjaman Aktif: </span>
                  <span
                    className={`font-bold ${
                      (student.total_pinjaman_aktif || 0) > 0
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    {student.total_pinjaman_aktif || 0} buku
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openViewProfile(student)}
                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors"
                    title="Lihat Riwayat Pinjam"
                  >
                    <History className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => openResetPasswordModal(student)}
                    className="p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors"
                    title="Ganti / Reset Password Siswa"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => openEditModal(student)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
                    title="Edit Profil Siswa"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(student)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors"
                    title="Hapus Siswa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-white">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-red-600" />
                {editingStudent ? 'Edit Profil Siswa' : 'Daftarkan Siswa Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Ahmad Rizky Pratama"
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Kelas *</label>
                  <select
                    required
                    value={formData.kelas}
                    onChange={(e) => setFormData({ ...formData, kelas: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5 text-slate-900 bg-white font-medium cursor-pointer"
                  >
                    <option value="" disabled>-- Pilih Kelas (VII - XII) --</option>
                    {formData.kelas && !KELAS_OPTIONS.includes(formData.kelas) && (
                      <option value={formData.kelas}>{formData.kelas}</option>
                    )}
                    {KELAS_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tanggal Lahir *</label>
                  <input
                    type="date"
                    required
                    value={formData.tanggal_lahir}
                    onChange={(e) => setFormData({ ...formData, tanggal_lahir: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5 text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Nomor Telepon / WA *</label>
                  <input
                    type="tel"
                    required
                    placeholder="Contoh: 081234567890"
                    value={formData.nomor_telp}
                    onChange={(e) => setFormData({ ...formData, nomor_telp: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="siswa@sekolah.sch.id"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                  {editingStudent
                    ? 'Password Baru (kosongkan jika tidak ingin mengubah)'
                    : 'Password Akun Siswa *'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder={editingStudent ? 'Kosongkan jika tidak ingin mengubah password...' : 'Buat password untuk siswa ini (min. 4 karakter)...'}
                    value={formData.password || ''}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required={!editingStudent}
                    minLength={formData.password ? 4 : undefined}
                    className="w-full glass-input rounded-xl px-4 pr-10 py-2.5 font-mono tracking-wider"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                    title={showPassword ? 'Sembunyikan' : 'Tampilkan'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {!editingStudent && (
                  <p className="mt-1 text-[11px] text-slate-500 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3 text-amber-600" />
                    Password ini digunakan siswa untuk login ke portal murid
                  </p>
                )}
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Alamat / Domisili *</label>
                <textarea
                  rows="2"
                  required
                  placeholder="Alamat tempat tinggal lengkap..."
                  value={formData.alamat}
                  onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-2.5"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:text-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl shadow-sm transition-all"
                >
                  {submitting ? 'Menyimpan...' : editingStudent ? 'Simpan Perubahan' : 'Daftarkan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Loan History Modal */}
      {viewingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div>
                <h3 className="text-base font-bold text-slate-900">{viewingStudent.nama}</h3>
                <p className="text-xs text-slate-500 font-medium">
                  {viewingStudent.kelas} • {viewingStudent.kode_unik}
                </p>
              </div>
              <button
                onClick={() => setViewingStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 text-[11px] block font-medium">Kontak & Email:</span>
                  <span className="text-slate-800 font-bold">{viewingStudent.nomor_telp} • {viewingStudent.email}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block font-medium">Password Login Siswa:</span>
                  <span className="font-mono font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200 inline-block mt-0.5">
                    {viewingStudent.password || '123456'}
                  </span>
                </div>
              </div>

              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Riwayat Peminjaman Buku Siswa
              </h4>

              {viewingStudent.loans && viewingStudent.loans.length > 0 ? (
                <div className="space-y-3">
                  {viewingStudent.loans.map((loan) => (
                    <div
                      key={loan.id}
                      className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs space-y-1.5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <h5 className="font-bold text-slate-900">{loan.book_nama}</h5>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            loan.status === 'TERLAMBAT'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : loan.status === 'DIKEMBALIKAN'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-blue-50 text-blue-700 border border-blue-200'
                          }`}
                        >
                          {loan.status}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600 text-[11px] font-medium">
                        <span>Tgl Pinjam: {loan.tanggal_pinjam}</span>
                        <span>Jatuh Tempo: {loan.tanggal_jatuh_tempo}</span>
                        {loan.tanggal_kembali && <span>Kembali: {loan.tanggal_kembali}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 text-center py-6">
                  Siswa ini belum memiliki catatan peminjaman buku.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reset Student Password Modal (Admin/Guru) */}
      {resettingPasswordStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-600 flex items-center justify-center text-white shadow-sm">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Ubah Password Siswa
                  </h3>
                  <p className="text-xs text-slate-500">
                    Siswa: <span className="text-red-700 font-semibold">{resettingPasswordStudent.nama}</span>
                    <span className="text-slate-500"> ({resettingPasswordStudent.kelas})</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setResettingPasswordStudent(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleResetPasswordSubmit} className="p-6 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-red-50/60 border border-red-200 text-slate-800 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="space-y-1 text-[11px] leading-relaxed">
                  <p className="text-slate-600">
                    Sebagai Guru/Petugas, Anda dapat melihat dan langsung mengatur password baru untuk akun siswa ini.
                  </p>
                  <p className="text-slate-800">
                    Password saat ini: <strong className="font-mono text-red-700 bg-red-100 px-1.5 py-0.5 rounded border border-red-200">{resettingPasswordStudent.password || '123456'}</strong>
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 flex items-center justify-between">
                  <span>Password Baru *</span>
                  <button
                    type="button"
                    onClick={() => setResetNewPassword('123456')}
                    className="text-[11px] text-red-600 hover:text-red-700 underline font-normal"
                  >
                    Gunakan Default: 123456
                  </button>
                </label>
                <div className="relative">
                  <input
                    type={showResetPassword ? 'text' : 'password'}
                    required
                    placeholder="Masukkan password baru siswa (min. 4 karakter)..."
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-4 pr-10 py-2.5 font-mono tracking-wider text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 shadow-sm"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                    title={showResetPassword ? 'Sembunyikan' : 'Tampilkan'}
                  >
                    {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {resetNewPassword && resetNewPassword.length < 4 && (
                  <p className="mt-1 text-[11px] text-amber-600 font-medium">Minimal 4 karakter</p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResettingPasswordStudent(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingReset || !resetNewPassword || resetNewPassword.length < 4}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold rounded-xl shadow-sm transition-all flex items-center gap-2"
                >
                  {submittingReset ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Simpan Password Baru</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </RoleGuard>
  );
}
