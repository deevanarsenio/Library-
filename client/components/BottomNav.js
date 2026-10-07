'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  BookCopy,
  GraduationCap,
  Menu,
  BookmarkPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function BottomNav({ onOpenBorrowModal, onOpenMobileMenu }) {
  const pathname = usePathname();
  const { isMurid } = useAuth();

  const teacherItems = [
    { label: 'Beranda', href: '/', icon: LayoutDashboard },
    { label: 'Sirkulasi', href: '/pinjam', icon: BookOpen },
    { label: 'Buku', href: '/buku', icon: BookCopy },
  ];

  const studentItems = [
    { label: 'Beranda', href: '/', icon: LayoutDashboard },
    { label: 'Pinjaman', href: '/pinjam-saya', icon: GraduationCap },
    { label: 'Buku', href: '/buku', icon: BookCopy },
  ];

  const items = isMurid ? studentItems : teacherItems;

  return (
    <nav
      aria-label="Navigasi Bawah Mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] select-none"
    >
      <div className="grid grid-cols-5 w-full max-w-md mx-auto h-16 items-center px-1">
        {/* Kolom 1: Beranda */}
        {(() => {
          const item = items[0];
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              href={item.href}
              className={`flex flex-col items-center justify-center h-full w-full py-1 transition-all active:scale-95 ${
                isActive ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="h-6 flex items-center justify-center">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
              </div>
              <span className="text-[10px] leading-tight mt-0.5 text-center truncate">{item.label}</span>
            </Link>
          );
        })()}

        {/* Kolom 2: Sirkulasi / Pinjaman */}
        {(() => {
          const item = items[1];
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              href={item.href}
              className={`flex flex-col items-center justify-center h-full w-full py-1 transition-all active:scale-95 ${
                isActive ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="h-6 flex items-center justify-center">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
              </div>
              <span className="text-[10px] leading-tight mt-0.5 text-center truncate">{item.label}</span>
            </Link>
          );
        })()}

        {/* Kolom 3: Tombol Tengah Melayang (Pinjam Baru) - Tepat di Pusat Simetris */}
        <div className="flex flex-col items-center justify-center h-full w-full py-1 relative">
          <button
            type="button"
            onClick={onOpenBorrowModal}
            className="w-12 h-12 -mt-6 rounded-full bg-gradient-to-tr from-red-600 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-red-500/35 border-4 border-white active:scale-95 hover:scale-105 transition-all"
            aria-label="Pinjam Buku Baru"
            title="Pinjam Buku Baru"
          >
            <BookmarkPlus className="w-5 h-5" />
          </button>
          <span className="text-[10px] leading-tight font-bold text-red-600 mt-0.5 text-center">
            Pinjam
          </span>
        </div>

        {/* Kolom 4: Buku */}
        {(() => {
          const item = items[2];
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              href={item.href}
              className={`flex flex-col items-center justify-center h-full w-full py-1 transition-all active:scale-95 ${
                isActive ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="h-6 flex items-center justify-center">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
              </div>
              <span className="text-[10px] leading-tight mt-0.5 text-center truncate">{item.label}</span>
            </Link>
          );
        })()}

        {/* Kolom 5: Menu */}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex flex-col items-center justify-center h-full w-full py-1 text-slate-500 hover:text-slate-800 transition-all active:scale-95"
          aria-label="Buka Menu Navigasi"
          title="Menu"
        >
          <div className="h-6 flex items-center justify-center">
            <Menu className="w-5 h-5 stroke-[1.75]" />
          </div>
          <span className="text-[10px] leading-tight mt-0.5 text-center truncate">Menu</span>
        </button>
      </div>
    </nav>
  );
}
