'use client';
import { useState } from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import ToastContainer from './Toast';
import BorrowModal from './BorrowModal';
import RoleModal from './RoleModal';
import RoleSelectionScreen from './RoleSelectionScreen';

function AppShell({ children }) {
  const { isAuthenticated, isLoaded } = useAuth();
  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState(false);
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
      <Sidebar onOpenBorrowModal={() => setIsBorrowModalOpen(true)} />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Navbar onOpenBorrowModal={() => setIsBorrowModalOpen(true)} />
        <main className="flex-1 p-8 max-w-7xl w-full mx-auto space-y-8" key={refreshKey}>
          {children}
        </main>
      </div>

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
