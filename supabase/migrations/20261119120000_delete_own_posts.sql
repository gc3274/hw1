-- Let people delete their own posts from the dashboard
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this
-- whole file -> Run, with the role picker on "postgres". Safe to run more
-- than once. Run it after 20261106120000_prompt_pieces_active_chains.sql.
--
-- Until now images_delete_own only matched photos with no captions, because
-- the only delete was rolling back a failed generation. Now the owner can
-- delete any of their own posts. Deleting the row:
--   * cascades to its captions, and from them to their votes (the vote tally
--     trigger already handles a caption that's gone mid-cascade)
--   * sets generation_requests.image_id to null, so the admin logs keep the run
-- The photo file is removed afterwards by the app. post_images_delete_own
-- already allows that once no images row points at the file, so it is
-- unchanged.
--
-- Deploys from before this file keep working: their rollback deletes still
-- match, since the new policy is looser than the old one.

drop policy if exists images_delete_own on public.images;
create policy images_delete_own on public.images
  for delete to authenticated
  using ((select auth.uid()) = user_id);
