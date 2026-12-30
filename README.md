# PriyaNil shared dashboard (Supabase + static hosting)

## Setup
1. Create a Supabase project. In Authentication > Providers enable Email, and require email confirmation.
2. In SQL Editor run `schema.sql`.
3. Register the first account via the dashboard, confirm the email, then find its UUID under Authentication > Users.
4. In SQL Editor authorize that account: `insert into public.members(user_id) values ('UUID_HERE');`. Repeat for other approved users. Only authorized accounts can read/write data.
5. Put your Supabase Project URL and **publishable/anon key** in `config.js`. Never put the service-role secret in the frontend.
6. Host these files as a static site on Vercel (import this directory as a project; Framework Preset: Other; output directory: `.`), or test using a local HTTP server. Add your deployment URL to Supabase Authentication > URL Configuration.
7. In Supabase Database > Publications, enable realtime for `shared_state` if you want remote-change notifications. Without realtime, refresh to see another device's changes.
8. Enter or import financial data after first login. To migrate an existing browser's records, use its existing Excel/CSV export and import within the hosted app. Keep a backup.

## Important limitations
- This is an initial migration scaffold, not a completed deployment. The existing tracker relies heavily on localStorage and the scaffold syncs its finance data as one shared JSON snapshot.
- Concurrent edits can conflict: a version check prevents overwriting a newer save; users must refresh and re-enter conflicting changes. Test with two devices before relying on it.
- Browser storage is still used as a working cache. Clear cached data on shared devices after logout if necessary.
- Existing local password/recovery accounts are NOT migrated. Use Supabase email/password accounts.
- All approved users can see ALL data, including the Nilesh Personal section.
- Review all calculations, Excel imports, lock/unlock controls and bank totals in staging before production.
- Set up periodic database backups and restrict membership administration to the Supabase console.
