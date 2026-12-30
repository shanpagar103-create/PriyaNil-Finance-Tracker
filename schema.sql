create table public.members (user_id uuid primary key references auth.users(id) on delete cascade);
create table public.shared_state (id integer primary key default 1 check (id=1), data jsonb not null default '{}'::jsonb, version bigint not null default 0);
insert into public.shared_state(id) values(1) on conflict do nothing;
alter table public.members enable row level security;
alter table public.shared_state enable row level security;
create policy "members see own membership" on public.members for select to authenticated using (user_id=auth.uid());
create policy "members read shared data" on public.shared_state for select to authenticated using (exists(select 1 from public.members where user_id=auth.uid()));
create or replace function public.save_shared_snapshot(expected_version bigint,new_data jsonb) returns bigint language plpgsql security definer set search_path=public as $$
declare v bigint;
begin
 if auth.uid() is null or not exists(select 1 from public.members where user_id=auth.uid()) then raise exception 'Not authorized'; end if;
 update public.shared_state set data=new_data,version=version+1 where id=1 and version=expected_version returning version into v;
 if v is null then raise exception 'Version conflict: reload before editing'; end if;
 return v;
end $$;
revoke all on function public.save_shared_snapshot(bigint,jsonb) from public;
grant execute on function public.save_shared_snapshot(bigint,jsonb) to authenticated;
-- After first account is registered and email verified, find its UUID in Authentication > Users.
-- Run this in SQL editor, replacing the UUID. Never add public signup auto-approval.
-- insert into public.members(user_id) values ('YOUR_USER_UUID');
