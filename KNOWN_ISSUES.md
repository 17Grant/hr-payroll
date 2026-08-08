# Known Issues / Bootstrap Gaps

## Manually-seeded accounts need a manual `employees` row
Any Supabase Auth user created *outside* the `/api/auth/signup` route (direct
dashboard creation, an older/different signup implementation, or manual SQL)
will have no corresponding `employees` row. This causes `/api/users/me` to
return 500 (`PGRST116`, zero rows on `.single()`) until a row is inserted
manually:

```sql
insert into employees (id, employee_number, full_name, email, role, basic_salary, status)
values ('<auth.users.id>', 'EMP-XXXX', '<name>', '<email>', 'employee', 0, 'active');
```

This is the same bootstrap gap FleetOps has for its first admin — there's no
admin to promote-to before one exists, so the very first user on a fresh
project always needs manual seeding.

Signups going through `/api/auth/signup` do NOT have this problem — that
route inserts the `employees` row correctly and propagates any insert
failure as a real error response.

`dbErrorResponse()` maps `PGRST116` to a clean `404 NOT_FOUND` (see
`lib/api-helpers.ts`), so this case is at least handled gracefully rather
than surfacing as an opaque 500 going forward — but the missing row itself
still needs manual fixing if it happens.
