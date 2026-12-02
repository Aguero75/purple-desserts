"use server";

import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function createImageUploadUrl(fileName: string, fileType: string, fileSize?: number) {
  await requireAdmin();
  const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
  if (!allowed.has(fileType)) return { ok: false as const, error: "Unsupported file type" };
  if (fileSize != null && fileSize > 5 * 1024 * 1024) {
    return { ok: false as const, error: "File exceeds 5 MB" };
  }

  const extensionMap: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
  };
  const path = `uploads/${crypto.randomUUID()}.${extensionMap[fileType]}`;
  const { data, error } = await supabaseAdmin.storage
    .from("media")
    .createSignedUploadUrl(path);
  if (error || !data) return { ok: false as const, error: error?.message ?? "Upload URL failed" };

  return {
    ok: true as const,
    data: {
      ...data,
      path,
      publicUrl: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${path}`,
    },
  };
}

