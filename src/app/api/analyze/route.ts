import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { parseCsv } from "@/lib/utils/csv";
import { analyzeCsvData } from "@/lib/ai/analyze";
import { checkPlanLimits } from "@/lib/plan/limits";
import { rateLimit } from "@/lib/utils/rate-limit";
import { z } from "zod";

const bodySchema = z.object({ uploadId: z.string().uuid() });

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { allowed } = rateLimit(`analyze:${user.id}`);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
  }

  const parsedBody = bodySchema.safeParse(await request.json());
  if (!parsedBody.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const { uploadId } = parsedBody.data;

  const { data: upload } = await supabase
    .from("uploads")
    .select("id, storage_path, row_count, user_id")
    .eq("id", uploadId)
    .eq("user_id", user.id) // RLS also enforces this — defense in depth
    .single();

  if (!upload) return NextResponse.json({ error: "Upload not found." }, { status: 404 });

  const planCheck = await checkPlanLimits(supabase, user.id, upload.row_count ?? 0);
  if (!planCheck.allowed) {
    return NextResponse.json({ error: planCheck.reason, upgradeRequired: true }, { status: 403 });
  }

  const admin = createAdminClient();

  const { data: reportRow, error: reportInsertError } = await supabase
    .from("reports")
    .insert({ user_id: user.id, upload_id: upload.id, status: "generating" })
    .select("id")
    .single();
  if (reportInsertError || !reportRow) {
    return NextResponse.json({ error: "Failed to start report." }, { status: 500 });
  }

  try {
    const { data: fileBlob, error: downloadError } = await admin.storage
      .from("uploads")
      .download(upload.storage_path);
    if (downloadError || !fileBlob) throw new Error("Could not read uploaded file.");

    const text = await fileBlob.text();
    const { columns, rows } = parseCsv(text);

    const analysis = await analyzeCsvData(rows, columns);

    await supabase
      .from("reports")
      .update({
        status: "completed",
        business_score: analysis.business_score,
        score_breakdown: analysis.score_breakdown,
        executive_summary: analysis.executive_summary,
        revenue_summary: analysis.revenue_summary,
        customer_summary: analysis.customer_summary,
        trend_analysis: analysis.trend_analysis,
        recommendations: analysis.recommendations,
        chart_data: analysis.chart_data,
        completed_at: new Date().toISOString(),
      })
      .eq("id", reportRow.id);

    // Free plan: consume the one lifetime report only after a successful generation.
    if (planCheck.plan === "free") {
      await supabase.from("profiles").update({ lifetime_report_used: true }).eq("id", user.id);
    }

    await admin.from("activity_logs").insert({
      user_id: user.id,
      action: "report.completed",
      metadata: { report_id: reportRow.id, business_score: analysis.business_score },
    });

    return NextResponse.json({ reportId: reportRow.id });
  } catch (err) {
    await supabase
      .from("reports")
      .update({ status: "failed", error_message: "AI analysis failed. Please try again." })
      .eq("id", reportRow.id);
    return NextResponse.json({ error: "Analysis failed. Please try again." }, { status: 500 });
  }
}
