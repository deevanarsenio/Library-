'use client';
import { useState, useEffect, useRef } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  Users,
  Search,
  CheckCircle2,
  X,
  Sparkles,
  ArrowRight,
  BookOpen,
  UserCheck,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  AlertCircle,
  Settings
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { showToast } from './Toast';

export default function RoleModal() {
  const {
    isRoleModalOpen,
    closeRoleModal,
    role,
    currentStudent,
    loginAsGuru,
    loginAsStudent,
    changeGuruPassword,
    isGuru
  } = useAuth();

  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [activeTab, setActiveTab] = useState('GURU'); // 'GURU' | 'MURID'

  // Guru Password state
  const [guruPassword, setGuruPassword] = useState('');
  const [showGuruPassword, setShowGuruPassword] = useState(false);
  const [guruPasswordError, setGuruPasswordError] = useState('');
  const [isChangingGuruPin, setIsChangingGuruPin] = useState(false);
  const [oldGuruPin, setOldGuruPin] = useState('');
  const [newGuruPin, setNewGuruPin] = useState('');
  const [confirmGuruPin, setConfirmGuruPin] = useState('');

  // Student Password state
  const [studentPassword, setStudentPassword] = useState('');
  const [showStudentPassword, setShowStudentPassword] = useState(false);
  const [studentPasswordError, setStudentPasswordError] = useState('');
  const [loggingInStudent, setLoggingInStudent] = useState(false);

  const guruPasswordRef = useRef(null);
  const studentPasswordRef = useRef(null);

  useEffect(() => {
    if (isRoleModalOpen) {
      setActiveTab(role);
      setGuruPassword('');
      setGuruPasswordError('');
      setStudentPassword('');
      setStudentPasswordError('');
      setIsChangingGuruPin(false);
      fetchStudents();
    }
  }, [isRoleModalOpen, role]);

  const fetchStudents = async () => {
    setLoadingStudents(true);
    try {
      const res = await api.getStudents();
      if (res.success && res.data) {
        setStudents(res.data);
        if (currentStudent) {
          setSelectedStudentId(String(currentStudent.id));
        } else if (res.data.length > 0) {
          setSelectedStudentId(String(res.data[0].id));
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingStudents(false);
    }
  };

  if (!isRoleModalOpen) return null;

  // Handle Verify & Login Guru
  const handleVerifyGuru = (e) => {
    if (e) e.preventDefault();
    setGuruPasswordError('');

    if (!guruPassword) {
      setGuruPasswordError('Silakan masukkan password / PIN Guru');
      return;
    }

    const res = loginAsGuru(guruPassword);
    if (res.success) {
      showToast('Berhasil masuk ke mode Guru / Petugas Perpustakaan', 'success', 'Akses Diberikan');
      setGuruPassword('');
    } else {
      setGuruPasswordError(res.message || 'Password Guru salah!');
      showToast('Password Guru salah! Silakan coba lagi.', 'error', 'Akses Ditolak');
    }
  };

  // Handle Change Guru Password
  const handleChangeGuruPinSubmit = (e) => {
    e.preventDefault();
    if (newGuruPin !== confirmGuruPin) {
      showToast('Konfirmasi password baru tidak sama!', 'error');
      return;
    }
    const res = changeGuruPassword(oldGuruPin, newGuruPin);
    if (res.success) {
      showToast(res.message, 'success');
      setIsChangingGuruPin(false);
      setOldGuruPin('');
      setNewGuruPin('');
      setConfirmGuruPin('');
    } else {
      showToast(res.message, 'error');
    }
  };

  // Handle Verify & Login Student
  const handleSelectStudent = async (e) => {
    if (e) e.preventDefault();
    setStudentPasswordError('');

    const target = students.find((s) => String(s.id) === String(selectedStudentId));
    if (!target) {
      showToast('Silakan pilih profil siswa terlebih dahulu', 'error', 'Pilih Siswa');
      return;
    }

    if (!studentPassword) {
      setStudentPasswordError('Masukkan password akun siswa Anda');
      if (studentPasswordRef.current) studentPasswordRef.current.focus();
      return;
    }

    setLoggingInStudent(true);
    try {
      const res = await loginAsStudent(target, studentPassword);
      if (res.success) {
        showToast(`Berhasil masuk sebagai ${target.nama} (${target.kelas})`, 'success', 'Portal Siswa Aktif');
        setStudentPassword('');
      } else {
        setStudentPasswordError(res.message || 'Password siswa salah!');
        showToast(res.message || 'Password siswa salah!', 'error', 'Akses Ditolak');
      }
    } catch (err) {
      setStudentPasswordError(err.message || 'Password siswa salah!');
      showToast('Password siswa salah!', 'error');
    } finally {
      setLoggingInStudent(false);
    }
  };

  const selectedStudentObj = students.find((s) => String(s.id) === String(selectedStudentId));

  const filteredStudents = students.filter(
    (s) =>
      s.nama.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.kelas.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.kode_unik.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 my-auto">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50 flex-shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shadow-sm flex-shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
                Autentikasi Hak Akses
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                Pilih peran dan masukkan password akun untuk login
              </p>
            </div>
          </div>

          <button
            onClick={closeRoleModal}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {/* Card Guru */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('GURU');
                setGuruPasswordError('');
              }}
              className={`p-5 rounded-2xl border text-left transition-all relative overflow-hidden group ${
                activeTab === 'GURU'
                  ? 'border-red-500 bg-red-50/80 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    activeTab === 'GURU'
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-100 text-slate-500 group-hover:text-slate-800'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5" />
                </div>
                {activeTab === 'GURU' && (
                  <CheckCircle2 className="w-5 h-5 text-red-600 animate-in zoom-in" />
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-slate-900 text-sm">Guru / Petugas</h3>
                <Lock className="w-3 h-3 text-amber-500" />
              </div>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                Akses penuh: Manajemen katalog buku, sirkulasi peminjaman, data siswa, dan audit log.
              </p>
            </button>

            {/* Card Murid */}
            <button
              type="button"
              onClick={() => {
                setActiveTab('MURID');
                setStudentPasswordError('');
              }}
              className={`p-5 rounded-2xl border text-left transition-all relative overflow-hidden group ${
                activeTab === 'MURID'
                  ? 'border-blue-500 bg-blue-50/80 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    activeTab === 'MURID'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-500 group-hover:text-slate-800'
                  }`}
                >
                  <GraduationCap className="w-5 h-5" />
                </div>
                {activeTab === 'MURID' && (
                  <CheckCircle2 className="w-5 h-5 text-blue-600 animate-in zoom-in" />
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-slate-900 text-sm">Murid / Siswa</h3>
                <Lock className="w-3 h-3 text-blue-500" />
              </div>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                Portal siswa: Cari katalog buku dan ajukan pinjaman dengan password siswa.
              </p>
            </button>
          </div>

          {/* Details based on Active Tab */}
          {activeTab === 'GURU' ? (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Lock className="w-4 h-4 text-amber-500" />
                  <span>Password Guru / Petugas</span>
                </div>
                {isGuru && (
                  <button
                    type="button"
                    onClick={() => setIsChangingGuruPin(!isChangingGuruPin)}
                    className="text-[11px] text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors"
                  >
                    <Settings className="w-3 h-3" />
                    <span>{isChangingGuruPin ? 'Kembali' : 'Ganti Password'}</span>
                  </button>
                )}
              </div>

              {isChangingGuruPin ? (
                // Form Ganti Password Guru
                <form onSubmit={handleChangeGuruPinSubmit} className="space-y-3 pt-1">
                  <p className="text-[11px] text-slate-500">
                    Perbarui password otorisasi Guru / Petugas:
                  </p>
                  <div>
                    <input
                      type="password"
                      placeholder="Password Lama"
                      value={oldGuruPin}
                      onChange={(e) => setOldGuruPin(e.target.value)}
                      required
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="password"
                      placeholder="Password Baru"
                      value={newGuruPin}
                      onChange={(e) => setNewGuruPin(e.target.value)}
                      required
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-red-600"
                    />
                    <input
                      type="password"
                      placeholder="Ulangi Password Baru"
                      value={confirmGuruPin}
                      onChange={(e) => setConfirmGuruPin(e.target.value)}
                      required
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition-all"
                  >
                    Simpan Password Baru
                  </button>
                </form>
              ) : (
                // Form Login Password Guru
                <form onSubmit={handleVerifyGuru} className="space-y-3">
                  <p className="text-xs text-slate-600">
                    Masukkan password otorisasi petugas perpustakaan:
                  </p>

                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      ref={guruPasswordRef}
                      type={showGuruPassword ? 'text' : 'password'}
                      placeholder="Masukkan Password Guru..."
                      value={guruPassword}
                      onChange={(e) => {
                        setGuruPassword(e.target.value);
                        setGuruPasswordError('');
                      }}
                      className={`w-full bg-white border border-slate-300 rounded-xl pl-10 pr-10 py-2.5 text-xs font-mono tracking-wider text-slate-900 focus:outline-none focus:border-red-600 ${
                        guruPasswordError ? 'border-rose-500 bg-rose-50' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowGuruPassword(!showGuruPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                      title={showGuruPassword ? 'Sembunyikan' : 'Tampilkan'}
                    >
                      {showGuruPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {guruPasswordError && (
                    <p className="text-[11px] text-rose-600 font-semibold flex items-center gap-1.5 animate-in fade-in">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{guruPasswordError}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full mt-2 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-2"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Verifikasi & Masuk Akses Guru</span>
                  </button>
                </form>
              )}
            </div>
          ) : (
            // TAB MURID / SISWA (DENGAN SISTEM PASSWORD SENDIRI)
            <form onSubmit={handleSelectStudent} className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                  <span>1. Pilih Nama Profil Siswa:</span>
                </label>
                <span className="text-[11px] text-slate-400">
                  {filteredStudents.length} siswa terdaftar
                </span>
              </div>

              {/* Student Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari nama atau kelas siswa..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 focus:bg-white rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              {/* Students List */}
              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1 divide-y divide-slate-100 bg-slate-50 border border-slate-200 rounded-2xl p-2">
                {loadingStudents ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    Memuat daftar siswa...
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    Tidak ditemukan siswa yang cocok
                  </div>
                ) : (
                  filteredStudents.map((s) => {
                    const isSelected = String(s.id) === String(selectedStudentId);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSelectedStudentId(String(s.id));
                          setStudentPasswordError('');
                        }}
                        className={`w-full p-2 rounded-xl text-left transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-blue-50 border border-blue-400 text-blue-900 font-semibold'
                            : 'hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                            {s.nama.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900 leading-tight">{s.nama}</p>
                            <p className="text-[10px] text-slate-500">
                              {s.kelas} • {s.kode_unik}
                            </p>
                          </div>
                        </div>

                        {isSelected && (
                          <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Password Input for Selected Student */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-blue-600" />
                  <span>2. Masukkan Password Akun Siswa ({selectedStudentObj?.nama || 'Siswa'}):</span>
                </label>

                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    ref={studentPasswordRef}
                    type={showStudentPassword ? 'text' : 'password'}
                    placeholder="Masukkan Password Akun Siswa..."
                    value={studentPassword}
                    onChange={(e) => {
                      setStudentPassword(e.target.value);
                      setStudentPasswordError('');
                    }}
                    className={`w-full bg-white border border-slate-300 rounded-xl pl-10 pr-10 py-2.5 text-xs font-mono tracking-wider text-slate-900 focus:outline-none focus:border-blue-600 ${
                      studentPasswordError ? 'border-rose-500 bg-rose-50' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowStudentPassword(!showStudentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                    title={showStudentPassword ? 'Sembunyikan' : 'Tampilkan'}
                  >
                    {showStudentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {studentPasswordError && (
                  <p className="text-[11px] text-rose-600 font-semibold flex items-center gap-1.5 animate-in fade-in">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{studentPasswordError}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={!selectedStudentId || loggingInStudent}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-2"
              >
                {loggingInStudent ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Memverifikasi Password...</span>
                  </>
                ) : (
                  <>
                    <GraduationCap className="w-4 h-4" />
                    <span>Masuk ke Akun Siswa</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
