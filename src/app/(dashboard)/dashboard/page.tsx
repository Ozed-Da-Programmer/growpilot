import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload as UploadIcon, FileText } from "lucide-react";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: subscription }, { data: reports }, { data: latestUpload }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("plan, status, current_period_end")
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle(),
    supabase
      .from("reports")
      .select("id, business_score, status, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("uploads")
      .select("file_name, status, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const latestScore = reports?.find((r) => r.business_score !== null)?.business_score ?? null;
  const plan = subscription?.plan ?? "free";

  return (
    <div className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Business Score</CardTitle>
          </CardHeader>
          {latestScore !== null ? (
            <p className="text-4xl font-bold text-brand-blue">{latestScore}</p>
          ) : (
            <p className="text-sm text-slate-500">Upload a CSV to get your first score.</p>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Subscription</CardTitle>
          </CardHeader>
          <Badge className={plan === "pro" ? "bg-brand-green/10 text-brand-green" : ""}>
            {plan === "pro" ? "Pro" : "Free"}
          </Badge>
          {plan !== "pro" && (
            <Link href="/billing" className="mt-3 block">
              <Button size="sm" variant="outline">
                Upgrade to Pro
              </Button>
            </Link>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Latest Upload</CardTitle>
          </CardHeader>
          {latestUpload ? (
            <div className="text-sm">
              <p className="font-medium">{latestUpload.file_name}</p>
              <p className="text-slate-500">{latestUpload.status}</p>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No uploads yet.</p>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Upload</CardTitle>
          </CardHeader>
          <Link href="/upload">
            <Button size="sm" className="w-full">
              <UploadIcon className="h-4 w-4" /> Upload CSV
            </Button>
          </Link>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Reports</CardTitle>
          <Link href="/reports" className="text-sm text-brand-blue">
            View all
          </Link>
        </CardHeader>
        {reports && reports.length > 0 ? (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {reports.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-3 text-sm">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-slate-400" />
                  <span>{new Date(r.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-3">
                  {r.business_score !== null && <span className="font-medium">{r.business_score}/100</span>}
                  <Badge>{r.status}</Badge>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">No reports yet — upload a CSV to generate one.</p>
        )}
      </Card>
    </div>
  );
}
