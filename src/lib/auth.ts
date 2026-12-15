import "server-only";
import { redirect } from "next/navigation";
import { authClient, isConfigured, serviceClient } from "./supabase/server";
export async function getAdmin() {
  if (!isConfigured()) return null;
  const auth = await authClient();
  const {
    data: { user },
    error,
  } = await auth.auth.getUser();
  if (error || !user) return null;
  const { data } = await serviceClient()
    .from("admin_members")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  return data ? user : null;
}
export async function requireAdmin() {
  const user = await getAdmin();
  if (!user) redirect("/admin/login");
  return user;
}
