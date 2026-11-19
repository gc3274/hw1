"use server";

import { revalidatePath } from "next/cache";
import { isUuid } from "@/lib/captions";
import { requireUser } from "@/lib/dal";
import { removeImageFile } from "@/lib/images";
import { createClient } from "@/lib/supabase/server";

const DELETE_FAILED = "Couldn't delete that post. Please try again.";

// Deletes one of the user's own posts: the row (its roasts and their votes
// cascade), then the photo file
export async function deletePost(
  imageId: unknown,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await requireUser();
  if (!isUuid(imageId)) return { ok: false, error: DELETE_FAILED };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("images")
    .delete()
    .eq("id", imageId)
    .eq("user_id", user.id)
    .select("image_path");

  if (error) {
    console.error("Post delete failed:", error.message);
    return { ok: false, error: DELETE_FAILED };
  }
  // Nothing matched: not this user's post, already gone, or the delete
  // policy hasn't been widened yet (20261119120000_delete_own_posts.sql)
  const row = (data as { image_path: string }[] | null)?.[0];
  if (!row) return { ok: false, error: DELETE_FAILED };

  await removeImageFile(supabase, row.image_path);
  revalidatePath("/", "layout");
  return { ok: true };
}
