"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Props {
  initialFullName: string;
  initialCompanyName: string;
  initialEmailNotifications: boolean;
}

export function SettingsForm({ initialFullName, initialCompanyName, initialEmailNotifications }: Props) {
  const [fullName, setFullName] = useState(initialFullName);
  const [companyName, setCompanyName] = useState(initialCompanyName);
  const [emailNotifications, setEmailNotifications] = useState(initialEmailNotifications);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase
      .from("profiles")
      .update({ full_name: fullName, company_name: companyName })
      .eq("id", user.id);
    await supabase
      .from("settings")
      .upsert({ user_id: user.id, email_notifications: emailNotifications });

    setSaving(false);
    setSaved(true);
  }

  return (
    <Card className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Full name</label>
        <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Company name</label>
        <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={emailNotifications}
          onChange={(e) => setEmailNotifications(e.target.checked)}
        />
        Email me when a report finishes generating
      </label>
      <Button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save changes"}
      </Button>
      {saved && <p className="text-sm text-brand-green">Saved.</p>}
    </Card>
  );
}
