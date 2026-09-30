'use client';
import { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  PlusCircle,
  RotateCcw,
  BellRing,
  Printer,
  Calendar,
  AlertTriangle,
  Clock,
  User,
  BookMarked,
  Filter
} from 'lucide-react';
import api from '../../lib/api';
import BorrowModal from '../../components/BorrowModal';
import ReturnModal from '../../components/ReturnModal';
import ReminderModal from '../../components/ReminderModal';
import ReceiptModal from '../../components/ReceiptModal';
import RoleGuard from '../../components/RoleGuard';

export default function PinjamPage() {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');

  // Modals
  const [isBorrowOpen, setIsBorrowOpen] = useState(false);
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [isReminderOpen, setIsReminderOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [selectedBorrowing, setSelectedBorrowing] = useState(null);

  const fetchBorrowings = async () => {
    setLoading(true);
    try {
      const res = await api.getBorrowings({
        status: filterStatus === 'ALL' ? '' : filterStatus,
        search
      });
      if (res.success) {
        // Filter to only show currently active (DIPINJAM or TERLAMBAT) unless looking at ALL/RETURNED
        let data = res.data || [];
        if (filterStatus === 'ACTIVE') {
          data = data.filter((b) => b.status === 'DIPINJAM' || b.status === 'TERLAMBAT');
        }
        setBorrowings(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBorrowings();
  }, [filterStatus, search]);

  const openReturn = (b) => {
    setSelectedBorrowing(b);
    setIsReturnOpen(true);
  };

  const openReminder = (b) => {
    setSelectedBorrowing(b);
    setIsReminderOpen(true);
  };

  const openReceipt = (b) => {
    setSelectedBorrowing(b);
    setIsReceiptOpen(true);
  };

  const activeCount = borrowings.filter((b) => b.status === 'DIPINJAM').length;
  const overdueCount = borrowings.filter((b) => b.status === 'TERLAMBAT').length;

  return (
    <RoleGuard requiredRole="GURU">
      <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <BookMarked className="w-6 h-6 text-brand-400" />
            Sirkulasi & Peminjaman Buku
          </h1>
          <p className="text-xs text-slate-400">
            Kelola transaksi peminjaman, pengembalian, dan perpanjangan masa pinjam buku
          </p>
        </div>

        <button
          onClick={() => setIsBorrowOpen(true)}
          className="bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-xs font-semibold px-5 py-3 rounded-xl shadow-glow flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Pinjam Buku Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari siswa, judul buku, kode unik, atau ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {[
            { key: 'ALL', label: 'Semua Status' },
            { key: 'ACTIVE', label: 'Sirkulasi Aktif' },
            { key: 'DIPINJAM', label: 'Dipinjam Normal' },
            { key: 'TERLAMBAT', label: 'Terlambat' },
            { key: 'DIKEMBALIKAN', label: 'Dikembalikan' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterStatus(tab.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                filterStatus === tab.key
                  ? 'bg-red-600 text-white shadow-sm font-bold'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Circulation Table */}
      <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
        {loading ? (
          <div className="py-20 text-center text-slate-500 text-sm animate-pulse">
            Memuat data transaksi sirkulasi...
          </div>
        ) : borrowings.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
            <h4 className="text-sm font-semibold text-slate-800">Tidak Ada Data Peminjaman</h4>
            <p className="text-xs text-slate-500">Coba ubah kata kunci pencarian atau status filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[11px] font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Kode Transaksi</th>
                  <th className="px-5 py-3.5">Peminjam</th>
                  <th className="px-5 py-3.5">Buku & Kategori</th>
                  <th className="px-4 py-3.5">Tgl Pinjam</th>
                  <th className="px-4 py-3.5">Jatuh Tempo</th>
                  <th className="px-4 py-3.5">Status & Denda</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {borrowings.map((item) => {
                  const isOverdue = item.status === 'TERLAMBAT';
                  const isReturned = item.status === 'DIKEMBALIKAN';

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4 font-mono text-blue-700 font-bold">
                        {item.kode_unik}
                      </td>

                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900 text-sm">{item.student_nama}</div>
                        <div className="text-slate-500 text-[11px]">
                          {item.student_kelas} • {item.kode_siswa}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900 truncate max-w-[200px]">
                          {item.book_nama}
                        </div>
                        <div className="text-slate-500 text-[11px]">
                          <span className="text-red-700 font-medium">{item.book_kategori}</span> • {item.kode_buku}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-slate-700 font-medium">
                        {item.tanggal_pinjam}
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="font-semibold text-sm">
                          <span
                            className={
                              isOverdue
                                ? 'text-red-600 font-mono font-bold'
                                : isReturned
                                ? 'text-slate-500 font-mono'
                                : 'text-slate-900 font-mono font-bold'
                            }
                          >
                            {item.tanggal_jatuh_tempo}
                          </span>
                        </div>
                        {item.tanggal_kembali ? (
                          <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                            Kembali: {item.tanggal_kembali}
                          </p>
                        ) : isOverdue ? (
                          <p className="text-[11px] text-red-600 font-semibold mt-0.5">
                            Lewat {item.terlambat_hari} hari
                          </p>
                        ) : (
                          <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                            Sisa {item.sisa_hari} hari
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        {isOverdue ? (
                          <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-800 border border-red-300">
                              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                              Terlambat ({item.terlambat_hari} Hari)
                            </span>
                            <div>
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-red-50 text-red-700 border border-red-200">
                                💰 Denda: Rp {item.denda.toLocaleString('id-ID')}
                              </span>
                            </div>
                          </div>
                        ) : isReturned ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                            Dikembalikan
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                            <Clock className="w-3.5 h-3.5 text-blue-600" />
                            Dipinjam ({item.sisa_hari} hari lagi)
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {!isReturned && (
                            <>
                              <button
                                onClick={() => openReturn(item)}
                                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-300 hover:border-emerald-600 font-semibold text-xs transition-all flex items-center gap-1"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Kembalikan</span>
                              </button>

                              <button
                                onClick={() => openReminder(item)}
                                title="Kirim Pengingat / Perpanjang"
                                className="p-2 rounded-xl bg-amber-50 hover:bg-amber-500 text-amber-700 hover:text-white border border-amber-300 transition-all text-xs font-semibold"
                              >
                                <BellRing className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          <button
                            onClick={() => openReceipt(item)}
                            title="Cetak Slip Peminjaman"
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

      {/* Modals */}
      <BorrowModal
        isOpen={isBorrowOpen}
        onClose={() => setIsBorrowOpen(false)}
        onSuccess={fetchBorrowings}
      />

      <ReturnModal
        isOpen={isReturnOpen}
        borrowing={selectedBorrowing}
        onClose={() => setIsReturnOpen(false)}
        onSuccess={fetchBorrowings}
      />

      <ReminderModal
        isOpen={isReminderOpen}
        borrowing={selectedBorrowing}
        onClose={() => setIsReminderOpen(false)}
        onSuccess={fetchBorrowings}
      />

      <ReceiptModal
        isOpen={isReceiptOpen}
        borrowing={selectedBorrowing}
        onClose={() => setIsReceiptOpen(false)}
      />
      </div>
    </RoleGuard>
  );
}
