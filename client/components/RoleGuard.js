'use client';
import { useAuth } from '../context/AuthContext';
import Link from 'next/link';
import { ShieldAlert, BookOpen, GraduationCap, ArrowRight, RefreshCw } from 'lucide-react';

export default function RoleGuard({ children, requiredRole = 'GURU' }) {
  const { role, isGuru, isMurid, currentStudent, isLoaded, openRoleModal } = useAuth();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs">Memverifikasi hak akses...</p>
        </div>
      </div>
    );
  }

  if (requiredRole === 'GURU' && isMurid) {
    return (
      <div className="max-w-2xl mx-auto my-12 animate-in fade-in zoom-in-95 duration-200">
        <div className="glass-panel p-8 rounded-3xl border border-rose-500/30 bg-gradient-to-b from-rose-950/20 via-slate-900 to-slate-900 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto shadow-glow-danger">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
              Akses Dibatasi
            </span>
            <h2 className="text-2xl font-black text-white tracking-tight">
              Halaman Khusus Guru / Petugas
            </h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              Anda sedang masuk sebagai murid{' '}
              <strong className="text-indigo-300">
                {currentStudent ? `${currentStudent.nama} (${currentStudent.kelas})` : 'Murid'}
              </strong>
              . Akun murid hanya memiliki izin untuk melihat katalog dan meminjam buku.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/pinjam-saya"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-glow transition-all flex items-center gap-2"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Ke Peminjaman Saya</span>
            </Link>

            <Link
              href="/buku"
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              <span>Lihat Katalog Buku</span>
            </Link>

            <button
              onClick={openRoleModal}
              className="px-5 py-2.5 rounded-xl bg-brand-600/20 hover:bg-brand-600/30 text-brand-300 text-xs font-bold border border-brand-500/40 transition-all flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Ganti ke Mode Guru</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
