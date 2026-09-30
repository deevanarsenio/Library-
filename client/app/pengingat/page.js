'use client';
import { useState, useEffect } from 'react';
import {
  BellRing,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Send,
  CalendarPlus,
  RotateCcw,
  User,
  BookOpen,
  Phone,
  Mail,
  ShieldCheck,
  Calendar,
  MessageSquare,
  Sparkles,
  ExternalLink,
  Layers,
  X
} from 'lucide-react';
import api from '../../lib/api';
import ReminderModal from '../../components/ReminderModal';
import ReturnModal from '../../components/ReturnModal';
import RoleGuard from '../../components/RoleGuard';
import { showToast } from '../../components/Toast';
import {
  generateWhatsAppMessage,
  getWhatsAppUrl,
  formatIndonesianPhone
} from '../../lib/whatsapp';

export default function PengingatPage() {
  const [remindersData, setRemindersData] = useState({
    overdue: [],
    dueSoon: [],
    dueToday: []
  });
  const [allActive, setAllActive] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [selectedBorrowing, setSelectedBorrowing] = useState(null);
  const [isReminderOpen, setIsReminderOpen] = useState(false);
  const [isReturnOpen, setIsReturnOpen] = useState(false);

  // Blast Modal State
  const [isBlastOpen, setIsBlastOpen] = useState(false);
  const [blastSentIds, setBlastSentIds] = useState(new Set());

  const fetchReminders = async () => {
    setLoading(true);
    try {
      const [remRes, allRes] = await Promise.all([
        api.getReminders(),
        api.getBorrowings({ status: 'ALL' })
      ]);

      if (remRes.success && remRes.data) {
        setRemindersData(remRes.data);
      }
      if (allRes.success) {
        const safeActive = (allRes.data || []).filter(
          (b) => b.status === 'DIPINJAM' && b.sisa_hari > 3
        );
        setAllActive(safeActive);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const openReminder = (b) => {
    setSelectedBorrowing(b);
    setIsReminderOpen(true);
  };

  const openReturn = (b) => {
    setSelectedBorrowing(b);
    setIsReturnOpen(true);
  };

  const handleQuickExtend = async (b, days = 7) => {
    try {
      const res = await api.extendBorrowing(b.id || b.kode_unik, days);
      if (res.success) {
        showToast(
          `Masa pinjam "${b.book_nama}" diperpanjang +${days} hari`,
          'success',
          'Perpanjangan Berhasil'
        );
        fetchReminders();
      }
    } catch (err) {
      showToast(err.message || 'Gagal memperpanjang', 'error');
    }
  };

  const handleDirectWhatsApp = async (b) => {
    if (!b.student_telp) {
      showToast('Nomor telepon siswa tidak tersedia', 'warning');
      return;
    }

    const templateType = b.status === 'TERLAMBAT' ? 'urgent_overdue' : 'standard';
    const message = generateWhatsAppMessage(b, templateType);
    const url = getWhatsAppUrl(b.student_telp, message);

    // Open WhatsApp in new tab
    window.open(url, '_blank', 'noopener,noreferrer');

    // Record log in backend
    try {
      await api.sendReminder(b.id || b.kode_unik, 'WhatsApp');
      showToast(
        `Chat WhatsApp untuk ${b.student_nama} dibuka & dicatat ke audit log`,
        'success',
        'WhatsApp Terhubung'
      );
      setBlastSentIds((prev) => new Set(prev).add(b.id));
      fetchReminders();
    } catch (err) {
      // Non-blocking
    }
  };

  const overdue = remindersData.overdue || [];
  const dueSoon = remindersData.dueSoon || [];
  const dueToday = remindersData.dueToday || [];

  return (
    <RoleGuard requiredRole="GURU">
      <div className="space-y-8 animate-in fade-in duration-300">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <BellRing className="w-6 h-6 text-red-600" />
              Pengingat Tanggal Tenggat & WhatsApp Gateway
            </h1>
            <p className="text-xs text-slate-600 mt-1 font-medium">
              Pantau keterlambatan, hitung denda otomatis, dan kirim pengingat WhatsApp langsung ke HP siswa
            </p>
          </div>

          {overdue.length > 0 && (
            <button
              onClick={() => setIsBlastOpen(true)}
              className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-2 self-start transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>📢 Blast WhatsApp ({overdue.length} Siswa Terlambat)</span>
            </button>
          )}
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="p-6 rounded-2xl border border-rose-200 bg-rose-50 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-600 text-white">
                Kritis
              </span>
            </div>
            <p className="text-xs font-bold text-rose-800 uppercase tracking-wider">
              Terlambat (Overdue)
            </p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{overdue.length} Buku</h3>
            <p className="text-xs text-rose-700 mt-1 font-medium">Denda aktif bertambah per hari</p>
          </div>

          <div className="p-6 rounded-2xl border border-amber-200 bg-amber-50 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                ≤ 3 Hari
              </span>
            </div>
            <p className="text-xs font-bold text-amber-800 uppercase tracking-wider">
              Mendekati Jatuh Tempo
            </p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{dueSoon.length} Buku</h3>
            <p className="text-xs text-amber-700 mt-1 font-medium">Perlu kirim pesan pengingat</p>
          </div>

          <div className="p-6 rounded-2xl border border-emerald-200 bg-emerald-50 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Aman
              </span>
            </div>
            <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
              Masa Pinjam Aman (&gt;3 Hari)
            </p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{allActive.length} Buku</h3>
            <p className="text-xs text-emerald-700 mt-1 font-medium">Status sirkulasi lancar</p>
          </div>
        </div>

        {/* SECTION 1: OVERDUE (TERLAMBAT) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-600" />
              <h2 className="text-lg font-bold text-slate-900">
                1. Peminjaman Terlambat ({overdue.length})
              </h2>
            </div>
            <span className="text-xs text-slate-600 font-medium">Tarif Denda: Rp 1.000 / hari terlambat</span>
          </div>

          {overdue.length === 0 ? (
            <div className="p-8 rounded-2xl border border-slate-200 bg-white text-center space-y-2 shadow-sm">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">
                Tidak ada peminjaman yang terlambat saat ini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {overdue.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl border border-rose-200 bg-white space-y-4 shadow-sm hover:border-rose-400 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="font-mono text-xs text-red-600 font-bold">
                        {item.kode_unik}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">{item.book_nama}</h3>
                      <p className="text-xs text-slate-600">
                        Peminjam: <span className="font-bold text-slate-900">{item.student_nama}</span>{' '}
                        ({item.student_kelas})
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-600 text-white">
                        +{item.terlambat_hari} Hari
                      </span>
                      <p className="text-xs font-extrabold text-rose-600 mt-1.5">
                        Denda: Rp {item.denda.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs grid grid-cols-2 gap-2 text-slate-700">
                    <div>
                      <span className="text-slate-500 font-medium">Tenggat Waktu:</span>
                      <p className="font-bold text-rose-700">{item.tanggal_jatuh_tempo}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium">Kontak WhatsApp:</span>
                      <p className="font-bold text-emerald-700 font-mono">📱 {item.student_telp || '-'}</p>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={() => handleDirectWhatsApp(item)}
                      className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Kirim WA Langsung</span>
                    </button>

                    <button
                      onClick={() => openReminder(item)}
                      className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 text-xs font-semibold flex items-center gap-1 transition-all"
                      title="Kustomisasi Pesan & Perpanjangan"
                    >
                      <BellRing className="w-3.5 h-3.5 text-amber-600" />
                      <span>Detail</span>
                    </button>

                    <button
                      onClick={() => handleQuickExtend(item, 7)}
                      className="py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold flex items-center gap-1 transition-all"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      <span>+7 Hari</span>
                    </button>

                    <button
                      onClick={() => openReturn(item)}
                      className="py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1 transition-all shadow-sm"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Kembalikan</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 2: DUE SOON (MENDEKATI JATUH TEMPO) */}
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500" />
            <h2 className="text-lg font-bold text-slate-900">
              2. Mendekati Jatuh Tempo / Hari Ini ({dueSoon.length})
            </h2>
          </div>

          {dueSoon.length === 0 ? (
            <div className="p-8 rounded-2xl border border-slate-200 bg-white text-center text-slate-500 text-xs shadow-sm">
              Tidak ada peminjaman yang jatuh tempo dalam 3 hari ke depan.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dueSoon.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl border border-amber-200 bg-white space-y-4 shadow-sm hover:border-amber-400 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="font-mono text-xs text-red-600 font-bold">
                        {item.kode_unik}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">{item.book_nama}</h3>
                      <p className="text-xs text-slate-600">
                        Peminjam: <span className="font-bold text-slate-900">{item.student_nama}</span>{' '}
                        ({item.student_kelas})
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      {item.sisa_hari === 0 ? 'Hari Ini' : `${item.sisa_hari} Hari Lagi`}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs grid grid-cols-2 gap-2 text-slate-700">
                    <div>
                      <span className="text-slate-500 font-medium">Tenggat Waktu:</span>
                      <p className="font-bold text-amber-700">{item.tanggal_jatuh_tempo}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium">Kontak WhatsApp:</span>
                      <p className="font-bold text-emerald-700 font-mono">📱 {item.student_telp || '-'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => handleDirectWhatsApp(item)}
                      className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Kirim WA</span>
                    </button>

                    <button
                      onClick={() => openReminder(item)}
                      className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-all border border-slate-200"
                    >
                      <BellRing className="w-3.5 h-3.5 text-amber-600" />
                      <span>Detail</span>
                    </button>

                    <button
                      onClick={() => handleQuickExtend(item, 7)}
                      className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 text-xs font-semibold flex items-center gap-1 transition-all"
                    >
                      <CalendarPlus className="w-3.5 h-3.5 text-red-600" />
                      <span>+7 Hari</span>
                    </button>

                    <button
                      onClick={() => openReturn(item)}
                      className="py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold flex items-center gap-1 transition-all"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Kembalikan</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Blast Modal */}
        {isBlastOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
            <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-8">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      Broadcast / Blast WhatsApp <Sparkles className="w-4 h-4 text-emerald-600" />
                    </h3>
                    <p className="text-xs text-slate-500">
                      Kirim pesan pengingat terformat ke seluruh siswa terlambat ({overdue.length} siswa)
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsBlastOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto divide-y divide-slate-100">
                {overdue.map((item) => {
                  const isSent = blastSentIds.has(item.id);
                  return (
                    <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                          isSent ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-800 border border-slate-200'
                        }`}>
                          {isSent ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : item.student_nama.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">{item.student_nama} ({item.student_kelas})</h4>
                          <p className="text-xs text-slate-600">
                            📖 {item.book_nama} • <span className="text-rose-600 font-bold">Terlambat {item.terlambat_hari} hari</span>
                          </p>
                          <p className="text-[11px] font-mono text-emerald-700 font-bold">📱 {item.student_telp || 'No HP Belum Ada'}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDirectWhatsApp(item)}
                        disabled={!item.student_telp}
                        className={`py-2 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                          isSent
                            ? 'bg-slate-100 text-emerald-700 border border-emerald-200'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                        }`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{isSent ? 'Kirim Ulang' : 'Kirim Pesan'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between">
                <span className="text-xs text-slate-600 font-medium">
                  Terkirim: <strong className="text-emerald-700">{blastSentIds.size}</strong> dari {overdue.length} siswa
                </span>
                <button
                  onClick={() => setIsBlastOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-200 hover:bg-slate-300 text-slate-800 transition-colors"
                >
                  Selesai
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modals */}
        <ReminderModal
          isOpen={isReminderOpen}
          borrowing={selectedBorrowing}
          onClose={() => setIsReminderOpen(false)}
          onSuccess={fetchReminders}
        />

        <ReturnModal
          isOpen={isReturnOpen}
          borrowing={selectedBorrowing}
          onClose={() => setIsReturnOpen(false)}
          onSuccess={fetchReminders}
        />
      </div>
    </RoleGuard>
  );
}

