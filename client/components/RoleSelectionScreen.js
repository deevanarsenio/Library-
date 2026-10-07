'use client';
import { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  GraduationCap,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Search,
  CheckCircle2,
  Users,
  Library,
  ChevronLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { showToast } from './Toast';

export default function RoleSelectionScreen() {
  const { loginAsGuru, loginAsStudent } = useAuth();

  // 'select' | 'guru' | 'murid'
  const [screen, setScreen] = useState('select');

  // Guru state
  const [guruPassword, setGuruPassword] = useState('');
  const [showGuruPassword, setShowGuruPassword] = useState(false);
  const [guruError, setGuruError] = useState('');
  const [guruLoading, setGuruLoading] = useState(false);

  // Murid state
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [showStudentPassword, setShowStudentPassword] = useState(false);
  const [studentError, setStudentError] = useState('');
  const [studentLoading, setStudentLoading] = useState(false);

  const guruInputRef = useRef(null);
  const studentPassRef = useRef(null);

  useEffect(() => {
    if (screen === 'guru' && guruInputRef.current) {
      setTimeout(() => guruInputRef.current?.focus(), 300);
    }
    if (screen === 'murid') {
      fetchStudents();
    }
  }, [screen]);

  const fetchStudents = async () => {
    setLoadingStudents(true);
    try {
      const res = await api.getStudents();
      if (res.success && res.data) {
        setStudents(res.data);
        if (res.data.length > 0) setSelectedStudentId(String(res.data[0].id));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleGuruLogin = async (e) => {
    e?.preventDefault();
    setGuruError('');
    if (!guruPassword) {
      setGuruError('Masukkan password Guru / Petugas');
      return;
    }
    setGuruLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    const res = loginAsGuru(guruPassword);
    setGuruLoading(false);
    if (res.success) {
      showToast('Selamat datang, Guru / Petugas Perpustakaan!', 'success', 'Akses Diberikan');
    } else {
      setGuruError(res.message || 'Password salah!');
    }
  };

  const filteredStudents = students.filter(
    (s) =>
      s.nama.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.kelas.toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.kode_unik || '').toLowerCase().includes(studentSearch.toLowerCase())
  );

  const selectedStudentObj = students.find((s) => String(s.id) === String(selectedStudentId));

  const handleStudentLogin = async (e) => {
    e?.preventDefault();
    setStudentError('');
    if (!selectedStudentId) {
      setStudentError('Pilih profil siswa terlebih dahulu');
      return;
    }
    if (!studentPassword) {
      setStudentError('Masukkan password akun siswa');
      studentPassRef.current?.focus();
      return;
    }
    setStudentLoading(true);
    try {
      const res = await loginAsStudent(selectedStudentObj, studentPassword);
      if (res.success) {
        showToast(
          `Selamat datang, ${selectedStudentObj?.nama || 'Siswa'}!`,
          'success',
          'Portal Siswa Aktif'
        );
      } else {
        setStudentError(res.message || 'Password salah!');
      }
    } catch (err) {
      setStudentError(err.message || 'Password salah!');
    } finally {
      setStudentLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[999] bg-slate-100 flex items-center justify-center overflow-hidden">
      {/* Ambient soft blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-red-200/40 rounded-full blur-3xl animate-pulse-subtle" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-200/40 rounded-full blur-3xl animate-pulse-subtle" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-100/30 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-lg px-3 sm:px-4 py-4 sm:py-8">
        {/* Logo / Branding */}
        <div className="text-center mb-6 sm:mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-red-600 to-amber-500 shadow-md mb-2.5 sm:mb-3">
            <Library className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Guangming Library</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">Sistem Manajemen Perpustakaan Sekolah</p>
        </div>

        {/* ===== SCREEN: SELECT ===== */}
        {screen === 'select' && (
          <div className="animate-in fade-in zoom-in-95 duration-300">
            <p className="text-center text-slate-600 text-xs sm:text-sm font-medium mb-4 sm:mb-6">
              Silakan pilih peran Anda untuk melanjutkan
            </p>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {/* Card Guru */}
              <button
                type="button"
                onClick={() => setScreen('guru')}
                className="group relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 bg-white hover:border-red-500 hover:bg-red-50/30 transition-all duration-300 text-left overflow-hidden hover:-translate-y-1 shadow-sm hover:shadow-md"
              >
                <div className="relative">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-red-50 group-hover:bg-red-600 flex items-center justify-center mb-3 sm:mb-4 transition-colors duration-300">
                    <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base mb-1">Guru</h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                    Petugas &amp; admin perpustakaan
                  </p>
                  <div className="mt-3 sm:mt-4 flex items-center gap-1 text-[11px] sm:text-xs text-red-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span>Masuk</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </button>

              {/* Card Murid */}
              <button
                type="button"
                onClick={() => setScreen('murid')}
                className="group relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 bg-white hover:border-blue-500 hover:bg-blue-50/30 transition-all duration-300 text-left overflow-hidden hover:-translate-y-1 shadow-sm hover:shadow-md"
              >
                <div className="relative">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-blue-50 group-hover:bg-blue-600 flex items-center justify-center mb-3 sm:mb-4 transition-colors duration-300">
                    <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base mb-1">Murid</h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                    Portal siswa &amp; peminjaman
                  </p>
                  <div className="mt-3 sm:mt-4 flex items-center gap-1 text-[11px] sm:text-xs text-blue-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span>Masuk</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </button>
            </div>

            <p className="text-center text-slate-400 text-xs mt-8">
              Guangming Library &bull; Sistem Perpustakaan Digital
            </p>
          </div>
        )}

        {/* ===== SCREEN: GURU ===== */}
        {screen === 'guru' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <button
              onClick={() => { setScreen('select'); setGuruPassword(''); setGuruError(''); }}
              className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 text-xs mb-6 transition-colors group"
            >
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              Kembali ke pilihan peran
            </button>

            <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-lg">Login Guru / Petugas</h2>
                  <p className="text-xs text-slate-500">Masukkan password otorisasi petugas perpustakaan</p>
                </div>
              </div>

              <form onSubmit={handleGuruLogin} className="space-y-4">
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    ref={guruInputRef}
                    type={showGuruPassword ? 'text' : 'password'}
                    placeholder="Masukkan Password Guru..."
                    value={guruPassword}
                    onChange={(e) => { setGuruPassword(e.target.value); setGuruError(''); }}
                    className={`w-full bg-slate-50 border border-slate-300 focus:bg-white rounded-2xl pl-10 pr-10 py-3 text-sm font-mono tracking-wider text-slate-900 focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 ${
                      guruError ? 'border-rose-500 bg-rose-50' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowGuruPassword(!showGuruPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                  >
                    {showGuruPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {guruError && (
                  <p className="text-xs text-rose-600 font-medium flex items-center gap-1.5 animate-in fade-in">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {guruError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={guruLoading}
                  className="w-full py-3 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {guruLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Memverifikasi...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Masuk sebagai Guru</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ===== SCREEN: MURID ===== */}
        {screen === 'murid' && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <button
              onClick={() => { setScreen('select'); setStudentPassword(''); setStudentError(''); setStudentSearch(''); }}
              className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 text-xs mb-6 transition-colors group"
            >
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              Kembali ke pilihan peran
            </button>

            <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-lg">Login Murid / Siswa</h2>
                  <p className="text-xs text-slate-500">Pilih profil dan masukkan password akun siswa</p>
                </div>
              </div>

              <form onSubmit={handleStudentLogin} className="space-y-4">
                {/* Step 1 */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-2">
                    <Users className="w-3.5 h-3.5 text-blue-600" />
                    <span>1. Pilih Profil Siswa</span>
                    <span className="ml-auto text-slate-400 font-normal">{filteredStudents.length} siswa</span>
                  </label>

                  <div className="relative mb-2">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Cari nama atau kelas..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 focus:bg-white rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="max-h-40 overflow-y-auto space-y-1 rounded-2xl bg-slate-50 border border-slate-200 p-2">
                    {loadingStudents ? (
                      <div className="py-6 text-center text-xs text-slate-400">Memuat daftar siswa...</div>
                    ) : filteredStudents.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400">Tidak ada siswa ditemukan</div>
                    ) : (
                      filteredStudents.map((s) => {
                        const isSelected = String(s.id) === String(selectedStudentId);
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => { setSelectedStudentId(String(s.id)); setStudentError(''); }}
                            className={`w-full p-2 rounded-xl text-left transition-all flex items-center justify-between ${
                              isSelected
                                ? 'bg-blue-50 border border-blue-400 text-blue-900 font-semibold'
                                : 'hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                                {s.nama.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-slate-900 leading-tight">{s.nama}</p>
                                <p className="text-[10px] text-slate-500">{s.kelas} &bull; {s.kode_unik}</p>
                              </div>
                            </div>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Step 2 */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-2">
                    <Lock className="w-3.5 h-3.5 text-blue-600" />
                    <span>2. Password Akun {selectedStudentObj?.nama || 'Siswa'}</span>
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      ref={studentPassRef}
                      type={showStudentPassword ? 'text' : 'password'}
                      placeholder="Masukkan Password Siswa..."
                      value={studentPassword}
                      onChange={(e) => { setStudentPassword(e.target.value); setStudentError(''); }}
                      className={`w-full bg-slate-50 border border-slate-300 focus:bg-white rounded-2xl pl-10 pr-10 py-3 text-sm font-mono tracking-wider text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 ${
                        studentError ? 'border-rose-500 bg-rose-50' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowStudentPassword(!showStudentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                    >
                      {showStudentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {studentError && (
                  <p className="text-xs text-rose-600 font-medium flex items-center gap-1.5 animate-in fade-in">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {studentError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={studentLoading || !selectedStudentId}
                  className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {studentLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Memverifikasi...</span>
                    </>
                  ) : (
                    <>
                      <GraduationCap className="w-4 h-4" />
                      <span>Masuk ke Portal Siswa</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
