'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { supabaseBrowser } from '@/lib/supabase-client';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    supabaseBrowser.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace('/login');
      } else {
        setChecked(true);
      }
    });
  }, [router]);

  // Don't render protected content until the session check resolves —
  // avoids a flash of real data before redirecting an unauthenticated visitor.
  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EEF1ED]">
        <p className="text-[#5C6B60] font-sans text-sm">Loading…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 max-w-5xl">{children}</main>
    </div>
  );
}
