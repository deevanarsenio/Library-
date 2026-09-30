'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  BookmarkCheck,
  RotateCcw,
  Sparkles,
  ArrowRight,
  User,
  Phone,
  Mail,
  GraduationCap,
  KeyRound,
  X,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import BorrowModal from '../../components/BorrowModal';
import ReturnModal from '../../components/ReturnModal';
import ReceiptModal from '../../components/ReceiptModal';
import ChangeStudentPasswordModal from '../../components/ChangeStudentPasswordModal';
import { showToast } from '../../components/Toast';

export default function PinjamSayaPage() {
  const { role, currentStudent, isMurid, openRoleModal } = useAuth();
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  // Change student password modal
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  const fetchMyBorrowings = async () => {
    setLoading(true);
    try {
      const res = await api.getBorrowings({ status: 'ALL' });
      if (res.success && res.data) {
        if (currentStudent) {
          // Filter to only this student's loans
          const filtered = res.data.filter(
            (b) => b.kode_siswa === currentStudent.kode_unik || b.student_nama === currentStudent.nama
          );
          setBorrowings(filtered);
        } else {
          setBorrowings(res.data);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBorrowings();
  }, [currentStudent]);

  const handleCancelReservation = async (id, title) => {
    if (!window.confirm(`Batalkan reservasi buku "${title}"? Stok buku akan dikembalikan.`)) {
      return;
    }
    try {
      const res = await api.cancelBorrowing(id);
      if (res.success) {
        showToast(`Reservasi buku "${title}" berhasil dibatalkan.`, 'info', 'Reservasi Dibatalkan');
        fetchMyBorrowings();
      }
    } catch (err) {
      showToast(err.message || 'Gagal membatalkan reservasi', 'error');
    }
  };

  const handleRequestReturn = async (id, title) => {
    if (!window.confirm(`Ajukan pengembalian buku "${title}"? Silakan bawa fisik buku ke meja Guru/Perpustakaan untuk diverifikasi.`)) {
      return;
    }
    try {
      const res = await api.requestReturnBorrowing(id);
      if (res.success) {
        showToast(`Pengembalian buku "${title}" berhasil diajukan. Silakan serahkan ke guru.`, 'success', 'Pengajuan Terkirim');
        fetchMyBorrowings();
      }
    } catch (err) {
      showToast(err.message || 'Gagal mengajukan pengembalian', 'error');
    }
  };

  const pendingPickups = borrowings.filter((b) => b.status === 'MENUNGGU_AMBIL');
  const activeLoans = borrowings.filter((b) => b.status === 'DIPINJAM' || b.status === 'TERLAMBAT');
  const pendingReturns = borrowings.filter((b) => b.status === 'MENUNGGU_KEMBALI');
  const pastLoans = borrowings.filter((b) => b.status === 'DIKEMBALIKAN');
  const overdueLoans = borrowings.filter((b) => b.status === 'TERLAMBAT');

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Student Profile Card */}
      <div className="p-6 rounded-3xl border border-slate-200 bg-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-red-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-sm">
            {currentStudent ? currentStudent.nama.charAt(0).toUpperCase() : <GraduationCap className="w-8 h-8" />}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200">
                Portal Murid / Siswa
              </span>
              {currentStudent && (
                <span className="font-mono text-[11px] text-slate-700 font-bold bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {currentStudent.kode_unik}
                </span>
              )}
            </div>

            <h1 className="text-2xl font-black text-slate-900 mt-1">
              {currentStudent ? currentStudent.nama : 'Peminjaman Saya'}
            </h1>

            <p className="text-xs text-slate-500 mt-1 flex items-center gap-3 font-medium">
              <span>Kelas: <strong className="text-slate-800">{currentStudent?.kelas || '-'}</strong></span>
              <span>•</span>
              <span>Kontak: <strong className="text-slate-800">{currentStudent?.nomor_telp || '-'}</strong></span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsBorrowModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" />
            <span>Pinjam Buku Baru</span>
          </button>

          {currentStudent && (
            <button
              onClick={() => setIsChangePasswordOpen(true)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 transition-all flex items-center gap-1.5"
              title="Ubah Password Akun Siswa"
            >
              <KeyRound className="w-3.5 h-3.5 text-red-600" />
              <span>Ganti Password</span>
            </button>
          )}

          <button
            onClick={openRoleModal}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 text-xs font-semibold border border-slate-300 transition-all"
          >
            Ganti Akun
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50 shadow-sm">
          <div className="flex items-center justify-between text-amber-700 mb-1.5">
            <Sparkles className="w-4 h-4" />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
              Booking
            </span>
          </div>
          <p className="text-[11px] font-bold text-amber-800 uppercase">Menunggu Diambil</p>
          <h3 className="text-xl font-black text-slate-900 mt-1">{pendingPickups.length} Buku</h3>
        </div>

        <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50 shadow-sm">
          <div className="flex items-center justify-between text-blue-700 mb-1.5">
            <Clock className="w-4 h-4" />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
              Aktif
            </span>
          </div>
          <p className="text-[11px] font-bold text-blue-800 uppercase">Sedang Dipinjam</p>
          <h3 className="text-xl font-black text-slate-900 mt-1">{activeLoans.length} Buku</h3>
        </div>

        <div className="p-4 rounded-2xl border border-orange-200 bg-orange-50 shadow-sm">
          <div className="flex items-center justify-between text-orange-700 mb-1.5">
            <RotateCcw className="w-4 h-4" />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 border border-orange-200">
              Verifikasi
            </span>
          </div>
          <p className="text-[11px] font-bold text-orange-800 uppercase">Menunggu Guru</p>
          <h3 className="text-xl font-black text-slate-900 mt-1">{pendingReturns.length} Buku</h3>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50 shadow-sm">
          <div className="flex items-center justify-between text-emerald-700 mb-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              Selesai
            </span>
          </div>
          <p className="text-[11px] font-bold text-emerald-800 uppercase">Dikembalikan</p>
          <h3 className="text-xl font-black text-slate-900 mt-1">{pastLoans.length} Buku</h3>
        </div>
      </div>

      {/* SECTION 1: RESERVASI / BOOKING DARI KELAS (MENUNGGU DIAMBIL) */}
      {pendingPickups.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <span>Reservasi dari Kelas — Siap Diambil di Guru ({pendingPickups.length})</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingPickups.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl border border-amber-200 bg-white flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div className="flex gap-4">
                  {item.book_cover ? (
                    <img
                      src={item.book_cover}
                      alt={item.book_nama}
                      className="w-16 h-22 object-cover rounded-xl border border-slate-200 shadow-sm flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-22 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 font-bold text-sm flex-shrink-0">
                      BK
                    </div>
                  )}

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-red-600 font-bold">
                        {item.kode_unik}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Menunggu Diambil
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">
                      {item.book_nama}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Kategori: <span className="text-slate-800 font-medium">{item.book_kategori}</span>
                    </p>
                    <p className="text-xs text-amber-800 font-semibold">
                      📍 Silakan ambil buku fisik di meja Guru / Perpustakaan
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-amber-800 block uppercase font-bold">
                      Rencana Ambil
                    </span>
                    <span className="font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-600" />
                      {item.tanggal_rencana_ambil || item.tanggal_pinjam}
                    </span>
                  </div>

                  <span className="text-[11px] text-slate-600 font-medium">
                    Durasi: <strong className="text-slate-900">{item.durasi_hari || 7} Hari</strong>
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setSelectedItem(item);
                      setIsReceiptModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs border border-slate-200 transition-colors"
                  >
                    Slip Booking
                  </button>

                  <button
                    onClick={() => handleCancelReservation(item.id, item.book_nama)}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-colors flex items-center gap-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Batalkan Booking</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: MENUNGGU VERIFIKASI PENGEMBALIAN OLEH GURU */}
      {pendingReturns.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-orange-600" />
              <span>Menunggu Verifikasi Guru di Meja Piket/Perpus ({pendingReturns.length})</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingReturns.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl border border-orange-200 bg-white flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div className="flex gap-4">
                  {item.book_cover ? (
                    <img
                      src={item.book_cover}
                      alt={item.book_nama}
                      className="w-16 h-22 object-cover rounded-xl border border-slate-200 shadow-sm flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-22 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 font-bold text-sm flex-shrink-0">
                      BK
                    </div>
                  )}

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-orange-600 font-bold">
                        {item.kode_unik}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-800 border border-orange-200">
                        Proses Verifikasi
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">
                      {item.book_nama}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Kategori: <span className="text-slate-800 font-medium">{item.book_kategori}</span>
                    </p>
                    <p className="text-xs text-orange-800 font-medium mt-1">
                      ⏳ Pengembalian sudah diajukan. Guru akan memeriksa fisik buku dan menyetujui pengembalian.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-600 font-medium">
                    Tenggat sebelumnya: <strong className="text-slate-800">{item.tanggal_jatuh_tempo}</strong>
                  </span>
                  <button
                    onClick={() => {
                      setSelectedItem(item);
                      setIsReceiptModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs border border-slate-200 transition-colors"
                  >
                    Slip Bukti
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: BUKU SEDANG DIPINJAM */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-red-600" />
            <span>Buku yang Sedang Dipinjam ({activeLoans.length})</span>
          </h2>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500 text-xs animate-pulse">
            Memuat data buku pinjaman...
          </div>
        ) : activeLoans.length === 0 ? (
          <div className="p-10 rounded-2xl border border-slate-200 bg-white text-center space-y-3 shadow-sm">
            <BookmarkCheck className="w-10 h-10 text-emerald-600 mx-auto opacity-80" />
            <h3 className="text-base font-bold text-slate-900">Tidak ada pinjaman buku aktif</h3>
            <p className="text-xs text-slate-500">
              Anda sedang tidak memegang buku fisik. Mau membaca buku baru dari kelas?
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setIsBorrowModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Booking Buku dari Kelas</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {activeLoans.map((item) => {
              const isOverdue = item.status === 'TERLAMBAT';

              return (
                <div
                  key={item.id}
                  className={`p-5 rounded-2xl border bg-white flex flex-col justify-between space-y-4 shadow-sm transition-all ${
                    isOverdue
                      ? 'border-rose-300 ring-1 ring-rose-300'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex gap-4">
                    {item.book_cover ? (
                      <img
                        src={item.book_cover}
                        alt={item.book_nama}
                        className="w-16 h-22 object-cover rounded-xl border border-slate-200 shadow-sm flex-shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-22 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 font-bold text-sm flex-shrink-0">
                        BK
                      </div>
                    )}

                    <div className="space-y-1 min-w-0 flex-1">
                      <span className="font-mono text-[10px] text-red-600 font-bold">
                        {item.kode_unik}
                      </span>
                      <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">
                        {item.book_nama}
                      </h3>
                      <p className="text-xs text-slate-600">
                        Kategori: <span className="text-slate-800 font-medium">{item.book_kategori}</span>
                      </p>
                      <p className="text-xs text-slate-600">
                        Lokasi: <span className="text-slate-800 font-medium">{item.shelf_nama}</span>
                      </p>
                    </div>
                  </div>

                  {/* Due Date Indicator */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[11px] text-slate-500 block font-medium">Jatuh Tempo</span>
                      <span className="font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-red-600" />
                        {item.tanggal_jatuh_tempo}
                      </span>
                    </div>

                    <div className="text-right">
                      {isOverdue ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertTriangle className="w-3 h-3" />
                          Terlambat {item.terlambat_hari} hari
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Clock className="w-3 h-3 text-emerald-600" />
                          Sisa {item.sisa_hari} hari lagi
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                    <button
                      onClick={() => {
                        setSelectedItem(item);
                        setIsReceiptModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
                    >
                      Slip
                    </button>

                    <button
                      onClick={() => handleRequestReturn(item.id, item.book_nama)}
                      className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Kembalikan ke Guru</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 4: RIWAYAT BUKU YANG SUDAH DIKEMBALIKAN */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>Riwayat Pengembalian Selesai ({pastLoans.length})</span>
        </h2>

        {pastLoans.length === 0 ? (
          <div className="p-8 rounded-2xl border border-slate-200 bg-white text-center text-xs text-slate-500 shadow-sm">
            Belum ada riwayat buku yang dikembalikan.
          </div>
        ) : (
          <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[650px]">
                <thead className="bg-slate-50 text-slate-700 uppercase tracking-wider text-[10px] border-b border-slate-200 font-bold">
                  <tr>
                    <th className="px-5 py-3.5">Kode</th>
                    <th className="px-5 py-3.5">Judul Buku</th>
                    <th className="px-4 py-3.5">Tgl Pinjam</th>
                    <th className="px-4 py-3.5">Tgl Kembali</th>
                    <th className="px-4 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                  {pastLoans.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-mono text-red-600 font-bold">
                        {item.kode_unik}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-900">{item.book_nama}</td>
                      <td className="px-4 py-3.5 text-slate-600">{item.tanggal_pinjam}</td>
                      <td className="px-4 py-3.5 text-emerald-700 font-bold">
                        {item.tanggal_kembali}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Selesai Diverifikasi
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Change Password Modal */}
      <ChangeStudentPasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
      />

      {/* Borrow Modal */}
      <BorrowModal
        isOpen={isBorrowModalOpen}
        onClose={() => setIsBorrowModalOpen(false)}
        onSuccess={fetchMyBorrowings}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        item={selectedItem}
      />
    </div>
  );
}
