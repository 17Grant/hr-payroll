'use client';

import { useEffect, useState } from 'react';
import { api, Ticket } from '@/lib/api';
import { useCurrentEmployee } from '@/lib/use-current-employee';
import { StampBadge } from '@/components/StampBadge';

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const { canManage } = useCurrentEmployee();

  function load() {
    setLoading(true);
    api
      .listTickets()
      .then(setTickets)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleStatusChange(id: string, status: Ticket['status']) {
    try {
      await api.updateTicket(id, { status });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update ticket');
    }
  }

  const statusTone = (status: Ticket['status']) =>
    status === 'resolved' || status === 'closed' ? 'approved' : status === 'open' ? 'pending' : 'pending';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-semibold text-2xl text-[#1B2621] mb-1">Tickets</h1>
          <p className="text-[#5C6B60] text-sm font-sans">
            {canManage ? 'IT and HR support requests across the company' : 'Your support requests'}
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="bg-[#1F6F54] text-white font-sans font-medium text-sm px-4 py-2 rounded-sm hover:bg-[#1F6F54]/90 transition-colors"
        >
          {showForm ? 'Cancel' : 'Raise a ticket'}
        </button>
      </div>

      {showForm && (
        <TicketForm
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
        <p className="text-[#5C6B60] font-sans text-sm">Loading tickets…</p>
      ) : tickets.length === 0 ? (
        <div className="border border-[#D7DDD3] rounded-sm p-8 text-center bg-white">
          <p className="text-[#5C6B60] font-sans text-sm">No tickets yet.</p>
        </div>
      ) : (
        <div className="bg-white border border-[#D7DDD3] rounded-sm p-5">
          <ul className="flex flex-col gap-3">
            {tickets.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between border-b border-[#D7DDD3] pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <p className="text-sm text-[#1B2621] font-sans">{t.subject}</p>
                  <p className="text-xs text-[#5C6B60] font-mono uppercase">
                    {t.category} · {t.priority}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StampBadge label={t.status.replace('_', ' ')} tone={statusTone(t.status)} />
                  {canManage && t.status !== 'resolved' && t.status !== 'closed' && (
                    <select
                      value={t.status}
                      onChange={(e) => handleStatusChange(t.id, e.target.value as Ticket['status'])}
                      className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-2 py-1 text-xs font-sans"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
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

function TicketForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [category, setCategory] = useState('it');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('normal');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim()) {
      setError('Subject is required');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await api.raiseTicket({ category, subject, description, priority });
      onSubmitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#D7DDD3] rounded-sm p-5 flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans"
          >
            <option value="it">IT</option>
            <option value="hr">HR</option>
            <option value="payroll">Payroll</option>
            <option value="facilities">Facilities</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">Priority</span>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans"
          >
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">Subject</span>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-[#5C6B60] text-xs uppercase tracking-wide font-sans">Description (optional)</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-3 py-2 text-sm font-sans"
        />
      </label>
      {error && <p className="text-[#A23B2E] text-sm font-sans">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="self-start bg-[#1F6F54] text-white font-sans font-medium text-sm px-4 py-2 rounded-sm hover:bg-[#1F6F54]/90 transition-colors disabled:opacity-50"
      >
        {submitting ? 'Submitting…' : 'Raise ticket'}
      </button>
    </form>
  );
}
