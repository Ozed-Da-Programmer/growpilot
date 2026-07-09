import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LockedOverlay } from "@/components/reports/locked-overlay";

export const metadata = { title: "Reports" };

export default async function ReportsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("plan")
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();
  const isPro = subscription?.plan === "pro";

  const { data: reports } = await supabase
    .from("reports")
    .select("id, business_score, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const list = (
    <div className="space-y-3">
      {(reports ?? []).map((r) => (
        <Link key={r.id} href={`/reports/${r.id}`}>
          <Card className="flex items-center justify-between transition-shadow hover:shadow-md">
            <div>
              <p className="font-medium">{new Date(r.created_at).toLocaleDateString()}</p>
              <p className="text-xs text-slate-500">{new Date(r.created_at).toLocaleTimeString()}</p>
            </div>
            <div className="flex items-center gap-3">
              {r.business_score !== null && <span className="font-semibold">{r.business_score}/100</span>}
              <Badge>{r.status}</Badge>
            </div>
          </Card>
        </Link>
      ))}
      {(!reports || reports.length === 0) && (
        <p className="text-sm text-slate-500">No reports yet.</p>
      )}
    </div>
  );

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Report History</h1>
      {isPro || (reports && reports.length <= 1) ? list : <LockedOverlay>{list}</LockedOverlay>}
    </div>
  );
}
