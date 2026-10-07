'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Search,
  Calendar,
  Clock,
  AlertTriangle,
  BookMarked,
  ShieldCheck,
  GraduationCap,
  RefreshCw,
  LogOut,
  Menu,
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { showToast } from './Toast';

export default function Navbar({ onOpenBorrowModal, onToggleMobileMenu }) {
  const pathname = usePathname();
  const { role, isGuru, isMurid, currentStudent, openRoleModal, logout } = useAuth();
  const [time, setTime] = useState('');
  const [date, setDate] = useState('');
  const [alerts, setAlerts] = useState({ overdue: [], dueSoon: [] });

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
      setDate(
        now.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchAlerts = async () => {
    if (!isGuru) return;
    try {
      const res = await api.getReminders();
      if (res.success && res.data) {
        setAlerts({
          overdue: res.data.overdue || [],
          dueSoon: res.data.dueSoon || [],
        });
      }
    } catch (e) {
      // quiet
    }
  };

  useEffect(() => {
    fetchAlerts();
    if (isGuru) {
      const interval = setInterval(fetchAlerts, 15000);
      return () => clearInterval(interval);
    }
  }, [isGuru]);

  const getPageTitle = () => {
    switch (pathname) {
      case '/':
        return isMurid ? 'Portal Siswa & Peminjaman' : 'Dashboard Overview';
      case '/pinjam-saya':
        return 'Peminjaman Saya';
      case '/pinjam':
        return 'Sirkulasi & Peminjaman Buku';
      case '/history':
        return 'Riwayat & Log Peminjaman';
      case '/pengingat':
        return 'Pengingat Tanggal Tenggat & Denda';
      case '/buku':
        return 'Katalog Buku & Koleksi';
      case '/siswa':
        return 'Data Anggota & Siswa';
      case '/logs':
        return 'Audit Trail & Log Aktivitas';
      default:
        return 'Sistem Perpustakaan';
    }
  };

  const totalAlerts = alerts.overdue.length + alerts.dueSoon.length;

  return (
    <header className="h-16 sm:h-20 bg-white/95 backdrop-blur-xl border-b border-slate-200 px-3.5 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      {/* Title / Breadcrumb with Mobile Menu Toggle */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 mr-2">
        {/* Hamburger Menu Toggle on Mobile */}
        <button
          onClick={onToggleMobileMenu}
          className="md:hidden p-2 -ml-1 rounded-xl text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors flex-shrink-0"
          aria-label="Buka Menu"
          title="Buka Menu"
        >
          <Menu className="w-5 h-5 text-slate-700" />
        </button>

        <div className="min-w-0">
          <h2 className="text-sm sm:text-base lg:text-xl font-bold text-slate-900 tracking-tight truncate flex items-center gap-1.5">
            {getPageTitle()}
          </h2>
          <p className="hidden sm:block text-xs text-slate-500 truncate">
            {isMurid
              ? 'Portal Khusus Peminjaman Buku & Monitoring Status Siswa'
              : 'Guangming Library Multi-Module Library & Store Automation (Full Access)'}
          </p>
        </div>
      </div>

      {/* Center/Right items */}
      <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
        {/* Real-time Clock - Desktop Only */}
        <div className="hidden lg:flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600 font-medium">
          <div className="flex items-center gap-1.5 text-amber-600">
            <Calendar className="w-3.5 h-3.5 text-amber-600" />
            <span>{date || 'Memuat...'}</span>
          </div>
          <span className="text-slate-300">|</span>
          <div className="flex items-center gap-1.5 font-mono text-slate-700">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>{time || '--:--:--'}</span>
          </div>
        </div>

        {/* Role Switcher Pill */}
        <button
          onClick={openRoleModal}
          className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all hover:scale-102 ${
            isMurid
              ? 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 shadow-sm'
              : 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100 shadow-sm'
          }`}
          title="Klik untuk beralih antara Guru dan Murid"
        >
          {isMurid ? (
            <>
              <GraduationCap className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span className="max-w-[70px] sm:max-w-none truncate">
                {currentStudent ? currentStudent.nama : 'Murid'}
              </span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span className="hidden sm:inline">Mode: Guru</span>
              <span className="sm:hidden">Guru</span>
            </>
          )}
          <RefreshCw className="w-3 h-3 opacity-70 flex-shrink-0" />
        </button>

        {/* Teacher-only: Due Date Notification Bell */}
        {isGuru && (
          <Link
            href="/pengingat"
            className="relative p-2 sm:p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200 transition-all duration-200 group"
            title="Lihat Pengingat Jatuh Tempo"
          >
            <Bell className="w-4 h-4 transition-transform group-hover:rotate-12" />
            {totalAlerts > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-red-600 text-white text-[9px] sm:text-[10px] font-bold flex items-center justify-center border-2 border-white animate-pulse-subtle">
                {totalAlerts}
              </span>
            )}
          </Link>
        )}

        {/* Quick Borrow Action - Hidden on smallest phones since BottomNav has prominent button */}
        <button
          onClick={onOpenBorrowModal}
          className="hidden sm:flex bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-bold px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl shadow-sm hover:shadow-glow-red transition-all items-center gap-1.5 sm:gap-2"
        >
          <BookMarked className="w-3.5 h-3.5" />
          <span>Pinjam Buku</span>
        </button>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="p-2 sm:p-2.5 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-200 transition-colors"
          title="Keluar / Ganti Peran"
          aria-label="Keluar / Ganti Peran"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
