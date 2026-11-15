-- Comment kind (free vs status-change) and soft delete with trail

create type public.comment_kind as enum (
  'livre',
  'mudanca_status'
);

create type public.comment_deleted_by as enum (
  'autor',
  'equipe'
);

alter table public.comments
  add column kind public.comment_kind not null default 'livre',
  add column deleted_at timestamptz,
  add column deleted_by public.comment_deleted_by;

alter table public.comments
  alter column body drop not null;

alter table public.comments
  drop constraint comments_body_length;

alter table public.comments
  add constraint comments_body_when_active check (
    (
      deleted_at is null
      and body is not null
      and char_length(btrim(body)) >= 1
      and char_length(body) <= 1000
    )
    or (
      deleted_at is not null
      and deleted_by is not null
      and body is null
    )
  );

alter table public.comments
  add constraint comments_deleted_pair check (
    (deleted_at is null and deleted_by is null)
    or (deleted_at is not null and deleted_by is not null)
  );

drop trigger if exists comments_refuse_update on public.comments;

create or replace function public.enforce_comment_soft_delete_only()
returns trigger
language plpgsql
as $$
begin
  -- Soft delete: active -> removed, clear body, set deleted_by; immutable identity fields.
  if old.deleted_at is null
    and new.deleted_at is not null
    and new.deleted_by is not null
    and new.body is null
    and new.occurrence_id is not distinct from old.occurrence_id
    and new.kind is not distinct from old.kind
    and new.author_type is not distinct from old.author_type
    and new.author_resident_id is not distinct from old.author_resident_id
    and new.author_staff_id is not distinct from old.author_staff_id
    and new.created_at is not distinct from old.created_at
  then
    return new;
  end if;

  raise exception 'Comentário publicado não pode ser editado nem apagado.'
    using errcode = 'P0001';
end;
$$;

create trigger comments_enforce_soft_delete_only
  before update on public.comments
  for each row
  execute function public.enforce_comment_soft_delete_only();

-- Hard delete remains forbidden (existing refuse_comment_mutation + comments_refuse_delete).
