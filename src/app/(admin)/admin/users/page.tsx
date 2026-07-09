import { createAdminClient } from "@/lib/supabase/admin";
import { UsersTable } from "@/components/admin/users-table";

export const metadata = { title: "Admin — Users" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const admin = createAdminClient();

  let query = admin
    .from("profiles")
    .select("id, full_name, company_name, role, is_active, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (q) {
    query = query.or(`full_name.ilike.%${q}%,company_name.ilike.%${q}%`);
  }

  const { data: users } = await query;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Users</h1>
      <UsersTable users={users ?? []} initialQuery={q ?? ""} />
    </div>
  );
}
