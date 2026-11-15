-- Occurrences (ocorrências)

create table public.occurrences (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category public.occurrence_category not null,
  location text not null,
  photo_path text,
  status public.occurrence_status not null default 'aberto',
  author_resident_id uuid not null references public.residents (id),
  opened_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint occurrences_title_length check (char_length(btrim(title)) >= 1 and char_length(title) <= 120),
  constraint occurrences_description_length check (char_length(btrim(description)) >= 1 and char_length(description) <= 2000),
  constraint occurrences_location_length check (char_length(btrim(location)) >= 1 and char_length(location) <= 120)
);

create index occurrences_opened_at_idx on public.occurrences (opened_at desc);
create index occurrences_status_idx on public.occurrences (status);
create index occurrences_category_idx on public.occurrences (category);
create index occurrences_author_resident_id_idx on public.occurrences (author_resident_id);
create index occurrences_status_category_idx on public.occurrences (status, category);

create trigger occurrences_set_updated_at
  before update on public.occurrences
  for each row
  execute function public.set_updated_at();

-- Only status may change after creation; content fields stay immutable
create or replace function public.enforce_occurrence_immutable_content()
returns trigger
language plpgsql
as $$
begin
  if new.title is distinct from old.title
     or new.description is distinct from old.description
     or new.category is distinct from old.category
     or new.location is distinct from old.location
     or new.photo_path is distinct from old.photo_path
     or new.author_resident_id is distinct from old.author_resident_id
     or new.opened_at is distinct from old.opened_at then
    raise exception 'Ocorrência publicada não pode ser editada.'
      using errcode = 'P0001';
  end if;

  if old.status in ('resolvido', 'cancelado')
     and new.status is distinct from old.status then
    raise exception 'Ocorrência encerrada não muda de status.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger occurrences_enforce_immutable_content
  before update on public.occurrences
  for each row
  execute function public.enforce_occurrence_immutable_content();
