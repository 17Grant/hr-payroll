'use client';

import { useEffect, useState } from 'react';
import { api, LeaveRequest } from '@/lib/api';
import { useCurrentEmployee } from '@/lib/use-current-employee';
import { StampBadge } from '@/components/StampBadge';

export default function LeaveRequestsPage() {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const { canManage } = useCurrentEmployee();

  function load() {
    setLoading(true);
    api
      .listLeaveRequests()
      .then(setRequests)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleReview(id: string, status: 'approved' | 'rejected') {
    try {
      await api.reviewLeaveRequest(id, status);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update request');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-semibold text-2xl text-[#1B2621] mb-1">Leave Requests</h1>
          <p className="text-[#5C6B60] text-sm font-sans">
            {canManage ? 'Review and manage leave across the company' : 'Your leave requests'}
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="bg-[#1F6F54] text-white font-sans font-medium text-sm px-4 py-2 rounded-sm hover:bg-[#1F6F54]/90 transition-colors"
        >
          {showForm ? 'Cancel' : 'Request leave'}
        </button>
      </div>

      {showForm && (
        <LeaveRequestForm
          onSubmitted={() => {
            setShowForm(false);
            load();
          }}
        />
      )}

      {error && (
        <div className="border border-[#A23B2E]/30 bg-[#A23B2E]/5 rounded-sm p-4">
          <p className="text-[#A23B2E] font-sans text-sm">{error}</p>
        </div>
      )}

      {loading ? (
        <p className="text-[#5C6B60] font-sans text-sm">Loading requests…</p>
      ) : requests.length === 0 ? (
        <div className="border border-[#D7DDD3] rounded-sm p-8 text-center bg-white">
          <p className="text-[#5C6B60] font-sans text-sm">No leave requests yet.</p>
        </div>
      ) : (
        <div className="bg-white border border-[#D7DDD3] rounded-sm p-5">
          <ul className="flex flex-col gap-3">
            {requests.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between border-b border-[#D7DDD3] pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <p className="text-sm text-[#1B2621] font-sans capitalize">{r.leave_type} leave</p>
                  <p className="text-xs text-[#5C6B60] font-mono">
                    {r.start_date} → {r.end_date}
                  </p>
                  {r.reason && <p className="text-xs text-[#5C6B60] font-sans mt-1">{r.reason}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <StampBadge
                    label={r.status}
                    tone={r.status === 'approved' ? 'approved' : r.status === 'rejected' ? 'rejected' : 'pending'}
                  />
                  {canManage && r.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleReview(r.id, 'approved')}
                        className="text-xs text-[#1F6F54] font-sans hover:underline"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReview(r.id, 'rejected')}
                        className="text-xs text-[#A23B2E] font-sans hover:underline"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function LeaveRequestForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [leaveType, setLeaveType] = useState('annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError('Start and end dates are required');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await api.submitLeaveRequest({ leave_type: leaveType, start_date: startDate, end_date: endDate, reason });
      onSubmitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#D7DDD3] rounded-sm p-5 flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">Type</span>
          <select
            value={leaveType}
            onChange={(e) => setLeaveType(e.target.value)}
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans"
          >
            <option value="annual">Annual</option>
            <option value="sick">Sick</option>
            <option value="maternity">Maternity</option>
            <option value="paternity">Paternity</option>
            <option value="unpaid">Unpaid</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">Start date</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-mono"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">End date</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-mono"
          />
        </label>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">Reason (optional)</span>
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans"
        />
      </label>
      {error && <p className="text-[#A23B2E] text-sm font-sans">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="self-start bg-[#1F6F54] text-white font-sans font-medium text-sm px-4 py-2 rounded-sm hover:bg-[#1F6F54]/90 transition-colors disabled:opacity-50"
      >
        {submitting ? 'Submitting…' : 'Submit request'}
      </button>
    </form>
  );
}
