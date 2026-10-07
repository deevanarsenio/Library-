'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  History,
  BellRing,
  BookCopy,
  Layers,
  Users,
  ScrollText,
  PlusCircle,
  Sparkles,
  ChevronRight,
  Library,
  GraduationCap,
  ShieldCheck,
  RefreshCw,
  KeyRound,
  X,
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import ChangeStudentPasswordModal from './ChangeStudentPasswordModal';
import ChangeGuruPasswordModal from './ChangeGuruPasswordModal';

export default function Sidebar({ onOpenBorrowModal, isMobileOpen, onCloseMobile }) {
  const pathname = usePathname();
  const { role, isGuru, isMurid, currentStudent, openRoleModal } = useAuth();
  const [alertCount, setAlertCount] = useState(0);
  const [isChangePwOpen, setIsChangePwOpen] = useState(false);
  const [isChangeGuruPwOpen, setIsChangeGuruPwOpen] = useState(false);

  useEffect(() => {
    if (!isGuru) return;
    const fetchAlerts = async () => {
      try {
        const res = await api.getReminders();
        if (res.success && res.data) {
          setAlertCount(res.data.total_alert || 0);
        }
      } catch (err) {
        // quiet catch
      }
    };

    fetchAlerts();
    const interval = setInterval(fetchAlerts, 15000);
    return () => clearInterval(interval);
  }, [isGuru]);

  const teacherNavItems = [
    {
      name: 'Dashboard Overview',
      href: '/',
      icon: LayoutDashboard,
      badge: null
    },
    {
      name: 'Sirkulasi & Pinjam',
      href: '/pinjam',
      icon: BookOpen,
      badge: null
    },
    {
      name: 'History Peminjaman',
      href: '/history',
      icon: History,
      badge: null
    },
    {
      name: 'Pengingat Tenggat',
      href: '/pengingat',
      icon: BellRing,
      badge: alertCount > 0 ? alertCount : null,
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40 badge-glow-danger'
    },
    {
      name: 'Katalog Buku',
      href: '/buku',
      icon: BookCopy,
      badge: null
    },
    {
      name: 'Data Siswa',
      href: '/siswa',
      icon: Users,
      badge: null
    },
    {
      name: 'Log Aktivitas',
      href: '/logs',
      icon: ScrollText,
      badge: null
    }
  ];

  const studentNavItems = [
    {
      name: 'Peminjaman Saya',
      href: '/pinjam-saya',
      icon: GraduationCap,
      badge: null
    },
    {
      name: 'Katalog Buku',
      href: '/buku',
      icon: BookCopy,
      badge: null
    }
  ];

  const navItems = isMurid ? studentNavItems : teacherNavItems;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 md:hidden animate-in fade-in duration-200"
          aria-hidden="true"
        />
      )}

      {/* Desktop sticky sidebar & Mobile sliding drawer */}
      <aside
        className={`fixed md:sticky top-0 bottom-0 left-0 z-50 md:z-30 w-72 sm:w-80 md:w-64 lg:w-72 bg-white border-r border-slate-200 flex flex-col h-screen shadow-xl md:shadow-sm transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 sm:p-6 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center shadow-sm flex-shrink-0">
              <Library className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg text-slate-900 tracking-tight flex items-center gap-1.5 truncate">
                Guangming Library <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0" />
              </h1>
              <p className="text-xs text-slate-500 font-medium truncate">Sistem Perpustakaan</p>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            onClick={onCloseMobile}
            className="md:hidden p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors ml-2"
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Action Button */}
        <div className="px-4 sm:px-5 py-3 sm:py-4">
          <button
            onClick={() => {
              if (onCloseMobile) onCloseMobile();
              onOpenBorrowModal();
            }}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 sm:py-3 px-4 rounded-xl shadow-sm hover:shadow-glow-red flex items-center justify-center gap-2 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 text-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Pinjam Buku Baru</span>
          </button>
        </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
          <span>{isMurid ? 'Portal Siswa' : 'Menu Guru / Petugas'}</span>
          <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase ${
            isMurid ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {role}
          </span>
        </div>

        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-red-50 text-red-600 border border-red-200 font-semibold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-red-600' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <span>{item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                {item.badge !== null && (
                  <span
                    className={`px-2 py-0.5 text-[11px] font-bold rounded-full border ${
                      item.badgeColor || 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-transform ${
                    isActive
                      ? 'text-red-600 translate-x-0.5'
                      : 'text-slate-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5'
                  }`}
                />
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User Role Card & Switcher */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/50 space-y-2">
        <div className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
          isMurid
            ? 'bg-blue-50/80 border-blue-200'
            : 'bg-red-50/80 border-red-200'
        }`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-bold text-xs ${
              isMurid ? 'bg-blue-600' : 'bg-red-600'
            }`}>
              {isMurid ? (
                currentStudent ? currentStudent.nama.charAt(0).toUpperCase() : <GraduationCap className="w-4 h-4" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">
                {isMurid ? (currentStudent ? currentStudent.nama : 'Murid') : 'Guru / Petugas'}
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {isMurid ? `${currentStudent?.kelas || 'Siswa'} • ${currentStudent?.kode_unik || ''}` : 'Hak Akses Penuh (CRUD)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Ganti Password */}
            {isMurid ? (
              <button
                onClick={() => setIsChangePwOpen(true)}
                className="p-1.5 rounded-lg bg-white hover:bg-blue-100 text-slate-600 hover:text-blue-700 border border-slate-200 hover:border-blue-300 transition-colors shadow-sm"
                title="Ganti Password Akun Siswa"
              >
                <KeyRound className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => setIsChangeGuruPwOpen(true)}
                className="p-1.5 rounded-lg bg-white hover:bg-red-100 text-slate-600 hover:text-red-700 border border-slate-200 hover:border-red-300 transition-colors shadow-sm"
                title="Ganti Password Guru / Petugas"
              >
                <KeyRound className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => {
                if (onCloseMobile) onCloseMobile();
                openRoleModal();
              }}
              className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors shadow-sm"
              title="Ganti Peran / Akun"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Database Status */}
        <div className="bg-white border border-slate-200 p-2.5 rounded-xl flex items-center justify-between text-[11px] shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-slate-600 font-medium">Database Siap</span>
          </div>
          <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
            v2.4
          </span>
        </div>
      </div>

      {/* Modal Ganti Password Murid */}
      <ChangeStudentPasswordModal
        isOpen={isChangePwOpen}
        onClose={() => setIsChangePwOpen(false)}
      />

      {/* Modal Ganti Password Guru */}
      <ChangeGuruPasswordModal
        isOpen={isChangeGuruPwOpen}
        onClose={() => setIsChangeGuruPwOpen(false)}
      />
    </aside>
    </>
  );
}
