'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase-client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const { error } = await supabaseBrowser.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
      setSubmitting(false);
      return;
    }
    router.push('/dashboard');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#EEF1ED]">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#D7DDD3] rounded-sm p-8 w-full max-w-sm flex flex-col gap-5"
      >
        <div>
          <h1 className="font-serif font-semibold text-xl text-[#1B2621]">HR &amp; Payroll</h1>
          <p className="text-[#5C6B60] text-sm font-sans mt-1">Sign in to your employee account</p>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm text-[#1B2621] font-sans focus:border-[#1F6F54] outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm text-[#1B2621] font-sans focus:border-[#1F6F54] outline-none"
          />
        </label>

        {error && <p className="text-[#A23B2E] text-sm font-sans">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="bg-[#1F6F54] text-white font-sans font-medium text-sm px-4 py-2.5 rounded-sm hover:bg-[#1F6F54]/90 transition-colors disabled:opacity-50"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>

        <a href="/signup" className="text-[#5C6B60] text-xs font-sans text-center hover:text-[#1B2621]">
          New employee? Create an account
        </a>
      </form>
    </div>
  );
}
