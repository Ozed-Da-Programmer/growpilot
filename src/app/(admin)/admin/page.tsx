import { createAdminClient } from "@/lib/supabase/admin";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Admin Overview" };

export default async function AdminOverviewPage() {
  const admin = createAdminClient();

  const [{ count: userCount }, { count: proCount }, { count: reportCount }, { data: revenueRows }] =
    await Promise.all([
      admin.from("profiles").select("*", { count: "exact", head: true }),
      admin.from("subscriptions").select("*", { count: "exact", head: true }).eq("plan", "pro").eq("status", "active"),
      admin.from("reports").select("*", { count: "exact", head: true }),
      admin.from("payments").select("amount_usd").eq("status", "confirmed"),
    ]);

  const totalRevenue = (revenueRows ?? []).reduce((sum, p) => sum + Number(p.amount_usd), 0);

  const stats = [
    { label: "Total Users", value: userCount ?? 0 },
    { label: "Active Pro Subscribers", value: proCount ?? 0 },
    { label: "Reports Generated", value: reportCount ?? 0 },
    { label: "Total Revenue", value: `$${totalRevenue.toFixed(2)}` },
  ];

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => (
        <Card key={s.label}>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-500">{s.label}</CardTitle>
          </CardHeader>
          <p className="text-3xl font-bold">{s.value}</p>
        </Card>
      ))}
    </div>
  );
}
