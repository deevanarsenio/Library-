'use client';
import { useState, useEffect } from 'react';
import {
  History,
  Search,
  Printer,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  User,
  BookOpen,
  Filter,
  DollarSign,
  Download
} from 'lucide-react';
import api from '../../lib/api';
import ReceiptModal from '../../components/ReceiptModal';
import RoleGuard from '../../components/RoleGuard';

export default function HistoryPage() {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedBorrowing, setSelectedBorrowing] = useState(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await api.getBorrowings({
        search,
        status: statusFilter === 'ALL' ? '' : statusFilter
      });
      if (res.success) {
        setBorrowings(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [search, statusFilter]);

  const openReceipt = (b) => {
    setSelectedBorrowing(b);
    setIsReceiptOpen(true);
  };

  // Metrics
  const totalCount = borrowings.length;
  const returnedCount = borrowings.filter((b) => b.status === 'DIKEMBALIKAN').length;
  const activeCount = borrowings.filter((b) => b.status === 'DIPINJAM').length;
  const overdueCount = borrowings.filter((b) => b.status === 'TERLAMBAT').length;
  const totalDenda = borrowings.reduce((acc, b) => acc + (Number(b.denda) || 0), 0);

  return (
    <RoleGuard requiredRole="GURU">
      <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-red-600" />
            History & Riwayat Peminjaman
          </h1>
          <p className="text-xs text-slate-500">
            Arsip lengkap seluruh transaksi sirkulasi buku dari waktu ke waktu
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-semibold flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <Printer className="w-4 h-4 text-brand-400" />
          <span>Cetak Laporan Riwayat</span>
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase">Total Transaksi</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{totalCount}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-emerald-700 uppercase">Selesai Dikembalikan</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{returnedCount}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-blue-700 uppercase">Sedang Dipinjam</p>
          <p className="text-2xl font-extrabold text-blue-700 mt-1">{activeCount}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-red-700 uppercase">Total Denda Terhitung</p>
          <p className="text-2xl font-extrabold text-red-600 mt-1">
            Rp {totalDenda.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari berdasarkan siswa, buku, kode unik..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {[
            { key: 'ALL', label: 'Semua Riwayat' },
            { key: 'MENUNGGU_AMBIL', label: 'Menunggu Ambil' },
            { key: 'DIPINJAM', label: 'Dipinjam' },
            { key: 'MENUNGGU_KEMBALI', label: 'Menunggu Verifikasi' },
            { key: 'DIKEMBALIKAN', label: 'Dikembalikan' },
            { key: 'TERLAMBAT', label: 'Terlambat' },
            { key: 'DIBATALKAN', label: 'Dibatalkan' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === tab.key
                  ? 'bg-red-600 text-white shadow-sm font-bold'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* History Ledger Table */}
      <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
        {loading ? (
          <div className="py-20 text-center text-slate-500 text-sm animate-pulse">
            Memuat arsip riwayat transaksi...
          </div>
        ) : borrowings.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <History className="w-10 h-10 text-slate-400 mx-auto" />
            <h4 className="text-sm font-semibold text-slate-800">Riwayat Kosong</h4>
            <p className="text-xs text-slate-500">Tidak ada riwayat peminjaman yang cocok dengan filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[950px]">
              <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[11px] font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5 whitespace-nowrap font-bold">Kode Transaksi</th>
                  <th className="px-5 py-3.5 font-bold">Peminjam</th>
                  <th className="px-5 py-3.5 font-bold">Judul Buku</th>
                  <th className="px-4 py-3.5 whitespace-nowrap font-bold">Tanggal Pinjam</th>
                  <th className="px-4 py-3.5 whitespace-nowrap font-bold">Jatuh Tempo</th>
                  <th className="px-4 py-3.5 whitespace-nowrap font-bold">Tanggal Kembali</th>
                  <th className="px-4 py-3.5 whitespace-nowrap font-bold">Status & Denda</th>
                  <th className="px-5 py-3.5 text-right whitespace-nowrap font-bold">Aksi / Slip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {borrowings.map((item) => {
                  const isOverdue = item.status === 'TERLAMBAT';
                  const isReturned = item.status === 'DIKEMBALIKAN';
                  const isPendingPickup = item.status === 'MENUNGGU_AMBIL';
                  const isPendingReturn = item.status === 'MENUNGGU_KEMBALI';
                  const isCancelled = item.status === 'DIBATALKAN';

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 align-middle font-mono text-blue-700 font-bold whitespace-nowrap">
                        {item.kode_unik}
                      </td>

                      <td className="px-5 py-3.5 align-middle">
                        <div className="font-bold text-slate-900 text-sm">{item.student_nama}</div>
                        <div className="text-slate-500 text-[11px] whitespace-nowrap">
                          {item.student_kelas} • {item.kode_siswa}
                        </div>
                      </td>

                      <td className="px-5 py-3.5 align-middle">
                        <div className="font-semibold text-slate-900 truncate max-w-[220px]" title={item.book_nama}>
                          {item.book_nama}
                        </div>
                        <div className="text-slate-500 text-[11px] whitespace-nowrap">
                          <span className="text-red-700 font-medium">{item.book_kategori}</span> • {item.kode_buku}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-middle text-slate-700 whitespace-nowrap font-medium">
                        {item.tanggal_pinjam}
                      </td>

                      <td className="px-4 py-3.5 align-middle font-bold text-slate-900 whitespace-nowrap">
                        {item.tanggal_jatuh_tempo}
                      </td>

                      <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                        {item.tanggal_kembali ? (
                          <span className="font-semibold text-emerald-700">
                            {item.tanggal_kembali}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Belum Dikembalikan</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                        {isPendingPickup ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300 whitespace-nowrap">
                              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                              Menunggu Diambil
                            </span>
                            <p className="text-[10px] text-amber-800">
                              Rencana: {item.tanggal_rencana_ambil || item.tanggal_pinjam}
                            </p>
                          </div>
                        ) : isPendingReturn ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-300 whitespace-nowrap">
                            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                            Menunggu Verifikasi
                          </span>
                        ) : isCancelled ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap">
                            Dibatalkan
                          </span>
                        ) : isOverdue ? (
                          <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-800 border border-red-300 whitespace-nowrap">
                              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                              Terlambat ({item.terlambat_hari} Hari)
                            </span>
                            <div>
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-red-50 text-red-700 border border-red-200 whitespace-nowrap">
                                💰 Denda: Rp {item.denda.toLocaleString('id-ID')}
                              </span>
                            </div>
                          </div>
                        ) : isReturned ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 whitespace-nowrap">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                              Dikembalikan
                            </span>
                            {item.denda > 0 && (
                              <p className="text-[10px] text-red-700 whitespace-nowrap font-mono font-semibold">
                                Denda: Rp {item.denda.toLocaleString('id-ID')}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200 whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5 text-blue-600" />
                            Dipinjam ({item.sisa_hari} hari lagi)
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 align-middle text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {isPendingPickup && (
                            <button
                              onClick={async () => {
                                try {
                                  await api.handoverBorrowing(item.id);
                                  fetchHistory();
                                } catch (e) {
                                  alert(e.message);
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold shadow-sm"
                            >
                              Serahkan
                            </button>
                          )}
                          {isPendingReturn && (
                            <button
                              onClick={async () => {
                                try {
                                  await api.verifyReturnBorrowing(item.id);
                                  fetchHistory();
                                } catch (e) {
                                  alert(e.message);
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-sm"
                            >
                              Verifikasi
                            </button>
                          )}
                          <button
                            onClick={() => openReceipt(item)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-300 transition-colors shadow-sm"
                            title="Cetak Slip"
                          >
                            <Printer className="w-4 h-4" />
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

      <ReceiptModal
        isOpen={isReceiptOpen}
        borrowing={selectedBorrowing}
        onClose={() => setIsReceiptOpen(false)}
      />
      </div>
    </RoleGuard>
  );
}
