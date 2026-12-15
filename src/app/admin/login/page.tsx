import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { isConfigured } from "@/lib/supabase/server";
import { LoginForm } from "@/components/admin-controls";
export default async function Login() {
  if (await getAdmin()) redirect("/admin");
  return <LoginForm configured={isConfigured()} />;
}
