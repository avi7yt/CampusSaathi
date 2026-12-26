import { createHash, randomUUID } from "node:crypto";
import { isPhoto } from "../image";
import { maxProofBytes } from "../review-form";
import { createStudentClient } from "../supabase/server";

// Payment photos in the private "proofs" folder. Each student can use only the
// part named with their own user ID, and the database checks that.

const endings = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

async function proofFolder() {
  return (await createStudentClient()).storage.from("proofs");
}

/**
 * An address where the browser can put one photo. The photo goes straight to
 * Supabase, because our own server refuses big files. Null means this student
 * has added too many photos today.
 */
export async function createUpload(userId: string, type: string) {
  const ending = endings.get(type);
  if (!ending) throw new Error("This is not a photo type we take");

  const path = `${userId}/${randomUUID()}.${ending}`;
  const { data, error } = await (await proofFolder()).createSignedUploadUrl(path);
  if (error?.message.includes("row-level security")) return null;
  if (error) throw error;
  return { path, url: data.signedUrl };
}

/** The fingerprint of an uploaded photo, or null if it is not a real photo. */
export async function readFingerprint(path: string) {
  const { data, error } = await (await proofFolder()).download(path);
  if (error) throw error;

  const bytes = new Uint8Array(await data.arrayBuffer());
  if (bytes.length > maxProofBytes || !isPhoto(bytes)) return null;
  return createHash("sha256").update(bytes).digest("hex");
}

/** Deletes a photo that no review uses. */
export async function deleteProof(path: string) {
  // If this fails, the photo is only left over. It is still private.
  await (await proofFolder()).remove([path]);
}

/** Deletes every photo of this student. For deleting an account. */
export async function deleteAllProofs(userId: string) {
  const folder = await proofFolder();
  while (true) {
    const { data, error } = await folder.list(userId, { limit: 100 });
    if (error) throw error;
    if (data.length === 0) return;

    const paths = data.map(({ name }) => `${userId}/${name}`);
    const removed = await folder.remove(paths);
    if (removed.error) throw removed.error;
    // Stop instead of asking forever if nothing was deleted.
    if (removed.data.length === 0) throw new Error("Photos were not deleted");
  }
}
