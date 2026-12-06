"use server";

import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

const MEDIA_BUCKET = "media";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

async function ensureMediaBucket() {
  const { error: bucketError } = await supabaseAdmin.storage.getBucket(MEDIA_BUCKET);
  if (!bucketError) return null;

  if (bucketError.status !== 404 && bucketError.statusCode !== "404") {
    return bucketError.message;
  }

  const { error: createError } = await supabaseAdmin.storage.createBucket(
    MEDIA_BUCKET,
    {
      public: true,
      fileSizeLimit: MAX_IMAGE_SIZE,
      allowedMimeTypes: ALLOWED_IMAGE_TYPES,
    },
  );
  if (
    createError &&
    createError.status !== 409 &&
    createError.statusCode !== "409"
  ) {
    return createError.message;
  }

  return null;
}

export async function createImageUploadUrl(fileName: string, fileType: string, fileSize?: number) {
  await requireAdmin();
  if (!ALLOWED_IMAGE_TYPES.includes(fileType)) return { ok: false as const, error: "Unsupported file type" };
  if (fileSize != null && fileSize > MAX_IMAGE_SIZE) {
    return { ok: false as const, error: "File exceeds 5 MB" };
  }

  const bucketError = await ensureMediaBucket();
  if (bucketError) {
    return { ok: false as const, error: `Image storage setup failed: ${bucketError}` };
  }

  const extensionMap: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
  };
  const path = `uploads/${crypto.randomUUID()}.${extensionMap[fileType]}`;
  const { data, error } = await supabaseAdmin.storage
    .from(MEDIA_BUCKET)
    .createSignedUploadUrl(path);
  if (error || !data) return { ok: false as const, error: error?.message ?? "Upload URL failed" };

  return {
    ok: true as const,
    data: {
      ...data,
      path,
      publicUrl: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/${path}`,
    },
  };
}

