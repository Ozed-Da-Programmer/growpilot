import "server-only";
import { appConfig } from "@/lib/config/env";
import type { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export interface PlanCheckResult {
  allowed: boolean;
  reason?: string;
  plan: "free" | "pro";
  maxRows: number | null; // null = unlimited
}

/** Central place every upload/report code path checks before doing paid work. */
export async function checkPlanLimits(
  supabase: SupabaseServerClient,
  userId: string,
  rowCount: number
): Promise<PlanCheckResult> {
  const [{ data: subscription }, { data: profile }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("plan")
      .eq("user_id", userId)
      .eq("status", "active")
      .maybeSingle(),
    supabase.from("profiles").select("lifetime_report_used").eq("id", userId).single(),
  ]);

  const plan = subscription?.plan ?? "free";

  if (plan === "pro") {
    return { allowed: true, plan, maxRows: null };
  }

  if (profile?.lifetime_report_used) {
    return {
      allowed: false,
      reason: "Free plan includes one lifetime report. Upgrade to Pro for unlimited reports.",
      plan,
      maxRows: appConfig.freePlanMaxRows,
    };
  }

  if (rowCount > appConfig.freePlanMaxRows) {
    return {
      allowed: false,
      reason: `Free plan is limited to ${appConfig.freePlanMaxRows} rows. Upgrade to Pro for unlimited rows.`,
      plan,
      maxRows: appConfig.freePlanMaxRows,
    };
  }

  return { allowed: true, plan, maxRows: appConfig.freePlanMaxRows };
}
