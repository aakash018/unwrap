-- Songs for gifts (the Song element, founder 3 Dec 2026). A song is too big to
-- keep inside a draft like the photos, so it goes to Storage and the draft
-- keeps its address.
--
-- The `songs` bucket: anyone can play a song (the gift's link is public), only
-- its owner can add one, into a folder named after them; the browser uploads
-- it itself, through a one-time link the server makes (app/projects/songs.ts).
-- Up to 15 MB, sound files only.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'songs',
  'songs',
  true,
  15728640,
  array['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/webm']
)
on conflict (id) do nothing;

create policy "Songs go in their owner's folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'songs' and (storage.foldername(name))[1] = (select auth.uid())::text);
