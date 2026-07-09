import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, is_active")
    .eq("id", user.id)
    .single();

  if (profile && !profile.is_active) redirect("/login?deactivated=1");

  return (
    <div className="flex min-h-screen">
      <Sidebar isAdmin={profile?.role === "admin"} />
      <div className="flex-1">
        <Topbar userName={profile?.full_name ?? user.email ?? "Account"} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
