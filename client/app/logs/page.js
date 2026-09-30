'use client';
import { useState, useEffect } from 'react';
import {
  ScrollText,
  Search,
  Printer,
  Calendar,
  Clock,
  User,
  BookOpen,
  Filter,
  ShieldCheck,
  Sparkles,
  Tag
} from 'lucide-react';
import api from '../../lib/api';
import RoleGuard from '../../components/RoleGuard';

export default function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activityFilter, setActivityFilter] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.getLogs({ search, aktivitas: activityFilter });
      if (res.success) {
        setLogs(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [search, activityFilter]);

  const activityTypes = [
    'Semua Aktivitas',
    'Peminjaman Baru',
    'Pengembalian Buku',
    'Perpanjangan Tenggat',
    'Kirim Pengingat',
    'Tambah Buku',
    'Registrasi Siswa'
  ];

  return (
    <RoleGuard requiredRole="GURU">
      <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-red-600" />
            Audit Trail & Log Aktivitas Sistem
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            Catatan kronologis seluruh operasi sistem peminjaman, pengembalian, notifikasi, dan perubahan master data
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold flex items-center gap-2 self-start sm:self-auto transition-all shadow-sm"
        >
          <Printer className="w-4 h-4 text-red-600" />
          <span>Cetak Laporan Log</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari aktivitas, nama siswa, buku, kode peminjaman..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value === 'Semua Aktivitas' ? '' : e.target.value)}
            className="bg-white border border-slate-300 rounded-xl px-4 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 shadow-sm"
          >
            {activityTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
        {loading ? (
          <div className="py-20 text-center text-slate-500 text-sm animate-pulse">
            Memuat audit log aktivitas...
          </div>
        ) : logs.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <ScrollText className="w-10 h-10 text-slate-400 mx-auto" />
            <h4 className="text-sm font-semibold text-slate-800">Belum Ada Catatan Log</h4>
            <p className="text-xs text-slate-500">
              Tidak ada catatan audit yang sesuai dengan kriteria filter Anda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 uppercase tracking-wider text-[10px] border-b border-slate-200 font-bold">
                <tr>
                  <th className="px-5 py-3.5">Kode Log</th>
                  <th className="px-4 py-3.5">Waktu</th>
                  <th className="px-5 py-3.5">Jenis Aktivitas</th>
                  <th className="px-5 py-3.5">Siswa Terkait</th>
                  <th className="px-5 py-3.5">Buku Terkait</th>
                  <th className="px-5 py-3.5">Deskripsi / Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                {logs.map((log) => {
                  const isBorrow = log.aktivitas === 'Peminjaman Baru';
                  const isReturn = log.aktivitas === 'Pengembalian Buku';
                  const isRemind = log.aktivitas === 'Kirim Pengingat';
                  const isExtend = log.aktivitas === 'Perpanjangan Tenggat';

                  const badgeStyle = isBorrow
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : isReturn
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : isRemind
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : isExtend
                    ? 'bg-purple-50 text-purple-700 border-purple-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200';

                  return (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4 font-mono font-bold text-red-600">
                        {log.kode_unik}
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{log.tanggal}</div>
                        <div className="text-[11px] text-slate-500 font-mono font-medium">{log.jam}</div>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${badgeStyle}`}
                        >
                          {log.aktivitas}
                        </span>
                        {log.kode_peminjaman && log.kode_peminjaman !== '-' && (
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                            Ref: {log.kode_peminjaman}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 font-bold text-slate-900">
                        {log.nama_siswa || '-'}
                      </td>

                      <td className="px-5 py-4 text-slate-900 font-semibold">
                        {log.nama_buku || '-'}
                      </td>

                      <td className="px-5 py-4 text-slate-700 leading-relaxed max-w-xs md:max-w-md">
                        {log.keterangan}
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
    </RoleGuard>
  );
}
