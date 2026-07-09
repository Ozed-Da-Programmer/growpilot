import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = { title: "Admin — Activity Logs" };

export default async function AdminLogsPage() {
  const admin = createAdminClient();
  const { data: logs } = await admin
    .from("activity_logs")
    .select("id, user_id, action, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Activity Logs</h1>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left dark:bg-slate-900">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">User ID</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {(logs ?? []).map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 font-mono text-xs">{l.action}</td>
                <td className="px-4 py-3 font-mono text-xs">{l.user_id ?? "system"}</td>
                <td className="px-4 py-3">{new Date(l.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
