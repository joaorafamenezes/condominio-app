-- Staff (funcionários) — password lives in auth.users

create table public.staff (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint staff_full_name_length check (char_length(btrim(full_name)) >= 3 and char_length(full_name) <= 120),
  constraint staff_email_length check (char_length(email) <= 160)
);

create unique index staff_email_normalized_uidx
  on public.staff (lower(btrim(email)));

create index staff_full_name_idx on public.staff (full_name);
create index staff_is_active_idx on public.staff (is_active);
create index staff_auth_user_id_idx on public.staff (auth_user_id);

create trigger staff_set_updated_at
  before update on public.staff
  for each row
  execute function public.set_updated_at();

-- Refuse deactivating the last active staff member (Regra 6)
create or replace function public.enforce_at_least_one_active_staff()
returns trigger
language plpgsql
as $$
declare
  active_count integer;
begin
  if tg_op = 'UPDATE'
     and old.is_active = true
     and new.is_active = false then
    select count(*)::integer into active_count
    from public.staff
    where is_active = true
      and id <> old.id;

    if active_count = 0 then
      raise exception 'É preciso manter pelo menos um funcionário ativo.'
        using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

create trigger staff_enforce_last_active
  before update on public.staff
  for each row
  execute function public.enforce_at_least_one_active_staff();
