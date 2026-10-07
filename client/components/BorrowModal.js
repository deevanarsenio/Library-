'use client';
import { useState, useEffect, useRef } from 'react';
import {
  X,
  BookOpen,
  User,
  Calendar,
  Clock,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  BookmarkPlus,
  GraduationCap,
  Lock,
  Search,
  ChevronDown,
  Check
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { showToast } from './Toast';
import confetti from 'canvas-confetti';

export default function BorrowModal({ isOpen, onClose, onSuccess, initialBookCode = '' }) {
  const { role, isMurid, isGuru, currentStudent } = useAuth();
  const [books, setBooks] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  // Form State
  const [selectedBook, setSelectedBook] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [borrowDate, setBorrowDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [durationDays, setDurationDays] = useState(7);
  const [pickupDate, setPickupDate] = useState('');
  const [loanType, setLoanType] = useState('RESERVATION'); // 'RESERVATION' | 'DIRECT'

  // Min and max dates for reservation (today s/d today + 14 days)
  const todayStr = new Date().toISOString().slice(0, 10);
  const maxReservationDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  })();

  // Max due date allowed: borrowDate + 7 days
  const maxDueDate = (() => {
    if (!borrowDate) return '';
    const d = new Date(borrowDate);
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  })();

  // Book Combobox Search & Dropdown State
  const [bookSearch, setBookSearch] = useState('');
  const [isBookDropdownOpen, setIsBookDropdownOpen] = useState(false);
  const bookDropdownRef = useRef(null);

  // Student Combobox Search & Dropdown State (for Guru mode)
  const [studentSearch, setStudentSearch] = useState('');
  const [isStudentDropdownOpen, setIsStudentDropdownOpen] = useState(false);
  const studentDropdownRef = useRef(null);

  // Click outside listener for dropdowns
  useEffect(() => {
    function handleClickOutside(event) {
      if (bookDropdownRef.current && !bookDropdownRef.current.contains(event.target)) {
        setIsBookDropdownOpen(false);
      }
      if (studentDropdownRef.current && !studentDropdownRef.current.contains(event.target)) {
        setIsStudentDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredBooks = books.filter((b) => {
    if (!bookSearch.trim()) return true;
    const query = bookSearch.toLowerCase();
    return (
      (b.nama_buku && b.nama_buku.toLowerCase().includes(query)) ||
      (b.penulis && b.penulis.toLowerCase().includes(query)) ||
      (b.kategori && b.kategori.toLowerCase().includes(query)) ||
      (b.kode_unik && b.kode_unik.toLowerCase().includes(query)) ||
      (b.kode_buku && b.kode_buku.toLowerCase().includes(query))
    );
  });

  const filteredStudents = students.filter((s) => {
    if (!studentSearch.trim()) return true;
    const query = studentSearch.toLowerCase();
    return (
      (s.nama && s.nama.toLowerCase().includes(query)) ||
      (s.kelas && s.kelas.toLowerCase().includes(query)) ||
      (s.kode_unik && s.kode_unik.toLowerCase().includes(query)) ||
      (s.nomor_telp && s.nomor_telp.includes(query))
    );
  });

  useEffect(() => {
    if (isOpen) {
      const today = new Date().toISOString().slice(0, 10);
      setBorrowDate(today);
      setPickupDate(today);
      calculateDueDate(today, 7);

      if (initialBookCode) {
        setSelectedBook(initialBookCode);
      }

      if (isMurid && currentStudent) {
        setSelectedStudent(currentStudent.kode_unik);
        setLoanType('RESERVATION');
      } else if (isGuru) {
        setLoanType('DIRECT');
      }

      const loadData = async () => {
        setFetching(true);
        try {
          const [booksRes, studentsRes] = await Promise.all([
            api.getBooks(),
            api.getStudents()
          ]);
          if (booksRes.success) setBooks(booksRes.data || []);
          if (studentsRes.success) {
            setStudents(studentsRes.data || []);
            // If student mode and not set yet
            if (isMurid && currentStudent) {
              setSelectedStudent(currentStudent.kode_unik);
            }
          }
        } catch (err) {
          showToast('Gagal memuat data buku/siswa', 'error');
        } finally {
          setFetching(false);
        }
      };

      loadData();
    }
  }, [isOpen, initialBookCode, isMurid, isGuru, currentStudent]);

  const calculateDueDate = (start, days) => {
    if (!start) return;
    const safeDays = Math.min(Math.max(1, Number(days) || 7), 7);
    const date = new Date(start);
    date.setDate(date.getDate() + safeDays);
    setDueDate(date.toISOString().slice(0, 10));
    setDurationDays(safeDays);
  };

  const handleStartDateChange = (val) => {
    setBorrowDate(val);
    calculateDueDate(val, Math.min(durationDays, 7));
  };

  const handleDueDateChange = (val) => {
    if (!val) {
      setDueDate(val);
      return;
    }
    if (!borrowDate) {
      setDueDate(val);
      return;
    }
    const start = new Date(borrowDate);
    const end = new Date(val);
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 7) {
      showToast('Maksimal peminjaman buku hanya 7 hari', 'warning');
      const maxD = new Date(borrowDate);
      maxD.setDate(maxD.getDate() + 7);
      setDueDate(maxD.toISOString().slice(0, 10));
      setDurationDays(7);
      return;
    }

    if (diffDays < 1) {
      showToast('Tanggal jatuh tempo minimal 1 hari setelah tanggal pinjam', 'warning');
      const minD = new Date(borrowDate);
      minD.setDate(minD.getDate() + 1);
      setDueDate(minD.toISOString().slice(0, 10));
      setDurationDays(1);
      return;
    }

    setDueDate(val);
    setDurationDays(diffDays);
  };

  const handleDurationPreset = (days) => {
    const safeDays = Math.min(Math.max(1, Number(days) || 7), 7);
    setDurationDays(safeDays);
    calculateDueDate(borrowDate, safeDays);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const studentCode = isMurid && currentStudent ? currentStudent.kode_unik : selectedStudent;

    if (!studentCode || !selectedBook) {
      showToast('Pilih siswa dan buku terlebih dahulu', 'warning');
      return;
    }

    if (durationDays > 7) {
      showToast('Maksimal peminjaman buku hanya 7 hari', 'error');
      return;
    }

    if (borrowDate && dueDate) {
      const start = new Date(borrowDate);
      const end = new Date(dueDate);
      const diffDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays > 7) {
        showToast('Maksimal peminjaman buku hanya 7 hari', 'error');
        return;
      }
    }

    const currentBook = books.find(
      (b) => b.kode_unik === selectedBook || b.kode_buku === selectedBook
    );
    if (currentBook && currentBook.jumlah_stok <= 0) {
      showToast(`Stok buku "${currentBook.nama_buku}" telah habis`, 'error');
      return;
    }

    const isReservation = isMurid || loanType === 'RESERVATION';

    setLoading(true);
    try {
      const payload = {
        kode_siswa: studentCode,
        kode_buku: selectedBook,
        tanggal_pinjam: borrowDate,
        tanggal_jatuh_tempo: dueDate,
        durasi_hari: durationDays,
        status: isReservation ? 'MENUNGGU_AMBIL' : 'DIPINJAM',
        tanggal_rencana_ambil: isReservation ? (pickupDate || borrowDate) : borrowDate
      };

      const res = await api.createBorrowing(payload);
      if (res.success) {
        if (isReservation) {
          showToast(
            `Reservasi buku "${res.data.book_nama}" berhasil! Silakan ambil di meja Guru/Perpustakaan.`,
            'success',
            'Reservasi Berhasil'
          );
        } else {
          showToast(
            `Buku "${res.data.book_nama}" berhasil dipinjamkan langsung ke ${res.data.student_nama}`,
            'success',
            'Peminjaman Berhasil'
          );
        }

        // Confetti celebration!
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });

        // Reset
        setSelectedBook('');
        if (isGuru) setSelectedStudent('');
        onClose();
        if (onSuccess) onSuccess(res.data);
      }
    } catch (err) {
      showToast(err.message || 'Gagal membuat transaksi peminjaman', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const chosenBook = books.find(
    (b) => b.kode_unik === selectedBook || b.kode_buku === selectedBook
  );
  const chosenStudent = isMurid && currentStudent
    ? currentStudent
    : students.find((s) => s.kode_unik === selectedStudent);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/40 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-auto"
      >
        {/* Modal Header - Sticky */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 sticky top-0 z-30 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 border border-red-200 flex items-center justify-center text-red-600">
              <BookmarkPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                Pinjam Buku Baru <Sparkles className="w-4 h-4 text-amber-500" />
              </h3>
              <p className="text-xs text-slate-500">
                {isMurid
                  ? 'Ajukan peminjaman buku katalog ke akun siswa Anda'
                  : 'Pilih siswa, buku katalog, dan atur periode peminjaman'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors border border-slate-200"
            title="Tutup (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {fetching ? (
            <div className="py-12 text-center text-slate-500 text-sm animate-pulse">
              Memuat data siswa & katalog buku...
            </div>
          ) : (
            <>
              {/* Row 1: Student Identity / Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  {isMurid ? (
                    <GraduationCap className="w-3.5 h-3.5 text-red-600" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-red-600" />
                  )}
                  <span>1. Identitas Siswa Peminjam</span>
                </label>

                {isMurid && currentStudent ? (
                  // Locked student card for Murid mode
                  <div className="p-4 rounded-xl bg-red-50/60 border border-red-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-600 text-white font-bold text-sm flex items-center justify-center shadow-sm">
                        {currentStudent.nama.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-sm">{currentStudent.nama}</h4>
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-red-100 text-red-700 border border-red-200 font-semibold">
                            <Lock className="w-2.5 h-2.5" /> Terkunci (Akun Anda)
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Kelas: <strong className="text-slate-800">{currentStudent.kelas}</strong> • Kode:{' '}
                          <span className="font-mono text-red-700 font-bold">{currentStudent.kode_unik}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Searchable Combobox for Teacher mode
                  <div className="relative" ref={studentDropdownRef}>
                    {chosenStudent && !isStudentDropdownOpen ? (
                      <div
                        onClick={() => setIsStudentDropdownOpen(true)}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-red-400 cursor-pointer flex items-center justify-between group transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-red-100 text-red-700 border border-red-200 flex items-center justify-center font-bold text-sm">
                            {chosenStudent.nama.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-slate-900 text-sm">{chosenStudent.nama}</h4>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-red-50 text-red-700 font-semibold border border-red-200">
                                {chosenStudent.kelas}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5 font-mono">
                              {chosenStudent.kode_unik} • Pinjaman Aktif:{' '}
                              <span className="font-bold text-amber-600">
                                {chosenStudent.total_pinjaman_aktif || 0}
                              </span>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="text-xs text-red-600 hover:text-red-700 font-semibold px-2 py-1"
                        >
                          Ganti Siswa
                        </button>
                      </div>
                    ) : (
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="Cari nama siswa, kelas, atau kode siswa..."
                          value={studentSearch}
                          onFocus={() => setIsStudentDropdownOpen(true)}
                          onChange={(e) => {
                            setStudentSearch(e.target.value);
                            setIsStudentDropdownOpen(true);
                          }}
                          className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-slate-900 placeholder:text-slate-400 shadow-sm"
                        />
                        <button
                          type="button"
                          onClick={() => setIsStudentDropdownOpen(!isStudentDropdownOpen)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${isStudentDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isStudentDropdownOpen && (
                          <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden max-h-56 overflow-y-auto animate-in fade-in zoom-in-95 duration-150 divide-y divide-slate-100">
                            {filteredStudents.length === 0 ? (
                              <div className="p-4 text-center text-xs text-slate-500">
                                Siswa tidak ditemukan
                              </div>
                            ) : (
                              filteredStudents.map((student) => (
                                <div
                                  key={student.id}
                                  onClick={() => {
                                    setSelectedStudent(student.kode_unik);
                                    setIsStudentDropdownOpen(false);
                                    setStudentSearch('');
                                  }}
                                  className={`p-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors ${
                                    selectedStudent === student.kode_unik ? 'bg-red-50' : ''
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xs border border-slate-200">
                                      {student.nama.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <h5 className="text-sm font-semibold text-slate-900">
                                        {student.nama}
                                      </h5>
                                      <p className="text-xs text-slate-500">
                                        Kelas {student.kelas} • <span className="font-mono text-red-600 font-semibold">{student.kode_unik}</span>
                                      </p>
                                    </div>
                                  </div>
                                  <span className="text-[11px] text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                    {student.total_pinjaman_aktif || 0} aktif
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Row 2: Book Selector (Modern Custom Combobox) */}
              <div className="relative" ref={bookDropdownRef}>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-red-600" />
                    <span>2. Pilih Buku dari Katalog</span>
                  </label>
                  {chosenBook && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsBookDropdownOpen(true);
                        setBookSearch('');
                      }}
                      className="text-xs text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 transition-colors"
                    >
                      Ganti Buku
                    </button>
                  )}
                </div>

                {/* Selected Book Card View */}
                {chosenBook && !isBookDropdownOpen ? (
                  <div
                    onClick={() => setIsBookDropdownOpen(true)}
                    className="p-4 rounded-2xl bg-red-50/40 border border-red-200 hover:border-red-400 cursor-pointer transition-all shadow-sm group relative overflow-hidden"
                  >
                    <div className="flex gap-3.5 items-center">
                      <div className="relative flex-shrink-0">
                        {chosenBook.cover_url ? (
                          <img
                            src={chosenBook.cover_url}
                            alt={chosenBook.nama_buku}
                            className="w-14 h-20 object-cover rounded-xl border border-slate-200 shadow-sm group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <div className="w-14 h-20 rounded-xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center text-slate-500 shadow-sm">
                            <BookOpen className="w-6 h-6" />
                            <span className="text-[10px] font-bold mt-1">BUKU</span>
                          </div>
                        )}
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center text-white">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                            {chosenBook.kategori || 'Umum'}
                          </span>
                          <span className="text-[10px] font-mono text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200 font-semibold">
                            {chosenBook.kode_unik}
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-900 text-base mt-1 truncate group-hover:text-red-700 transition-colors">
                          {chosenBook.nama_buku}
                        </h4>
                        <p className="text-xs text-slate-600 truncate">
                          Penulis: <span className="text-slate-800 font-semibold">{chosenBook.penulis || '-'}</span>
                        </p>

                        <div className="flex items-center gap-3 mt-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-md ${
                              chosenBook.jumlah_stok > 0
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${chosenBook.jumlah_stok > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                            Stok: {chosenBook.jumlah_stok} buku
                          </span>
                          {chosenBook.shelf_name && (
                            <span className="text-slate-600 text-[11px] font-medium truncate">
                              📍 {chosenBook.shelf_name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-slate-400 group-hover:text-red-600 p-2 transition-colors">
                        <ChevronDown className="w-5 h-5 -rotate-90 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Custom Searchable Dropdown Input */
                  <div className="relative">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Cari judul buku, penulis, kategori, atau kode..."
                        value={bookSearch}
                        onFocus={() => setIsBookDropdownOpen(true)}
                        onChange={(e) => {
                          setBookSearch(e.target.value);
                          setIsBookDropdownOpen(true);
                        }}
                        className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-slate-900 placeholder:text-slate-400 shadow-sm"
                      />
                      {bookSearch ? (
                        <button
                          type="button"
                          onClick={() => setBookSearch('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIsBookDropdownOpen(!isBookDropdownOpen)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${isBookDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>
                      )}
                    </div>

                    {/* Dropdown Options Popup */}
                    {isBookDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden max-h-72 overflow-y-auto animate-in fade-in zoom-in-95 duration-150 divide-y divide-slate-100">
                        {filteredBooks.length === 0 ? (
                          <div className="py-8 px-4 text-center">
                            <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                            <p className="text-sm font-semibold text-slate-700">Buku tidak ditemukan</p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Coba kata kunci lain atau periksa ejaan judul/penulis.
                            </p>
                          </div>
                        ) : (
                          filteredBooks.map((book) => {
                            const isOutOfStock = book.jumlah_stok <= 0;
                            const isSelected = selectedBook === book.kode_unik;

                            return (
                              <div
                                key={book.id}
                                onClick={() => {
                                  if (!isOutOfStock) {
                                    setSelectedBook(book.kode_unik);
                                    setIsBookDropdownOpen(false);
                                    setBookSearch('');
                                  }
                                }}
                                className={`p-3 transition-all flex items-center gap-3 cursor-pointer ${
                                  isOutOfStock
                                    ? 'opacity-40 cursor-not-allowed bg-slate-50'
                                    : isSelected
                                    ? 'bg-red-50 hover:bg-red-100'
                                    : 'hover:bg-slate-50'
                                }`}
                              >
                                {book.cover_url ? (
                                  <img
                                    src={book.cover_url}
                                    alt={book.nama_buku}
                                    className="w-10 h-14 object-cover rounded-lg border border-slate-200 flex-shrink-0 shadow-sm"
                                  />
                                ) : (
                                  <div className="w-10 h-14 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 flex-shrink-0">
                                    <BookOpen className="w-5 h-5" />
                                  </div>
                                )}

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <h5 className="text-sm font-bold text-slate-900 truncate">
                                      {book.nama_buku}
                                    </h5>
                                    {isSelected && (
                                      <Check className="w-4 h-4 text-red-600 flex-shrink-0" />
                                    )}
                                  </div>
                                  <p className="text-xs text-slate-600 truncate">
                                    {book.penulis || 'Penulis tidak diketahui'}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-medium">
                                      {book.kategori || 'Umum'}
                                    </span>
                                    <span className="text-[10px] font-mono text-slate-500 font-medium">
                                      {book.kode_unik}
                                    </span>
                                  </div>
                                </div>

                                <div className="text-right flex-shrink-0">
                                  <span
                                    className={`inline-block text-[11px] font-bold px-2 py-1 rounded-lg ${
                                      isOutOfStock
                                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    }`}
                                  >
                                    {isOutOfStock ? 'Habis' : `Stok: ${book.jumlah_stok}`}
                                  </span>
                                  {book.shelf_name && (
                                    <p className="text-[10px] text-slate-500 mt-1 truncate max-w-[90px]">
                                      {book.shelf_name}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Loan / Reservation Mode Toggle for Guru, or Info Card for Murid */}
              {isGuru && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Metode Peminjaman</p>
                    <p className="text-[11px] text-slate-500">
                      Pilih apakah buku diserahkan sekarang atau direservasi untuk diambil nanti.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setLoanType('DIRECT')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                        loanType === 'DIRECT'
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Langsung Serah
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoanType('RESERVATION')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                        loanType === 'RESERVATION'
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Reservasi / Booking
                    </button>
                  </div>
                </div>
              )}

              {/* Booking Info Banner for Murid */}
              {isMurid && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-600 flex-shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-amber-900">
                      Sistem Booking Kelas (Click & Collect)
                    </h5>
                    <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed font-medium">
                      Kamu bisa booking buku sekarang dari kelas! Stok buku akan di-hold oleh sistem. Setelah booking, silakan temui guru di meja piket/perpustakaan untuk mengambil buku fisik.
                    </p>
                  </div>
                </div>
              )}

              {/* Row 3: Pickup Date (For Reservation) & Loan Duration */}
              {(isMurid || loanType === 'RESERVATION') ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-600" />
                      Rencana Ambil Buku di Guru
                    </label>
                    <input
                      type="date"
                      min={todayStr}
                      max={maxReservationDate}
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      required
                      className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:border-red-500 shadow-sm"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Maksimal reservasi: 2 minggu ke depan ({maxReservationDate})
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-red-600" />
                      Durasi Pinjam (Maksimal 7 Hari)
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 3, 5, 7].map((days) => (
                        <button
                          type="button"
                          key={days}
                          onClick={() => handleDurationPreset(days)}
                          className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                            durationDays === days
                              ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                              : 'bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-200'
                          }`}
                        >
                          {days} Hari
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-red-600" />
                        Tanggal Pinjam
                      </label>
                      <input
                        type="date"
                        value={borrowDate}
                        onChange={(e) => handleStartDateChange(e.target.value)}
                        required
                        className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-red-500 shadow-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        Tanggal Jatuh Tempo (Maks. 7 Hari)
                      </label>
                      <input
                        type="date"
                        min={borrowDate}
                        max={maxDueDate}
                        value={dueDate}
                        onChange={(e) => handleDueDateChange(e.target.value)}
                        required
                        className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:border-red-500 shadow-sm"
                      />
                    </div>
                  </div>

                  {/* Duration Presets */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                        Durasi Pinjam (Maksimal 7 Hari):
                      </label>
                      <span className="text-[11px] font-medium text-slate-500">
                        {durationDays} Hari terpilih
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 3, 5, 7].map((days) => (
                        <button
                          type="button"
                          key={days}
                          onClick={() => handleDurationPreset(days)}
                          className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                            durationDays === days
                              ? 'bg-red-600 text-white border-red-600 shadow-sm'
                              : 'bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-200'
                          }`}
                        >
                          {days} Hari
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* Modal Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading || fetching}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold text-white shadow-sm flex items-center gap-2 transition-all disabled:opacity-50 ${
                (isMurid || loanType === 'RESERVATION')
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {isMurid
                      ? 'Booking Buku Sekarang'
                      : loanType === 'RESERVATION'
                      ? 'Simpan Reservasi'
                      : 'Konfirmasi Peminjaman'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
