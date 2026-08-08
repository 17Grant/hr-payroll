'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { supabaseBrowser } from '@/lib/supabase-client';

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [employeeNumber, setEmployeeNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [basicSalary, setBasicSalary] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmNotice, setConfirmNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.signup({
        email,
        password,
        full_name: fullName,
        employee_number: employeeNumber,
        department: department || undefined,
        job_title: jobTitle || undefined,
        basic_salary: basicSalary ? Number(basicSalary) : undefined,
      });
      // Supabase requires email confirmation before a session exists —
      // signInWithPassword will fail until the confirmation link is clicked.
      const { error: signInError } = await supabaseBrowser.auth.signInWithPassword({ email, password });
      if (signInError) {
        setConfirmNotice(true);
        return;
      }
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmNotice) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EEF1ED]">
        <div className="bg-white border border-[#D7DDD3] rounded-sm p-8 w-full max-w-sm text-center">
          <h1 className="font-serif font-semibold text-xl text-[#1B2621] mb-2">Check your email</h1>
          <p className="text-[#5C6B60] text-sm font-sans">
            We&apos;ve sent a confirmation link to {email}. Click it, then{' '}
            <a href="/login" className="text-[#1F6F54] hover:underline">
              sign in
            </a>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#EEF1ED] py-10">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#D7DDD3] rounded-sm p-8 w-full max-w-sm flex flex-col gap-4"
      >
        <div>
          <h1 className="font-serif font-semibold text-xl text-[#1B2621]">Create account</h1>
          <p className="text-[#5C6B60] text-sm font-sans mt-1">Register as a new employee</p>
        </div>

        <Field label="Full name">
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans focus:border-[#1F6F54] outline-none"
          />
        </Field>

        <Field label="Employee number">
          <input
            value={employeeNumber}
            onChange={(e) => setEmployeeNumber(e.target.value)}
            required
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-mono focus:border-[#1F6F54] outline-none"
          />
        </Field>

        <Field label="Email">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans focus:border-[#1F6F54] outline-none"
          />
        </Field>

        <Field label="Password">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans focus:border-[#1F6F54] outline-none"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Department">
            <input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans focus:border-[#1F6F54] outline-none"
            />
          </Field>
          <Field label="Job title">
            <input
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans focus:border-[#1F6F54] outline-none"
            />
          </Field>
        </div>

        <Field label="Basic salary (GHS, monthly)">
          <input
            type="number"
            value={basicSalary}
            onChange={(e) => setBasicSalary(e.target.value)}
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-mono focus:border-[#1F6F54] outline-none"
          />
        </Field>

        {error && <p className="text-[#A23B2E] text-sm font-sans">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="bg-[#1F6F54] text-white font-sans font-medium text-sm px-4 py-2.5 rounded-sm hover:bg-[#1F6F54]/90 transition-colors disabled:opacity-50"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">{label}</span>
      {children}
    </label>
  );
}
