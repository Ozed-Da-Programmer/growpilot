import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils/cn";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/subscriptions", label: "Subscriptions" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/logs", label: "Logs" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  // Server-side role check — this is the actual gate, not just hiding a nav link.
  if (profile?.role !== "admin") redirect("/dashboard");

  return (
    <div>
      <div className="mb-6 flex gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn("rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-900")}
          >
            {l.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  );
}
