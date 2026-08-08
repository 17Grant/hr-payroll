# Enterprise HR & Payroll — Backend

Next.js API routes implementing the HR & Payroll API contract, backed by Supabase (Postgres).
**Shares the same Supabase project as FleetOps** — see `hr_payroll_schema.sql` for the
naming choices (`employees`, `hr_current_user_role()`) made specifically to avoid colliding
with FleetOps' schema in that shared project.

## Setup

1. Use the SAME Supabase project as FleetOps (do not create a new one for this app).
2. Run `hr_payroll_schema.sql` in that project's Supabase SQL editor. This creates all 4
   tables, the `hr_current_user_role()` helper, and role-based RLS policies — all namespaced
   to avoid touching FleetOps' existing tables/functions.
3. Copy `.env.local.example` to `.env.local` and use the SAME Supabase URL/keys as your
   FleetOps `.env.local` (same project = same credentials), plus the `NEXT_PUBLIC_` versions
   for the browser client.
4. `npm install`
5. `npm run dev`

## Structure

- `lib/supabase.ts` — server-side Supabase client. Forwards the user's JWT via the
  Authorization header so RLS runs as the real user even though the client itself is
  built with the service role key — do not remove this, see the comment in the file.
- `lib/api-helpers.ts` — response helpers, including `dbErrorResponse()` which turns
  Postgres RLS violations (code `42501`) into clean 403s, and zero-row `.single()` results
  (`PGRST116`) into clean 404s, across every route from day one.
- `lib/payroll-calculator.ts` — pure SSNIT/PAYE calculation functions (Ghana 2026 rates),
  independently verified against a sourced worked example. No DB/Next.js dependencies —
  safe to unit test standalone.
- `app/api/**` — one folder per resource, matching `hr_payroll_api_contract.md` exactly.

## Notes

- `/api/payroll/run` is a batch operation: computes payroll for every active employee for
  a given month/year, using `calculatePayroll()`. It skips employees who already have a
  `finalized` or `paid` record for that period (re-running only refreshes drafts) — see
  the comments in `app/api/payroll/run/route.ts` for the exact guard logic.
- Role-based RLS is enforced at the database level (admin/hr_manager/employee), not just
  hidden in the UI — routes generally don't need their own permission checks beyond what
  RLS already does, except where a route sets `employee_id`/`raised_by` from the
  authenticated user rather than trusting the request body (leave requests, tickets).

## Known Issues / Bootstrap Gaps

### First admin account must be created via direct SQL
Every signup through `/api/auth/signup` defaults to role `employee` — there's no
admin to promote-to before one exists, so the very first user on a fresh project
always needs manual promotion:

```sql
update employees set role = 'admin' where email = '<email>';
```

Same bootstrap gap FleetOps has for its first admin.

### Manually-seeded accounts need a manual `employees` row
Any Supabase Auth user created *outside* the `/api/auth/signup` route (direct
dashboard creation, an older/different signup implementation, or manual SQL)
will have no corresponding `employees` row. This causes `/api/users/me` to
return 500 (`PGRST116`, zero rows on `.single()`) until a row is inserted
manually:

```sql
insert into employees (id, employee_number, full_name, email, role, basic_salary, status)
values ('<auth.users.id>', 'EMP-XXXX', '<name>', '<email>', 'employee', 0, 'active');
```

Signups going through `/api/auth/signup` do NOT have this problem — that route
inserts the `employees` row correctly and propagates any insert failure as a
real error response. `dbErrorResponse()` maps `PGRST116` to a clean `404
NOT_FOUND`, so this case is at least handled gracefully rather than surfacing
as an opaque 500 — but the missing row itself still needs manual fixing if it
happens.