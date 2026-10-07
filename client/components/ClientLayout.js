'use client';
import { useState } from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import ToastContainer from './Toast';
import BorrowModal from './BorrowModal';
import RoleModal from './RoleModal';
import RoleSelectionScreen from './RoleSelectionScreen';

import BottomNav from './BottomNav';

function AppShell({ children }) {
  const { isAuthenticated, isLoaded } = useAuth();
  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleBorrowSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // Loading state: tunggu localStorage selesai dibaca
  if (!isLoaded) {
    return (
      <div className="fixed inset-0 bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Belum login: tampilkan halaman pemilihan peran
  if (!isAuthenticated) {
    return (
      <>
        <RoleSelectionScreen />
        <ToastContainer />
      </>
    );
  }

  // Sudah login: tampilkan aplikasi normal
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-red-500 selection:text-white">
      <Sidebar
        onOpenBorrowModal={() => setIsBorrowModalOpen(true)}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Navbar
          onOpenBorrowModal={() => setIsBorrowModalOpen(true)}
          onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        />
        <main
          className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-5 sm:space-y-8 pb-24 md:pb-8"
          key={refreshKey}
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        onOpenBorrowModal={() => setIsBorrowModalOpen(true)}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
      />

      <BorrowModal
        isOpen={isBorrowModalOpen}
        onClose={() => setIsBorrowModalOpen(false)}
        onSuccess={handleBorrowSuccess}
      />
      <RoleModal />
      <ToastContainer />
    </div>
  );
}

export default function ClientLayout({ children }) {
  return (
    <AuthProvider>
      <AppShell>{children}</AppShell>
    </AuthProvider>
  );
}
