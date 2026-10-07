'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  BookCopy,
  GraduationCap,
  Plus,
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
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(0,0,0,0.07)] px-2 py-1 safe-area-pb"
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {/* Item 1 */}
        {(() => {
          const item = items[0];
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
                isActive ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
              <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
            </Link>
          );
        })()}

        {/* Item 2 */}
        {(() => {
          const item = items[1];
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
                isActive ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
              <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
            </Link>
          );
        })()}

        {/* Central Action Button: Pinjam Baru */}
        <div className="flex flex-col items-center justify-center px-1">
          <button
            onClick={onOpenBorrowModal}
            className="w-12 h-12 -mt-4 rounded-full bg-gradient-to-tr from-red-600 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-red-500/35 hover:scale-105 active:scale-95 transition-all"
            aria-label="Pinjam Buku Baru"
            title="Pinjam Buku Baru"
          >
            <BookmarkPlus className="w-5 h-5" />
          </button>
          <span className="text-[10px] mt-0.5 font-bold text-red-600">Pinjam</span>
        </div>

        {/* Item 3 */}
        {(() => {
          const item = items[2];
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
                isActive ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
              <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
            </Link>
          );
        })()}

        {/* Menu / Drawer Button */}
        <button
          onClick={onOpenMobileMenu}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-slate-500 hover:text-slate-800 transition-all"
          aria-label="Buka Menu Lainnya"
        >
          <Menu className="w-5 h-5 stroke-[1.75]" />
          <span className="text-[10px] mt-0.5 tracking-tight">Menu</span>
        </button>
      </div>
    </nav>
  );
}
