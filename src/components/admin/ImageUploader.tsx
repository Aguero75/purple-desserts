"use client";

import { useState } from "react";
import Image from "next/image";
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

  async function upload(file: File) {
    setError("");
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
  }

  return (
    <div className="space-y-2">
      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => event.target.files?.[0] && upload(event.target.files[0])} />
      <input id={name} name={name} type="hidden" value={url} readOnly />
      {url && <Image src={url} alt="Uploaded preview" width={128} height={128} className="h-32 w-32 rounded object-cover" />}
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
