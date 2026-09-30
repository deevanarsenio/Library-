'use client';
import { useState, useEffect } from 'react';
import {
  X,
  BellRing,
  Send,
  CalendarPlus,
  MessageSquare,
  Mail,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Phone,
  Clock
} from 'lucide-react';
import api from '../lib/api';
import { showToast } from './Toast';
import {
  formatIndonesianPhone,
  generateWhatsAppMessage,
  getWhatsAppUrl
} from '../lib/whatsapp';

export default function ReminderModal({ isOpen, borrowing, onClose, onSuccess }) {
  const [method, setMethod] = useState('WhatsApp');
  const [templateType, setTemplateType] = useState('standard');
  const [customNote, setCustomNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [extendDays, setExtendDays] = useState(7);
  const [sending, setSending] = useState(false);
  const [extending, setExtending] = useState(false);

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

  if (!isOpen || !borrowing) return null;

  const isOverdue =
    borrowing.status === 'TERLAMBAT' ||
    (borrowing.terlambat_hari && borrowing.terlambat_hari > 0);

  const cleanPhone = formatIndonesianPhone(borrowing.student_telp);
  const activeTemplate = isOverdue ? 'urgent_overdue' : templateType;
  const whatsappMessage = generateWhatsAppMessage(borrowing, activeTemplate, customNote);
  const whatsappUrl = getWhatsAppUrl(borrowing.student_telp, whatsappMessage);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      showToast('Pesan WhatsApp disalin ke clipboard', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      showToast('Gagal menyalin teks', 'error');
    }
  };

  const handleSendReminder = async () => {
    setSending(true);
    try {
      // 1. Log reminder transaction to backend
      const res = await api.sendReminder(borrowing.id || borrowing.kode_unik, method, customNote);

      if (method === 'WhatsApp') {
        // 2. Open WhatsApp Web / App directly in a new tab
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        showToast(
          `Chat WhatsApp untuk ${borrowing.student_nama} dibuka & log tercatat!`,
          'success',
          'WhatsApp Disiapkan'
        );
      } else {
        showToast(
          `Notifikasi pengingat via ${method} dicatat untuk ${borrowing.student_nama}`,
          'success',
          'Pengingat Terkirim'
        );
      }

      onClose();
      if (onSuccess) onSuccess(res.data);
    } catch (err) {
      showToast(err.message || 'Gagal memproses pengingat', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleExtend = async () => {
    setExtending(true);
    try {
      const res = await api.extendBorrowing(borrowing.id || borrowing.kode_unik, extendDays);
      if (res.success) {
        showToast(
          `Masa pinjam berhasil diperpanjang +${extendDays} hari (Jatuh tempo baru: ${res.data.tanggal_jatuh_tempo})`,
          'success',
          'Perpanjangan Berhasil'
        );
        onClose();
        if (onSuccess) onSuccess(res.data);
      }
    } catch (err) {
      showToast(err.message || 'Gagal memperpanjang masa pinjam', 'error');
    } finally {
      setExtending(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/40 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden my-auto"
      >
        {/* Sticky Header - Always Visible */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 sticky top-0 z-30 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isOverdue
                  ? 'bg-rose-100 text-rose-700 border border-rose-200'
                  : 'bg-amber-100 text-amber-700 border border-amber-200'
              }`}
            >
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                Kirim Pengingat & Perpanjangan <Sparkles className="w-4 h-4 text-emerald-600" />
              </h3>
              <p className="text-xs text-slate-500">
                Peminjaman: <span className="font-mono text-red-600 font-semibold">{borrowing.kode_unik}</span>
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

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto flex-1 custom-scrollbar">
          {/* Target Student Details */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center font-bold text-sm">
                {borrowing.student_nama ? borrowing.student_nama.charAt(0).toUpperCase() : 'S'}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">{borrowing.student_nama}</h4>
                <p className="text-xs text-slate-600 font-medium">
                  Kelas: <span className="text-slate-900 font-bold">{borrowing.student_kelas}</span> •{' '}
                  <span className="font-mono text-emerald-700 font-bold">📱 {borrowing.student_telp || '-'}</span>
                </p>
                <p className="text-xs text-red-700 mt-0.5 font-semibold">📖 {borrowing.book_nama}</p>
              </div>
            </div>
            <div className="text-right">
              <span
                className={`px-3 py-1 text-xs font-bold rounded-full border ${
                  isOverdue
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {isOverdue
                  ? `Terlambat ${borrowing.terlambat_hari || 1} Hari`
                  : `Sisa ${borrowing.sisa_hari || 0} Hari`}
              </span>
              <p className="text-[11px] text-slate-500 mt-1">
                Tenggat: <strong className="text-slate-800 font-bold">{borrowing.tanggal_jatuh_tempo}</strong>
              </p>
            </div>
          </div>

          {/* Section 1: Dispatch Notification */}
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                1. Saluran Pesan & Template
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMethod('WhatsApp')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    method === 'WhatsApp'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('Email')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    method === 'Email'
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" /> Email
                </button>
              </div>
            </div>

            {/* Template Selector if not overdue */}
            {!isOverdue && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTemplateType('standard')}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl border text-left transition-all ${
                    templateType === 'standard'
                      ? 'bg-red-50 border-red-300 text-red-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  📌 Pengingat Standar (H-3 s/d H-1)
                </button>
                <button
                  type="button"
                  onClick={() => setTemplateType('due_today')}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl border text-left transition-all ${
                    templateType === 'due_today'
                      ? 'bg-amber-50 border-amber-300 text-amber-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  🔔 Pengingat Hari Terakhir (Hari-H)
                </button>
              </div>
            )}

            {/* Optional Custom Note Input */}
            <div>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Tambah catatan khusus petugas (opsional, misal: 'Bawa ke ruang perpus')"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-red-500 shadow-sm"
              />
            </div>

            {/* Realistic WhatsApp Chat Bubble Mockup */}
            <div className="rounded-2xl bg-[#0b141a] border border-[#222d34] p-4 relative shadow-inner overflow-hidden">
              <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#222d34] text-[11px]">
                <div className="flex items-center gap-2 text-[#8696a0]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Preview Chat WhatsApp ke: <strong className="text-white">+{cleanPhone}</strong></span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="flex items-center gap-1 text-[11px] text-[#00a884] hover:text-[#25d366] font-medium transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Tersalin' : 'Salin Pesan'}</span>
                </button>
              </div>

              {/* Chat Message Bubble */}
              <div className="flex justify-end">
                <div className="max-w-[95%] sm:max-w-[85%] bg-[#005c4b] text-[#e9edef] rounded-2xl rounded-tr-none px-3.5 py-2.5 shadow-md text-xs relative">
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#e9edef]">
                    {whatsappMessage}
                  </pre>
                  <div className="flex items-center justify-end gap-1 text-[10px] text-[#8696a0] mt-1">
                    <span>Sekarang</span>
                    <span className="text-[#53bdeb]">✓✓</span>
                  </div>
                </div>
              </div>
            </div>

            {/* WhatsApp Send Action Button */}
            <button
              type="button"
              onClick={handleSendReminder}
              disabled={sending || !borrowing.student_telp}
              className="w-full py-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {sending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Mempersiapkan Chat...</span>
                </>
              ) : (
                <>
                  <ExternalLink className="w-4 h-4" />
                  <span>Kirim via WhatsApp (Buka Chat Langsung)</span>
                </>
              )}
            </button>
          </div>

          {/* Section 2: Extend Loan */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-red-600" />
              2. Opsi Perpanjangan Masa Pinjam (+Hari)
            </label>
            <div className="flex items-center gap-3">
              <select
                value={extendDays}
                onChange={(e) => setExtendDays(Number(e.target.value))}
                className="bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-xs flex-1 text-slate-900 focus:outline-none focus:border-red-500 shadow-sm font-semibold"
              >
                <option value={3}>
                  Perpanjang +3 Hari
                </option>
                <option value={5}>
                  Perpanjang +5 Hari
                </option>
                <option value={7}>
                  Perpanjang +7 Hari (Maksimal)
                </option>
              </select>

              <button
                onClick={handleExtend}
                disabled={extending}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 hover:border-slate-400 flex items-center gap-2 transition-all disabled:opacity-50"
              >
                <CalendarPlus className="w-4 h-4 text-red-600" />
                <span>{extending ? 'Memproses...' : 'Terapkan Perpanjangan'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Sticky Footer with Close Button */}
        <div className="p-3.5 sm:p-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between flex-shrink-0">
          <span className="text-[11px] text-slate-500 hidden sm:inline">
            Tekan <kbd className="px-1.5 py-0.5 rounded bg-white text-slate-600 font-mono text-[10px] border border-slate-200 shadow-sm">Esc</kbd> atau klik di luar untuk menutup
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 border border-slate-300 transition-colors ml-auto"
          >
            Tutup / Batal
          </button>
        </div>
      </div>
    </div>
  );
}

