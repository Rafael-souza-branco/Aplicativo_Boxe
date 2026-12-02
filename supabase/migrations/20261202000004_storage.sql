-- BOXING TRAINING — Migração 4: buckets e políticas do Supabase Storage.
-- Ambos os buckets são públicos para leitura por URL (imagens não sensíveis).
-- Escrita: content-images somente administrador; avatars somente na própria pasta {user_id}/.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('content-images', 'content-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars',        'avatars',        true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "content_images_admin_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'content-images' and (select public.is_admin()));
create policy "content_images_admin_update" on storage.objects for update to authenticated
  using (bucket_id = 'content-images' and (select public.is_admin()))
  with check (bucket_id = 'content-images' and (select public.is_admin()));
create policy "content_images_admin_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'content-images' and (select public.is_admin()));

create policy "avatars_own_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars_own_update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars_own_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
