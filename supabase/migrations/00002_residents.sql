-- Residents (moradores) — no password; portal login by email only

create table public.residents (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  unit text not null,
  phone text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint residents_full_name_length check (char_length(btrim(full_name)) >= 3 and char_length(full_name) <= 120),
  constraint residents_email_length check (char_length(email) <= 160),
  constraint residents_unit_length check (char_length(unit) >= 1 and char_length(unit) <= 80),
  constraint residents_phone_length check (char_length(phone) >= 1 and char_length(phone) <= 20)
);

create unique index residents_email_normalized_uidx
  on public.residents (lower(btrim(email)));

create index residents_full_name_idx on public.residents (full_name);
create index residents_is_active_idx on public.residents (is_active);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger residents_set_updated_at
  before update on public.residents
  for each row
  execute function public.set_updated_at();
