'use client';

import { useEffect, useState } from 'react';
import { api, DashboardSummary, LeaveRequest } from '@/lib/api';
import { LedgerStat } from '@/components/LedgerStat';

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [upcoming, setUpcoming] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.getDashboardSummary(), api.getLeaveCalendar()])
      .then(([s, u]) => {
        setSummary(s);
        setUpcoming(u);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-[#5C6B60] font-sans text-sm">Loading dashboard…</p>;

  if (error) {
    return (
      <div className="border border-[#A23B2E]/30 bg-[#A23B2E]/5 rounded-sm p-4">
        <p className="text-[#A23B2E] font-sans text-sm">Couldn&apos;t load the dashboard: {error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-serif font-semibold text-2xl text-[#1B2621] mb-1">Overview</h1>
        <p className="text-[#5C6B60] text-sm font-sans">Current standing across employees, leave, and payroll</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <LedgerStat label="Employees" value={summary?.total_employees ?? 0} />
        <LedgerStat label="Pending Leave" value={summary?.pending_leave_requests ?? 0} />
        <LedgerStat label="Open Tickets" value={summary?.open_tickets ?? 0} />
        <LedgerStat
          label="Payroll Cost — This Month"
          value={summary?.total_payroll_cost_this_month ?? 0}
          isCurrency
        />
      </div>

      <div className="bg-white border border-[#D7DDD3] rounded-sm p-5">
        <h2 className="font-serif font-medium text-lg text-[#1B2621] mb-4">Upcoming Leave</h2>
        {upcoming.length === 0 ? (
          <p className="text-[#5C6B60] text-sm font-sans">No approved leave scheduled in the next 30 days.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {upcoming.map((l) => (
              <li key={l.id} className="flex items-center justify-between py-2 border-b border-[#D7DDD3] last:border-0">
                <span className="text-sm text-[#1B2621] font-sans capitalize">{l.leave_type} leave</span>
                <span className="text-xs text-[#5C6B60] font-mono">
                  {l.start_date} → {l.end_date}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
