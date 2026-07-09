import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateUploadFile } from "@/lib/validation/file-validation";
import { parseCsv } from "@/lib/utils/csv";
import { checkPlanLimits } from "@/lib/plan/limits";
import { rateLimit } from "@/lib/utils/rate-limit";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { allowed } = rateLimit(`upload:${user.id}`);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const validation = validateUploadFile({ name: file.name, type: file.type, size: file.size });
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const text = await file.text();
  const { columns, rows } = parseCsv(text);

  if (rows.length === 0 || columns.length === 0) {
    return NextResponse.json({ error: "CSV appears to be empty or malformed." }, { status: 400 });
  }

  const planCheck = await checkPlanLimits(supabase, user.id, rows.length);
  if (!planCheck.allowed) {
    return NextResponse.json({ error: planCheck.reason, upgradeRequired: true }, { status: 403 });
  }

  // Store the raw file in Supabase Storage (private bucket, path scoped to user).
  const storagePath = `${user.id}/${Date.now()}-${file.name}`;
  const admin = createAdminClient();
  const { error: storageError } = await admin.storage.from("uploads").upload(storagePath, file, {
    contentType: file.type || "text/csv",
  });
  if (storageError) {
    return NextResponse.json({ error: "Failed to store file." }, { status: 500 });
  }

  const { data: upload, error: insertError } = await supabase
    .from("uploads")
    .insert({
      user_id: user.id,
      file_name: file.name,
      storage_path: storagePath,
      mime_type: file.type || "text/csv",
      file_size_bytes: file.size,
      row_count: rows.length,
      status: "completed",
    })
    .select("id")
    .single();

  if (insertError || !upload) {
    return NextResponse.json({ error: "Failed to record upload." }, { status: 500 });
  }

  await admin.from("activity_logs").insert({
    user_id: user.id,
    action: "upload.created",
    metadata: { upload_id: upload.id, row_count: rows.length },
  });

  return NextResponse.json({ uploadId: upload.id, rowCount: rows.length, columns });
}
