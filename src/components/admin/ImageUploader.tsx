"use client";

import type { ChangeEvent } from "react";
import { useState } from "react";
import Image from "next/image";
import { LogoLoader } from "@/components/LogoLoader";
import { createImageUploadUrl } from "@/actions/uploads";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function ImageUploader({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue?: string;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  async function upload(file: File) {
    setError("");
    setUploading(true);
    try {
      const result = await createImageUploadUrl(file.name, file.type, file.size);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const supabase = createSupabaseBrowserClient();
      const { error: uploadError } = await supabase.storage
        .from("media")
        .uploadToSignedUrl(result.data.path, result.data.token, file);
      if (uploadError) {
        setError(uploadError.message);
        return;
      }
      setUrl(result.data.publicUrl);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed. Please try again.",
      );
    } finally {
      setUploading(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (file) void upload(file);
  }

  return (
    <div className="space-y-2">
      <input
        id={`${name}-file`}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleFileChange}
        disabled={uploading}
      />
      <input id={name} name={name} type="hidden" value={url} readOnly />
      {url && (
        <Image
          src={url}
          alt="Uploaded preview"
          width={128}
          height={128}
          unoptimized
          className="h-32 w-32 rounded object-cover"
        />
      )}
      {uploading && <LogoLoader label="Uploading image" size="sm" />}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
