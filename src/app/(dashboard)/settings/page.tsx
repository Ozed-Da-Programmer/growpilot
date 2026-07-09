import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/dashboard/settings-form";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile }, { data: settings }] = await Promise.all([
    supabase.from("profiles").select("full_name, company_name").eq("id", user.id).single(),
    supabase.from("settings").select("theme, email_notifications").eq("user_id", user.id).maybeSingle(),
  ]);

  return (
    <div className="max-w-lg">
      <h1 className="mb-6 text-2xl font-bold">Settings</h1>
      <SettingsForm
        initialFullName={profile?.full_name ?? ""}
        initialCompanyName={profile?.company_name ?? ""}
        initialEmailNotifications={settings?.email_notifications ?? true}
      />
    </div>
  );
}
