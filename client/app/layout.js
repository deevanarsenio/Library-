import './globals.css';
import ClientLayout from '../components/ClientLayout';

export const metadata = {
  title: 'Guangming Library | Sistem Perpustakaan Digital',
  description: 'Guangming Library - Sistem informasi dan manajemen peminjaman buku perpustakaan sekolah.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-800 antialiased">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
