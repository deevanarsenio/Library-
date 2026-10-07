'use client';
import { useRef } from 'react';
import { X, Printer, Library, CheckCircle, QrCode } from 'lucide-react';

export default function ReceiptModal({ isOpen, borrowing, item, onClose }) {
  const receiptRef = useRef(null);
  const data = borrowing || item;

  if (!isOpen || !data) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-auto">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Library className="w-4 h-4 text-red-600" />
            Struk Peminjaman & Reservasi Resmi
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Ticket Area */}
        <div className="p-4 sm:p-6 bg-white text-slate-900 font-mono text-xs space-y-4 border border-slate-100 m-3 sm:m-4 rounded-xl shadow-inner overflow-y-auto flex-1" ref={receiptRef}>
          {/* Header receipt */}
          <div className="text-center border-b border-dashed border-slate-300 pb-4">
            <h2 className="font-black text-base tracking-wider text-red-700">SEKOLAH GUANG MING</h2>
            <p className="text-[11px] text-slate-600 font-semibold">Sistem Perpustakaan &amp; Literasi Mandiri</p>
            <p className="text-[10px] text-red-600 mt-1 uppercase font-bold">
              {data.status === 'MENUNGGU_AMBIL' ? 'TIKET BOOKING / RESERVASI KELAS' : 'SLIP BUKTI PEMINJAMAN'}
            </p>
          </div>

          {/* Barcode & Code */}
          <div className="text-center py-1">
            <div className="font-black text-sm tracking-widest text-slate-900">
              {data.kode_unik}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5 font-medium">
              Dicetak: {new Date().toLocaleDateString('id-ID')} {new Date().toLocaleTimeString('id-ID')}
            </div>
          </div>

          {/* Details Table */}
          <div className="border-t border-b border-dashed border-slate-300 py-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600 font-medium">Peminjam:</span>
              <span className="font-bold text-right text-slate-900">{data.student_nama}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 font-medium">Kelas / ID:</span>
              <span className="text-slate-900 font-bold text-right">
                {data.student_kelas} ({data.kode_siswa})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 font-medium">Judul Buku:</span>
              <span className="font-bold text-right text-slate-900 max-w-[200px] truncate">
                {data.book_nama}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 font-medium">Kode Buku:</span>
              <span className="text-slate-900 font-bold text-right">
                {data.kode_buku}
              </span>
            </div>

            {data.status === 'MENUNGGU_AMBIL' ? (
              <div className="flex justify-between pt-2 border-t border-slate-200 font-bold">
                <span className="text-amber-800 font-bold">Rencana Ambil di Guru:</span>
                <span className="text-amber-900 font-bold">{data.tanggal_rencana_ambil || data.tanggal_pinjam}</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between pt-2 border-t border-slate-200">
                  <span className="text-slate-600 font-medium">Tgl Pinjam:</span>
                  <span className="text-slate-900 font-bold">{data.tanggal_pinjam}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span className="text-red-700 font-bold">Jatuh Tempo:</span>
                  <span className="text-red-800 text-sm font-black">{data.tanggal_jatuh_tempo}</span>
                </div>
              </>
            )}

            <div className="flex justify-between">
              <span className="text-slate-600 font-medium">Status:</span>
              <span className="font-bold text-red-700">{data.status}</span>
            </div>
          </div>

          {/* Footer note */}
          <div className="text-center text-[10px] text-slate-600 space-y-1 font-medium">
            <p>Harap kembalikan buku sebelum tanggal jatuh tempo.</p>
            <p className="text-slate-500">Denda keterlambatan: Rp 1.000 / hari</p>
            <div className="pt-2 flex justify-center text-slate-500 font-semibold">
              * * * Terima Kasih • Guang Ming Schools * * *
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:text-slate-900 font-medium hover:bg-slate-200"
          >
            Tutup
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Slip</span>
          </button>
        </div>
      </div>
    </div>
  );
}
