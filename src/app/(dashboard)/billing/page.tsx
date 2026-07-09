import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UpgradeButton } from "@/components/dashboard/upgrade-button";

export const metadata = { title: "Billing" };

export default async function BillingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: subscription }, { data: payments }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("plan, status, current_period_end")
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle(),
    supabase
      .from("payments")
      .select("id, amount_usd, status, created_at, is_sandbox")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const isPro = subscription?.plan === "pro";

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Billing</h1>

      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
          <Badge className={isPro ? "bg-brand-green/10 text-brand-green" : ""}>
            {isPro ? "Pro" : "Free"}
          </Badge>
        </CardHeader>
        {isPro ? (
          <p className="text-sm text-slate-500">
            Renews {subscription?.current_period_end && new Date(subscription.current_period_end).toLocaleDateString()}
          </p>
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-500">
              Upgrade to unlock unlimited reports, the AI Growth Roadmap, and PDF export.
            </p>
            <UpgradeButton />
          </>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        {payments && payments.length > 0 ? (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                <span>{new Date(p.created_at).toLocaleDateString()}</span>
                <span>${p.amount_usd}</span>
                <Badge>{p.status}{p.is_sandbox ? " (sandbox)" : ""}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">No payments yet.</p>
        )}
      </Card>
    </div>
  );
}
