import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Intended to run on a Vercel Cron schedule (e.g. hourly). Downgrades any
 * subscription whose current_period_end has passed and wasn't renewed.
 * Protect with a CRON_SECRET so this can't be triggered by anyone else.
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();

  const { data: expired } = await admin
    .from("subscriptions")
    .update({ status: "expired" })
    .eq("status", "active")
    .lt("current_period_end", new Date().toISOString())
    .select("id, user_id");

  if (expired && expired.length > 0) {
    await admin.from("activity_logs").insert(
      expired.map((s) => ({
        user_id: s.user_id,
        action: "subscription.auto_downgraded",
        metadata: { subscription_id: s.id },
      }))
    );
  }

  return NextResponse.json({ downgraded: expired?.length ?? 0 });
}
