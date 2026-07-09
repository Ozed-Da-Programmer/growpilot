-- =============================================================================
-- Storage bucket for uploaded CSVs — private, RLS-scoped to owner.
-- =============================================================================

insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', false)
on conflict (id) do nothing;

-- Users can only read/write objects under a path prefixed with their own user id
-- (uploads are stored as `${user_id}/${filename}` — enforced in the upload API route).
create policy "uploads_select_own"
  on storage.objects for select
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "uploads_insert_own"
  on storage.objects for insert
  with check (bucket_id = 'uploads' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "uploads_delete_own"
  on storage.objects for delete
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = auth.uid()::text);

-- Note: the app's server-side routes use the service-role client (admin.ts),
-- which bypasses these policies entirely — they exist as a second line of
-- defense in case a client ever talks to Storage directly.
