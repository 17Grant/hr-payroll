'use client';

import { useEffect, useState } from 'react';
import { api, Employee } from '@/lib/api';
import { useCurrentEmployee } from '@/lib/use-current-employee';
import { StampBadge } from '@/components/StampBadge';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAdmin } = useCurrentEmployee();

  function load() {
    setLoading(true);
    api
      .listEmployees()
      .then((res) => setEmployees(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleRoleChange(id: string, role: Employee['role']) {
    try {
      await api.updateEmployee(id, { role });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update role');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif font-semibold text-2xl text-[#1B2621] mb-1">Employees</h1>
        <p className="text-[#5C6B60] text-sm font-sans">
          {employees.length} employee{employees.length !== 1 ? 's' : ''} on record
        </p>
      </div>

      {error && (
        <div className="border border-[#A23B2E]/30 bg-[#A23B2E]/5 rounded-sm p-4">
          <p className="text-[#A23B2E] font-sans text-sm">{error}</p>
        </div>
      )}

      {loading ? (
        <p className="text-[#5C6B60] font-sans text-sm">Loading employees…</p>
      ) : employees.length === 0 ? (
        <div className="border border-[#D7DDD3] rounded-sm p-8 text-center bg-white">
          <p className="text-[#5C6B60] font-sans text-sm">
            No employees yet. New hires appear here once they sign up.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#D7DDD3] rounded-sm p-5">
          <table className="w-full font-sans text-sm">
            <thead>
              <tr className="border-b border-[#D7DDD3] text-left">
                <th className="py-3 text-[#5C6B60] font-normal text-xs uppercase tracking-wide">Name</th>
                <th className="py-3 text-[#5C6B60] font-normal text-xs uppercase tracking-wide">Department</th>
                <th className="py-3 text-[#5C6B60] font-normal text-xs uppercase tracking-wide">Title</th>
                <th className="py-3 text-[#5C6B60] font-normal text-xs uppercase tracking-wide">Role</th>
                <th className="py-3 text-[#5C6B60] font-normal text-xs uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id} className="border-b border-[#D7DDD3] last:border-0">
                  <td className="py-3 text-[#1B2621]">
                    {e.full_name}
                    <span className="block text-xs text-[#5C6B60] font-mono">{e.employee_number}</span>
                  </td>
                  <td className="py-3 text-[#5C6B60]">{e.department ?? '—'}</td>
                  <td className="py-3 text-[#5C6B60]">{e.job_title ?? '—'}</td>
                  <td className="py-3">
                    {isAdmin ? (
                      <select
                        value={e.role}
                        onChange={(ev) => handleRoleChange(e.id, ev.target.value as Employee['role'])}
                        className="bg-[#EEF1ED] border border-[#D7DDD3] rounded-sm px-2 py-1 text-xs font-sans"
                      >
                        <option value="employee">Employee</option>
                        <option value="hr_manager">HR Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    ) : (
                      <span className="text-xs text-[#5C6B60] capitalize">{e.role.replace('_', ' ')}</span>
                    )}
                  </td>
                  <td className="py-3">
                    <StampBadge
                      label={e.status.replace('_', ' ')}
                      tone={e.status === 'active' ? 'approved' : e.status === 'terminated' ? 'rejected' : 'pending'}
                    />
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
