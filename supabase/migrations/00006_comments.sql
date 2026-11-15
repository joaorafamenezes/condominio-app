-- Comments on occurrences

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  occurrence_id uuid not null references public.occurrences (id),
  body text not null,
  author_type public.actor_type not null,
  author_resident_id uuid references public.residents (id),
  author_staff_id uuid references public.staff (id),
  created_at timestamptz not null default now(),
  constraint comments_body_length check (char_length(btrim(body)) >= 1 and char_length(body) <= 1000),
  constraint comments_author_check check (
    (author_type = 'resident' and author_resident_id is not null and author_staff_id is null)
    or (author_type = 'staff' and author_staff_id is not null and author_resident_id is null)
  )
);

create index comments_occurrence_id_created_at_idx
  on public.comments (occurrence_id, created_at asc);

create or replace function public.enforce_comment_on_open_occurrence()
returns trigger
language plpgsql
as $$
declare
  current_status public.occurrence_status;
begin
  select status into current_status
  from public.occurrences
  where id = new.occurrence_id;

  if current_status is null then
    raise exception 'Ocorrência não encontrada.'
      using errcode = 'P0001';
  end if;

  if current_status in ('resolvido', 'cancelado') then
    raise exception 'Ocorrência encerrada não recebe comentários.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger comments_enforce_open_occurrence
  before insert on public.comments
  for each row
  execute function public.enforce_comment_on_open_occurrence();

-- Comments are immutable (no update/delete via trigger on update)
create or replace function public.refuse_comment_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'Comentário publicado não pode ser editado nem apagado.'
    using errcode = 'P0001';
end;
$$;

create trigger comments_refuse_update
  before update on public.comments
  for each row
  execute function public.refuse_comment_mutation();

create trigger comments_refuse_delete
  before delete on public.comments
  for each row
  execute function public.refuse_comment_mutation();
