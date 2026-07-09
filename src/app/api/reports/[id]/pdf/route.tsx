import { NextResponse, type NextRequest } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { createClient } from "@/lib/supabase/server";
import { ReportPdfDocument } from "@/lib/pdf/report-document";
import type { Report } from "@/types/database";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("plan")
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();
  if (subscription?.plan !== "pro") {
    return NextResponse.json({ error: "PDF export is a Pro feature." }, { status: 403 });
  }

  const { data: report } = await supabase.from("reports").select("*").eq("id", id).single();
  if (!report) return NextResponse.json({ error: "Report not found." }, { status: 404 });

  const buffer = await renderToBuffer(<ReportPdfDocument report={report as Report} />);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="growthpilot-report-${id}.pdf"`,
    },
  });
}
