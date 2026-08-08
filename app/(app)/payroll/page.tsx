'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, PayrollRecord } from '@/lib/api';
import { useCurrentEmployee } from '@/lib/use-current-employee';
import { StampBadge } from '@/components/StampBadge';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function PayrollPage() {
  const router = useRouter();
  const [records, setRecords] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<string | null>(null);
  const { isAdmin } = useCurrentEmployee();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  function load() {
    setLoading(true);
    api
      .listPayroll()
      .then(setRecords)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleRunPayroll() {
    setRunning(true);
    setError(null);
    setRunResult(null);
    try {
      const result = await api.runPayroll(month, year);
      setRunResult(
        result.skipped
          ? `Created ${result.created} record(s), skipped ${result.skipped} already finalized/paid.`
          : `Created ${result.created} record(s) for ${MONTH_NAMES[month - 1]} ${year}.`
      );
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Payroll run failed');
    } finally {
      setRunning(false);
    }
  }

  const statusTone = (status: PayrollRecord['status']) =>
    status === 'paid' ? 'approved' : status === 'finalized' ? 'pending' : 'pending';

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif font-semibold text-2xl text-[#1B2621] mb-1">Payroll</h1>
        <p className="text-[#5C6B60] text-sm font-sans">
          {isAdmin ? 'Run payroll and review payslips' : 'Your payslips'}
        </p>
      </div>

      {isAdmin && (
        <div className="bg-white border border-[#D7DDD3] rounded-sm p-5 flex items-end gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">Month</span>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans"
            >
              {MONTH_NAMES.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">Year</span>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-mono w-24"
            />
          </label>
          <button
            onClick={handleRunPayroll}
            disabled={running}
            className="bg-[#1F6F54] text-white font-sans font-medium text-sm px-4 py-2 rounded-sm hover:bg-[#1F6F54]/90 transition-colors disabled:opacity-50"
          >
            {running ? 'Running…' : 'Run payroll'}
          </button>
          {runResult && <p className="text-xs text-[#5C6B60] font-sans">{runResult}</p>}
        </div>
      )}

      {error && (
        <div className="border border-[#A23B2E]/30 bg-[#A23B2E]/5 rounded-sm p-4">
          <p className="text-[#A23B2E] font-sans text-sm">{error}</p>
        </div>
      )}

      {loading ? (
        <p className="text-[#5C6B60] font-sans text-sm">Loading payroll records…</p>
      ) : records.length === 0 ? (
        <div className="border border-[#D7DDD3] rounded-sm p-8 text-center bg-white">
          <p className="text-[#5C6B60] font-sans text-sm">
            {isAdmin ? 'No payroll runs yet. Run payroll above to generate the first payslips.' : 'No payslips yet.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#D7DDD3] rounded-sm p-5">
          <table className="w-full font-sans text-sm">
            <thead>
              <tr className="border-b border-[#D7DDD3] text-left">
                <th className="py-3 text-[#5C6B60] font-normal text-xs uppercase tracking-wide">Period</th>
                <th className="py-3 text-[#5C6B60] font-normal text-xs uppercase tracking-wide">Gross</th>
                <th className="py-3 text-[#5C6B60] font-normal text-xs uppercase tracking-wide">Net</th>
                <th className="py-3 text-[#5C6B60] font-normal text-xs uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => router.push(`/payroll/${r.id}`)}
                  className="border-b border-[#D7DDD3] last:border-0 cursor-pointer hover:bg-[#EEF1ED] transition-colors"
                >
                  <td className="py-3 text-[#1B2621]">
                    {MONTH_NAMES[r.pay_period_month - 1]} {r.pay_period_year}
                  </td>
                  <td className="py-3 font-mono text-[#1B2621] tabular-nums">
                    GHS {r.gross_salary.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 font-mono text-[#8A6D1F] tabular-nums">
                    GHS {r.net_salary.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3">
                    <StampBadge label={r.status} tone={statusTone(r.status)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
