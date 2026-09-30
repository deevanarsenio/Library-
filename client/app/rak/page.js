'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RakRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/buku');
  }, [router]);

  return (
    <div className="py-24 text-center text-slate-400 text-sm">
      Mengalihkan ke Katalog Buku...
    </div>
  );
}
