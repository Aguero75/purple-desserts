"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { limiters, getClientIp } from "@/lib/ratelimit";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function signInWithPassword(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return;
  }

  const requestHeaders = await headers();
  const ip = getClientIp(requestHeaders);
  const limited = await limiters.login.limit(`${ip}:${parsed.data.email.toLowerCase()}`);
  if (!limited.success) {
    return;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user || data.user.id !== process.env.ADMIN_USER_ID) {
    return;
  }
  redirect("/admin/dashboard");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
