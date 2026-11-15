-- Private bucket for occurrence photos

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'occurrence-photos',
  'occurrence-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- Staff can read photos; uploads go through service role on the server
create policy occurrence_photos_staff_select
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'occurrence-photos'
    and public.is_active_staff()
  );
