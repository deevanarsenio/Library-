'use client';
import { useState, useEffect } from 'react';
import {
  X,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  DollarSign,
  User,
  BookOpen
} from 'lucide-react';
import api from '../lib/api';
import { showToast } from './Toast';

export default function ReturnModal({ isOpen, borrowing, onClose, onSuccess }) {
  const [returnDate, setReturnDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [calculatedFine, setCalculatedFine] = useState(0);
  const [lateDays, setLateDays] = useState(0);

  useEffect(() => {
    if (isOpen && borrowing) {
      const today = new Date().toISOString().slice(0, 10);
      setReturnDate(today);
      computeFine(today);
    }
  }, [isOpen, borrowing]);

  const computeFine = (retDate) => {
    if (!borrowing || !retDate) return;
    const due = new Date(borrowing.tanggal_jatuh_tempo);
    const ret = new Date(retDate);
    const diffTime = ret - due;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      setLateDays(diffDays);
      setCalculatedFine(diffDays * 1000); // Rp 1.000 / day
    } else {
      setLateDays(0);
      setCalculatedFine(0);
    }
  };

  const handleDateChange = (val) => {
    setReturnDate(val);
    computeFine(val);
  };

  const handleReturn = async () => {
    if (!borrowing) return;
    setLoading(true);
    try {
      const res = await api.returnBorrowing(borrowing.id || borrowing.kode_unik, {
        tanggal_kembali: returnDate,
      });

      if (res.success) {
        showToast(
          `Buku "${borrowing.book_nama}" telah dikembalikan. Stok bertambah +1.`,
          'success',
          'Pengembalian Berhasil'
        );
        onClose();
        if (onSuccess) onSuccess(res.data);
      }
    } catch (err) {
      showToast(err.message || 'Gagal memproses pengembalian buku', 'error');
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

  if (!isOpen || !borrowing) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-auto"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 sticky top-0 z-20 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Pengembalian Buku</h3>
              <p className="text-xs text-slate-500 font-mono font-medium">Kode: {borrowing.kode_unik}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Info Card */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-start gap-3">
              <BookOpen className="w-4 h-4 text-red-600 mt-1" />
              <div>
                <p className="text-xs text-slate-500 font-medium">Buku yang Dipinjam</p>
                <h4 className="text-sm font-bold text-slate-900">{borrowing.book_nama}</h4>
                <p className="text-xs text-slate-500">
                  Kode: <span className="font-mono text-red-600 font-semibold">{borrowing.kode_buku}</span>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-2 border-t border-slate-200">
              <User className="w-4 h-4 text-red-600 mt-1" />
              <div>
                <p className="text-xs text-slate-500 font-medium">Peminjam</p>
                <h4 className="text-sm font-bold text-slate-900">
                  {borrowing.student_nama}{' '}
                  <span className="text-xs font-semibold text-red-600">
                    ({borrowing.student_kelas})
                  </span>
                </h4>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 font-medium">Tgl Pinjam:</span>
                <p className="font-bold text-slate-800">{borrowing.tanggal_pinjam}</p>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Jatuh Tempo:</span>
                <p className="font-bold text-amber-700">{borrowing.tanggal_jatuh_tempo}</p>
              </div>
            </div>
          </div>

          {/* Return Date Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              Tanggal Pengembalian Real
            </label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-500 shadow-sm"
            />
          </div>

          {/* Late Status & Fine Calculation */}
          {lateDays > 0 ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-rose-700 text-sm">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Terlambat {lateDays} Hari</span>
              </div>
              <p className="text-xs text-rose-700">
                Tarif denda keterlambatan Rp 1.000 / hari.
              </p>
              <div className="text-lg font-black text-slate-900 pt-1">
                Total Denda: <span className="text-rose-600">Rp {calculatedFine.toLocaleString('id-ID')}</span>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Pengembalian tepat waktu. Tidak ada denda keterlambatan.</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={handleReturn}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? (
              'Memproses...'
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Konfirmasi Pengembalian</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
