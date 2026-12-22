-- Run once in the Supabase SQL Editor for this project.
-- Auth users are managed by Supabase Auth. Progress is private per user.
create table if not exists public.microquest_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (
    jsonb_typeof(data) = 'object' and octet_length(data::text) <= 500000
  ),
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table public.microquest_progress enable row level security;
revoke all on public.microquest_progress from public, anon, authenticated;
grant select, insert, update on public.microquest_progress to authenticated;

drop policy if exists "mq_read_own" on public.microquest_progress;
drop policy if exists "mq_insert_own" on public.microquest_progress;
drop policy if exists "mq_update_own" on public.microquest_progress;
create policy "mq_read_own" on public.microquest_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "mq_insert_own" on public.microquest_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "mq_update_own" on public.microquest_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Compare revisions so two devices cannot silently overwrite each other.
create or replace function public.save_microquest_progress(
  p_data jsonb, p_expected_revision bigint
) returns bigint
language plpgsql security invoker set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  new_revision bigint;
begin
  if uid is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_expected_revision = 0 then
    insert into public.microquest_progress(user_id, data, revision)
    values (uid, p_data, 1)
    on conflict (user_id) do nothing
    returning revision into new_revision;
  else
    update public.microquest_progress
       set data = p_data, revision = revision + 1, updated_at = now()
     where user_id = uid and revision = p_expected_revision
     returning revision into new_revision;
  end if;
  if new_revision is null then
    raise exception 'Progress changed on another device' using errcode = '40001';
  end if;
  return new_revision;
end;
$$;
revoke all on function public.save_microquest_progress(jsonb, bigint)
  from public, anon;
grant execute on function public.save_microquest_progress(jsonb, bigint)
  to authenticated;
