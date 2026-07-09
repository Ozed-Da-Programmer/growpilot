import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const bodySchema = z.object({ is_active: z.boolean() });

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: requesterProfile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (requesterProfile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const admin = createAdminClient();
  await admin.from("profiles").update({ is_active: parsed.data.is_active }).eq("id", id);
  await admin.from("activity_logs").insert({
    user_id: user.id,
    action: parsed.data.is_active ? "admin.user_reactivated" : "admin.user_deactivated",
    metadata: { target_user_id: id },
  });

  return NextResponse.json({ ok: true });
}
