-- RLS: staff authenticated role can read/write operational data.
-- Resident portal uses service role on the server after cookie validation.

alter table public.residents enable row level security;
alter table public.staff enable row level security;
alter table public.email_registry enable row level security;
alter table public.occurrences enable row level security;
alter table public.comments enable row level security;
alter table public.status_history enable row level security;

create or replace function public.is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.staff s
    where s.auth_user_id = auth.uid()
      and s.is_active = true
  );
$$;

-- Residents
create policy residents_staff_select on public.residents
  for select to authenticated
  using (public.is_active_staff());

create policy residents_staff_insert on public.residents
  for insert to authenticated
  with check (public.is_active_staff());

create policy residents_staff_update on public.residents
  for update to authenticated
  using (public.is_active_staff())
  with check (public.is_active_staff());

-- Staff
create policy staff_staff_select on public.staff
  for select to authenticated
  using (public.is_active_staff());

create policy staff_staff_insert on public.staff
  for insert to authenticated
  with check (public.is_active_staff());

create policy staff_staff_update on public.staff
  for update to authenticated
  using (public.is_active_staff())
  with check (public.is_active_staff());

-- Email registry (read for conflict checks; writes via triggers)
create policy email_registry_staff_select on public.email_registry
  for select to authenticated
  using (public.is_active_staff());

-- Occurrences
create policy occurrences_staff_select on public.occurrences
  for select to authenticated
  using (public.is_active_staff());

create policy occurrences_staff_update on public.occurrences
  for update to authenticated
  using (public.is_active_staff())
  with check (public.is_active_staff());

-- Comments
create policy comments_staff_select on public.comments
  for select to authenticated
  using (public.is_active_staff());

create policy comments_staff_insert on public.comments
  for insert to authenticated
  with check (public.is_active_staff());

-- Status history
create policy status_history_staff_select on public.status_history
  for select to authenticated
  using (public.is_active_staff());

create policy status_history_staff_insert on public.status_history
  for insert to authenticated
  with check (public.is_active_staff());
