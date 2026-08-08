'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase-client';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/employees', label: 'Employees' },
  { href: '/leave-requests', label: 'Leave' },
  { href: '/tickets', label: 'Tickets' },
  { href: '/payroll', label: 'Payroll' },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    await supabaseBrowser.auth.signOut();
    router.push('/login');
  }

  return (
    <aside className="w-56 bg-white border-r border-[#D7DDD3] flex flex-col shrink-0">
      <div className="px-5 py-6 border-b border-[#D7DDD3]">
        <span className="font-serif font-semibold text-base text-[#1B2621]">HR &amp; Payroll</span>
        <span className="block font-mono text-[10px] text-[#5C6B60] mt-0.5 uppercase tracking-wide">
          Employee Records
        </span>
      </div>
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-2 text-sm font-sans rounded-sm transition-colors ${
                active
                  ? 'bg-[#EEF1ED] text-[#1F6F54] font-medium'
                  : 'text-[#5C6B60] hover:text-[#1B2621] hover:bg-[#EEF1ED]'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-3 py-4 border-t border-[#D7DDD3]">
        <button
          onClick={handleSignOut}
          className="w-full text-left px-3 py-2 text-sm font-sans text-[#5C6B60] hover:text-[#A23B2E] transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
