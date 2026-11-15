-- Status change history

create table public.status_history (
  id uuid primary key default gen_random_uuid(),
  occurrence_id uuid not null references public.occurrences (id),
  status public.occurrence_status not null,
  actor_type public.actor_type not null,
  actor_resident_id uuid references public.residents (id),
  actor_staff_id uuid references public.staff (id),
  created_at timestamptz not null default now(),
  constraint status_history_actor_check check (
    (actor_type = 'resident' and actor_resident_id is not null and actor_staff_id is null)
    or (actor_type = 'staff' and actor_staff_id is not null and actor_resident_id is null)
  )
);

create index status_history_occurrence_id_created_at_idx
  on public.status_history (occurrence_id, created_at asc);

create or replace function public.refuse_status_history_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'Histórico de status não pode ser alterado.'
    using errcode = 'P0001';
end;
$$;

create trigger status_history_refuse_update
  before update on public.status_history
  for each row
  execute function public.refuse_status_history_mutation();

create trigger status_history_refuse_delete
  before delete on public.status_history
  for each row
  execute function public.refuse_status_history_mutation();
