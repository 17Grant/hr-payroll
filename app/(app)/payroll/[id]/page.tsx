'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api, PayrollRecord } from '@/lib/api';
import { useCurrentEmployee } from '@/lib/use-current-employee';
import { StampBadge } from '@/components/StampBadge';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function money(n: number) {
  return `GHS ${n.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
}

export default function PayslipPage() {
  const params = useParams<{ id: string }>();
  const [record, setRecord] = useState<PayrollRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const { isAdmin } = useCurrentEmployee();

  useEffect(() => {
    if (!params.id) return;
    api
      .getPayrollRecord(params.id)
      .then((res) => setRecord(res.payroll_record))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  async function handleStatusChange(status: 'finalized' | 'paid') {
    if (!record) return;
    setUpdating(true);
    try {
      const res = await api.updatePayrollStatus(record.id, status);
      setRecord(res.payroll_record);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update status');
    } finally {
      setUpdating(false);
    }
  }

  if (loading) return <p className="text-[#5C6B60] font-sans text-sm">Loading payslip…</p>;

  if (error || !record) {
    return (
      <div className="border border-[#A23B2E]/30 bg-[#A23B2E]/5 rounded-sm p-4">
        <p className="text-[#A23B2E] font-sans text-sm">Couldn&apos;t load this payslip: {error ?? 'not found'}</p>
      </div>
    );
  }

  const statusTone = record.status === 'paid' ? 'approved' : 'pending';

  return (
    <div className="flex flex-col gap-6 max-w-xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-semibold text-2xl text-[#1B2621] mb-1">
            {MONTH_NAMES[record.pay_period_month - 1]} {record.pay_period_year}
          </h1>
          <p className="text-[#5C6B60] text-sm font-sans">Payslip</p>
        </div>
        <StampBadge label={record.status} tone={statusTone} />
      </div>

      <div className="bg-white border border-[#D7DDD3] rounded-sm p-6 flex flex-col gap-1 font-mono text-sm">
        <PayslipRow label="Basic salary" value={money(record.basic_salary)} />
        <PayslipRow label="Allowances" value={money(record.allowances)} />
        <PayslipRow label="Gross salary" value={money(record.gross_salary)} bold />
        <div className="h-px bg-[#D7DDD3] my-2" />
        <PayslipRow label="SSNIT (employee, 5.5%)" value={`− ${money(record.ssnit_employee)}`} />
        <PayslipRow label="Taxable income" value={money(record.taxable_income)} />
        <PayslipRow label="PAYE tax" value={`− ${money(record.paye_tax)}`} />
        {record.other_deductions > 0 && (
          <PayslipRow label="Other deductions" value={`− ${money(record.other_deductions)}`} />
        )}
        <div className="h-px bg-[#D7DDD3] my-2" />
        <PayslipRow label="Net salary" value={money(record.net_salary)} bold gold />
        <div className="h-px bg-[#D7DDD3] my-2" />
        <PayslipRow label="SSNIT (employer, 13%)" value={money(record.ssnit_employer)} muted />
      </div>

      {isAdmin && record.status !== 'paid' && (
        <div className="flex gap-3">
          {record.status === 'draft' && (
            <button
              onClick={() => handleStatusChange('finalized')}
              disabled={updating}
              className="bg-[#1F6F54] text-white font-sans font-medium text-sm px-4 py-2 rounded-sm hover:bg-[#1F6F54]/90 transition-colors disabled:opacity-50"
            >
              Finalize payslip
            </button>
          )}
          {record.status === 'finalized' && (
            <button
              onClick={() => handleStatusChange('paid')}
              disabled={updating}
              className="bg-[#1F6F54] text-white font-sans font-medium text-sm px-4 py-2 rounded-sm hover:bg-[#1F6F54]/90 transition-colors disabled:opacity-50"
            >
              Mark as paid
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function PayslipRow({
  label,
  value,
  bold = false,
  gold = false,
  muted = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
  gold?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className={muted ? 'text-[#5C6B60]' : 'text-[#1B2621]'}>{label}</span>
      <span
        className={`tabular-nums ${bold ? 'font-bold' : ''}`}
        style={{ color: gold ? '#8A6D1F' : muted ? '#5C6B60' : '#1B2621' }}
      >
        {value}
      </span>
    </div>
  );
}
