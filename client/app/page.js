'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Users,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Sparkles,
  Layers,
  ScrollText,
  RotateCcw,
  BellRing,
  Printer,
  ChevronRight,
  TrendingUp,
  Calendar,
  BookMarked,
  PackageCheck,
  Check,
  X
} from 'lucide-react';
import api from '../lib/api';
import ReturnModal from '../components/ReturnModal';
import ReminderModal from '../components/ReminderModal';
import ReceiptModal from '../components/ReceiptModal';
import BorrowModal from '../components/BorrowModal';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/Toast';
import PinjamSayaPage from './pinjam-saya/page';

export default function DashboardPage() {
  const { isMurid, isLoaded } = useAuth();
  const [stats, setStats] = useState(null);
  const [activeLoans, setActiveLoans] = useState([]);
  const [pendingPickups, setPendingPickups] = useState([]);
  const [pendingReturns, setPendingReturns] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedBorrowing, setSelectedBorrowing] = useState(null);
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [isReminderOpen, setIsReminderOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isBorrowOpen, setIsBorrowOpen] = useState(false);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, loansRes] = await Promise.all([
        api.getStats(),
        api.getBorrowings({ status: 'ALL' })
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (loansRes.success) {
        const all = loansRes.data || [];
        const active = all.filter(
          (b) => b.status === 'DIPINJAM' || b.status === 'TERLAMBAT'
        );
        const pickups = all.filter((b) => b.status === 'MENUNGGU_AMBIL');
        const returns = all.filter((b) => b.status === 'MENUNGGU_KEMBALI');

        setActiveLoans(active);
        setPendingPickups(pickups);
        setPendingReturns(returns);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleHandover = async (item) => {
    try {
      const res = await api.handoverBorrowing(item.id);
      if (res.success) {
        showToast(
          `Buku "${item.book_nama}" telah diserahkan kepada ${item.student_nama}. Status kini DIPINJAM.`,
          'success',
          'Penyerahan Berhasil'
        );
        loadDashboardData();
      }
    } catch (err) {
      showToast(err.message || 'Gagal menyerahkan buku', 'error');
    }
  };

  const handleCancelBooking = async (item) => {
    if (!window.confirm(`Batalkan reservasi buku "${item.book_nama}" untuk ${item.student_nama}? Stok akan dikembalikan.`)) {
      return;
    }
    try {
      const res = await api.cancelBorrowing(item.id);
      if (res.success) {
        showToast(`Reservasi buku "${item.book_nama}" berhasil dibatalkan.`, 'info', 'Reservasi Dibatalkan');
        loadDashboardData();
      }
    } catch (err) {
      showToast(err.message || 'Gagal membatalkan reservasi', 'error');
    }
  };

  const handleQuickVerifyReturn = async (item) => {
    try {
      const res = await api.verifyReturnBorrowing(item.id);
      if (res.success) {
        showToast(
          `Pengembalian buku "${item.book_nama}" dari ${item.student_nama} berhasil diverifikasi! Stok telah bertambah.`,
          'success',
          'Buku Diterima Kembali'
        );
        loadDashboardData();
      }
    } catch (err) {
      showToast(err.message || 'Gagal memverifikasi pengembalian', 'error');
    }
  };

  const handleReturnSuccess = () => {
    loadDashboardData();
  };

  const handleReminderSuccess = () => {
    loadDashboardData();
  };

  const openReturnModal = (item) => {
    setSelectedBorrowing(item);
    setIsReturnOpen(true);
  };

  const openReminderModal = (item) => {
    setSelectedBorrowing(item);
    setIsReminderOpen(true);
  };

  const openReceiptModal = (item) => {
    setSelectedBorrowing(item);
    setIsReceiptOpen(true);
  };

  const overdueCount = stats ? stats.overdueLoans : 0;
  const dueSoonCount = stats ? stats.mendekatiTenggat : 0;

  if (isLoaded && isMurid) {
    return <PinjamSayaPage />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Alert Banner for Overdue / Due Soon */}
      {(overdueCount > 0 || dueSoonCount > 0) && (
        <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                Peringatan Tenggat Peminjaman
                {overdueCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-red-600 text-white">
                    {overdueCount} Terlambat
                  </span>
                )}
                {dueSoonCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300">
                    {dueSoonCount} Jatuh Tempo Segera
                  </span>
                )}
              </h4>
              <p className="text-xs text-slate-600">
                Ada buku yang perlu ditindaklanjuti. Kirimkan pengingat WhatsApp atau perpanjang masa pinjam.
              </p>
            </div>
          </div>
          <Link
            href="/pengingat"
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
          >
            <span>Buka Pengingat Tenggat</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Buku */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:border-red-300 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
              <BookOpen className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-semibold text-red-700 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
              {stats ? `${stats.totalJudul} Judul` : '...'}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Stok Buku
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
            {stats ? stats.totalBuku.toLocaleString('id-ID') : '...'}
          </h3>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-slate-600">Siap Dipinjam Siswa</span>
          </p>
        </div>

        {/* Pinjaman Aktif */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:border-blue-300 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <Clock className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
              Aktif
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Sedang Dipinjam
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
            {stats ? stats.activeLoans : '...'}
          </h3>
          <p className="text-xs text-slate-500 mt-2">
            Dari total {stats ? stats.totalPeminjaman : 0} riwayat transaksi
          </p>
        </div>

        {/* Terlambat */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:border-amber-300 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <span
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                overdueCount > 0
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {overdueCount > 0 ? 'Perlu Follow Up' : 'Nihil'}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Peminjaman Terlambat
          </p>
          <h3 className="text-3xl font-extrabold text-red-600 mt-1">
            {overdueCount}
          </h3>
          <p className="text-xs text-slate-500 mt-2">
            {dueSoonCount} peminjaman mendekati tenggat
          </p>
        </div>

        {/* Total Anggota / Siswa */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:border-emerald-300 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Terverifikasi
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Anggota Siswa
          </p>
          <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
            {stats ? stats.totalSiswa : '...'}
          </h3>
          <p className="text-xs text-slate-500 mt-2">
            Terdaftar dalam sistem perpustakaan
          </p>
        </div>
      </div>

      {/* QUEUE 1: ANTREAN PENGAMBILAN BUKU DARI KELAS (RESERVASI MURID) */}
      {pendingPickups.length > 0 && (
        <div className="p-6 rounded-3xl border border-amber-300 bg-amber-50/70 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 font-bold flex-shrink-0">
                <PackageCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>Antrean Pengambilan Buku dari Kelas (Reservasi)</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-amber-500 text-white">
                    {pendingPickups.length} Siap Diambil
                  </span>
                </h3>
                <p className="text-xs text-slate-600">
                  Murid telah meminjam/booking dari kelas. Klik <strong>"Serahkan Buku"</strong> saat murid mengambil fisik buku di meja.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {pendingPickups.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white border border-amber-200 flex flex-col justify-between space-y-3 hover:border-amber-400 transition-all shadow-sm"
              >
                <div className="flex items-start gap-3">
                  {item.book_cover ? (
                    <img
                      src={item.book_cover}
                      alt={item.book_nama}
                      className="w-12 h-16 object-cover rounded-lg border border-slate-200 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-16 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-bold text-xs flex-shrink-0">
                      BK
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-[10px] text-amber-700 font-bold">
                      {item.kode_unik}
                    </span>
                    <h4 className="font-bold text-slate-900 text-xs truncate max-w-[200px]" title={item.book_nama}>
                      {item.book_nama}
                    </h4>
                    <p className="text-xs text-slate-600 font-medium truncate mt-0.5">
                      👤 {item.student_nama} <span className="text-red-600 text-[11px] font-semibold">({item.student_kelas})</span>
                    </p>
                    <p className="text-[11px] text-amber-800 mt-1 flex items-center gap-1 font-semibold">
                      <Calendar className="w-3 h-3 text-amber-600" />
                      Ambil: {item.tanggal_rencana_ambil || item.tanggal_pinjam}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => handleCancelBooking(item)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 text-xs font-semibold border border-slate-200 hover:border-rose-300 transition-all"
                  >
                    Batal
                  </button>
                  <button
                    onClick={() => handleHandover(item)}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Serahkan Buku</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUEUE 2: ANTREAN VERIFIKASI PENGEMBALIAN BUKU */}
      {pendingReturns.length > 0 && (
        <div className="p-6 rounded-3xl border border-blue-200 bg-blue-50/60 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold flex-shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>Antrean Verifikasi Pengembalian Buku</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-blue-600 text-white">
                    {pendingReturns.length} Menunggu Verifikasi
                  </span>
                </h3>
                <p className="text-xs text-slate-600">
                  Murid mengajukan pengembalian buku. Periksa kondisi fisik buku lalu klik <strong>"Verifikasi & Terima Buku"</strong>.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {pendingReturns.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white border border-blue-200 flex flex-col justify-between space-y-3 hover:border-blue-400 transition-all shadow-sm"
              >
                <div className="flex items-start gap-3">
                  {item.book_cover ? (
                    <img
                      src={item.book_cover}
                      alt={item.book_nama}
                      className="w-12 h-16 object-cover rounded-lg border border-slate-200 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-16 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs flex-shrink-0">
                      BK
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-[10px] text-blue-700 font-bold">
                      {item.kode_unik}
                    </span>
                    <h4 className="font-bold text-slate-900 text-xs truncate max-w-[200px]" title={item.book_nama}>
                      {item.book_nama}
                    </h4>
                    <p className="text-xs text-slate-600 font-medium truncate mt-0.5">
                      👤 {item.student_nama} <span className="text-red-600 text-[11px] font-semibold">({item.student_kelas})</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Tenggat: {item.tanggal_jatuh_tempo}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => openReturnModal(item)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-all"
                  >
                    Detail Denda
                  </button>
                  <button
                    onClick={() => handleQuickVerifyReturn(item)}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verifikasi & Terima Buku</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Section: Active Circulation Table & Right Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Active Loans Circulation */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-red-600" />
                Peminjaman Sedang Berjalan (Sirkulasi)
              </h3>
              <p className="text-xs text-slate-500">
                Daftar buku yang saat ini sedang dipinjam oleh siswa
              </p>
            </div>
            <Link
              href="/history"
              className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 transition-colors"
            >
              <span>Lihat Semua Riwayat</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
            {loading ? (
              <div className="py-16 text-center text-slate-500 text-sm animate-pulse">
                Memuat data peminjaman sirkulasi...
              </div>
            ) : activeLoans.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto opacity-70" />
                <h4 className="text-sm font-semibold text-slate-800">
                  Tidak Ada Peminjaman Aktif
                </h4>
                <p className="text-xs text-slate-500">
                  Semua buku telah dikembalikan atau belum ada transaksi baru.
                </p>
                <button
                  onClick={() => setIsBorrowOpen(true)}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-sm"
                >
                  Pinjam Buku Sekarang
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[11px] font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3.5 font-bold text-slate-700">Peminjam & Buku</th>
                      <th className="px-5 py-3.5 font-bold text-slate-700 whitespace-nowrap">Jatuh Tempo</th>
                      <th className="px-5 py-3.5 font-bold text-slate-700 whitespace-nowrap">Status</th>
                      <th className="px-5 py-3.5 font-bold text-slate-700 text-right whitespace-nowrap">Aksi Cepat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {activeLoans.map((item) => {
                      const isOverdue = item.status === 'TERLAMBAT';

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/80 transition-colors group"
                        >
                          <td className="px-5 py-3.5 align-middle">
                            <div className="flex items-center gap-3">
                              {item.book_cover ? (
                                <img
                                  src={item.book_cover}
                                  alt={item.book_nama}
                                  className="w-10 h-14 object-cover rounded-lg border border-slate-200 shadow-sm flex-shrink-0"
                                />
                              ) : (
                                <div className="w-10 h-14 rounded-lg bg-red-50 border border-red-200 flex flex-col items-center justify-center text-red-600 font-bold text-xs flex-shrink-0 shadow-sm">
                                  <BookMarked className="w-4 h-4 mb-0.5 text-red-600" />
                                  <span className="text-[10px]">BK</span>
                                </div>
                              )}
                              <div className="min-w-0 pr-2">
                                <h4 className="font-bold text-slate-900 text-sm truncate max-w-[240px]" title={item.book_nama}>
                                  {item.book_nama}
                                </h4>
                                <p className="text-xs text-slate-600 truncate mt-0.5">
                                  {item.student_nama}{' '}
                                  <span className="text-red-600 text-[11px] font-bold">
                                    ({item.student_kelas})
                                  </span>
                                </p>
                                <span className="inline-block mt-0.5 text-[10px] font-mono text-blue-700 font-semibold">
                                  {item.kode_unik}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-3.5 align-middle whitespace-nowrap">
                            <div className="space-y-0.5">
                              <p className="font-bold text-slate-900 text-sm flex items-center gap-1.5 whitespace-nowrap">
                                <Calendar className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                                <span>{item.tanggal_jatuh_tempo}</span>
                              </p>
                              <p className="text-[11px] text-slate-500 whitespace-nowrap pl-5">
                                Pinjam: {item.tanggal_pinjam}
                              </p>
                            </div>
                          </td>

                          <td className="px-5 py-3.5 align-middle whitespace-nowrap">
                            {isOverdue ? (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-300 whitespace-nowrap">
                                  <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                                  <span>Terlambat ({item.terlambat_hari} Hari)</span>
                                </span>
                                <div>
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-red-50 text-red-700 border border-red-200 whitespace-nowrap">
                                    💰 Denda: Rp {item.denda.toLocaleString('id-ID')}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 whitespace-nowrap">
                                <Clock className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                                <span>Sisa {item.sisa_hari} hari</span>
                              </span>
                            )}
                          </td>

                          <td className="px-5 py-3.5 align-middle text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                              <button
                                onClick={() => openReturnModal(item)}
                                title="Kembalikan Buku"
                                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-300 hover:border-emerald-600 transition-all text-xs flex items-center gap-1.5 font-semibold shadow-sm"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Kembalikan</span>
                              </button>

                              <button
                                onClick={() => openReminderModal(item)}
                                title="Kirim Pengingat / Perpanjang"
                                className="p-2 rounded-xl bg-amber-50 hover:bg-amber-500 text-amber-700 hover:text-white border border-amber-300 transition-all text-xs font-semibold"
                              >
                                <BellRing className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => openReceiptModal(item)}
                                title="Cetak Struk"
                                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-300 transition-all text-xs"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Categories Distribution & Live Activity Feed */}
        <div className="space-y-6">
          {/* Categories Distribution */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-red-600" />
                Distribusi Kategori Koleksi
              </h3>
              <Link
                href="/buku"
                className="text-[11px] font-semibold text-red-600 hover:underline"
              >
                Lihat Katalog
              </Link>
            </div>

            <div className="space-y-3 pt-1">
              {stats && stats.categories && Object.keys(stats.categories).length > 0 ? (
                Object.entries(stats.categories).map(([category, count]) => {
                  const percent = stats.totalJudul > 0 ? Math.round((count / stats.totalJudul) * 100) : 0;
                  return (
                    <div key={category} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-800 truncate max-w-[170px]">
                          {category}
                        </span>
                        <span className="font-mono text-slate-600">
                          {count} judul ({percent}%)
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                        <div
                          className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-red-600 to-amber-500"
                          style={{ width: `${Math.min(100, percent)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-500 py-2">Belum ada data kategori</p>
              )}
            </div>
          </div>

          {/* Live Activity Log */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-red-600" />
                Audit Trail & Aktivitas Terakhir
              </h3>
              <Link
                href="/logs"
                className="text-[11px] font-semibold text-red-600 hover:underline"
              >
                Lihat Semua
              </Link>
            </div>

            <div className="space-y-3 pt-1">
              {stats && stats.recentLogs && stats.recentLogs.length > 0 ? (
                stats.recentLogs.slice(0, 4).map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-red-700">{log.aktivitas}</span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {log.jam} • {log.tanggal}
                      </span>
                    </div>
                    <p className="text-slate-700 line-clamp-2 leading-relaxed">
                      {log.keterangan}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 text-center py-4">
                  Belum ada catatan aktivitas.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Global Modals for dashboard actions */}
      <ReturnModal
        isOpen={isReturnOpen}
        borrowing={selectedBorrowing}
        onClose={() => setIsReturnOpen(false)}
        onSuccess={handleReturnSuccess}
      />

      <ReminderModal
        isOpen={isReminderOpen}
        borrowing={selectedBorrowing}
        onClose={() => setIsReminderOpen(false)}
        onSuccess={handleReminderSuccess}
      />

      <ReceiptModal
        isOpen={isReceiptOpen}
        borrowing={selectedBorrowing}
        onClose={() => setIsReceiptOpen(false)}
      />

      <BorrowModal
        isOpen={isBorrowOpen}
        onClose={() => setIsBorrowOpen(false)}
        onSuccess={handleReturnSuccess}
      />
    </div>
  );
}
