import { createAdminClient } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Admin — Subscriptions" };

export default async function AdminSubscriptionsPage() {
  const admin = createAdminClient();
  const { data: subs } = await admin
    .from("subscriptions")
    .select("id, user_id, plan, status, current_period_end, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Subscriptions</h1>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left dark:bg-slate-900">
            <tr>
              <th className="px-4 py-3">User ID</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Renews / Ended</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {(subs ?? []).map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-mono text-xs">{s.user_id}</td>
                <td className="px-4 py-3">{s.plan}</td>
                <td className="px-4 py-3">
                  <Badge>{s.status}</Badge>
                </td>
                <td className="px-4 py-3">
                  {s.current_period_end ? new Date(s.current_period_end).toLocaleDateString() : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
