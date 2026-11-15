-- Cross-table email uniqueness (Regra 8)

create table public.email_registry (
  email_normalized text primary key,
  owner_type public.email_owner_type not null,
  owner_id uuid not null,
  created_at timestamptz not null default now()
);

create index email_registry_owner_idx
  on public.email_registry (owner_type, owner_id);

create or replace function public.sync_resident_email_registry()
returns trigger
language plpgsql
as $$
declare
  normalized text;
  existing_owner public.email_owner_type;
begin
  if tg_op = 'DELETE' then
    delete from public.email_registry
    where owner_type = 'resident'
      and owner_id = old.id;
    return old;
  end if;

  normalized := lower(btrim(new.email));

  if tg_op = 'UPDATE' then
    delete from public.email_registry
    where owner_type = 'resident'
      and owner_id = old.id
      and email_normalized <> normalized;
  end if;

  select owner_type into existing_owner
  from public.email_registry
  where email_normalized = normalized
    and not (owner_type = 'resident' and owner_id = new.id);

  if found then
    if existing_owner = 'staff' then
      raise exception 'Este e-mail já pertence a um funcionário.'
        using errcode = 'P0001';
    else
      raise exception 'Já existe um morador com este e-mail.'
        using errcode = 'P0001';
    end if;
  end if;

  insert into public.email_registry (email_normalized, owner_type, owner_id)
  values (normalized, 'resident', new.id)
  on conflict (email_normalized) do update
    set owner_type = excluded.owner_type,
        owner_id = excluded.owner_id;

  return new;
end;
$$;

create or replace function public.sync_staff_email_registry()
returns trigger
language plpgsql
as $$
declare
  normalized text;
  existing_owner public.email_owner_type;
begin
  if tg_op = 'DELETE' then
    delete from public.email_registry
    where owner_type = 'staff'
      and owner_id = old.id;
    return old;
  end if;

  normalized := lower(btrim(new.email));

  if tg_op = 'UPDATE' then
    delete from public.email_registry
    where owner_type = 'staff'
      and owner_id = old.id
      and email_normalized <> normalized;
  end if;

  select owner_type into existing_owner
  from public.email_registry
  where email_normalized = normalized
    and not (owner_type = 'staff' and owner_id = new.id);

  if found then
    if existing_owner = 'resident' then
      raise exception 'Este e-mail já pertence a um morador.'
        using errcode = 'P0001';
    else
      raise exception 'Já existe um funcionário com este e-mail.'
        using errcode = 'P0001';
    end if;
  end if;

  insert into public.email_registry (email_normalized, owner_type, owner_id)
  values (normalized, 'staff', new.id)
  on conflict (email_normalized) do update
    set owner_type = excluded.owner_type,
        owner_id = excluded.owner_id;

  return new;
end;
$$;

create trigger residents_sync_email_registry
  after insert or update of email or delete on public.residents
  for each row
  execute function public.sync_resident_email_registry();

create trigger staff_sync_email_registry
  after insert or update of email or delete on public.staff
  for each row
  execute function public.sync_staff_email_registry();
