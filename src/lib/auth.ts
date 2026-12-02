import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabase/server";

export async function getAdminOrNull() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  if (data.user.id !== process.env.ADMIN_USER_ID) return null;
  return data.user;
}

export async function requireAdmin() {
  const user = await getAdminOrNull();
  if (!user) redirect("/admin/login");
  return user;
}
