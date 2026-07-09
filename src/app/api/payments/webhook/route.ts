import { NextResponse, type NextRequest } from "next/server";
import { verifyWebhookSignature } from "@/lib/payments/nowpayments";
import { webhookPayloadSchema } from "@/lib/validation/schemas";
import { createAdminClient } from "@/lib/supabase/admin";

const CONFIRMED_STATUSES = new Set(["finished", "confirmed"]);
const FAILED_STATUSES = new Set(["failed", "expired", "refunded"]);

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-nowpayments-sig");

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  const parsed = webhookPayloadSchema.safeParse(JSON.parse(rawBody));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
  const payload = parsed.data;

  const admin = createAdminClient();

  // Duplicate-processing guard: if this payment_id was already recorded as
  // confirmed, acknowledge and exit — NOWPayments retries webhooks.
  const { data: existingPayment } = await admin
    .from("payments")
    .select("id, status, user_id")
    .eq("nowpayments_invoice_id", payload.order_id)
    .single();

  if (!existingPayment) {
    return NextResponse.json({ error: "Unknown invoice." }, { status: 404 });
  }
  if (existingPayment.status === "confirmed") {
    return NextResponse.json({ ok: true, alreadyProcessed: true });
  }

  const newStatus = CONFIRMED_STATUSES.has(payload.payment_status)
    ? "confirmed"
    : FAILED_STATUSES.has(payload.payment_status)
      ? "failed"
      : "pending";

  await admin
    .from("payments")
    .update({
      status: newStatus,
      nowpayments_payment_id: String(payload.payment_id),
      pay_currency: payload.pay_currency,
      webhook_verified: true,
      raw_webhook_payload: payload,
    })
    .eq("id", existingPayment.id);

  if (newStatus === "confirmed") {
    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    // Deactivate any existing active subscription, then create the new one —
    // keeps the "one active subscription per user" invariant from the schema intact.
    await admin
      .from("subscriptions")
      .update({ status: "expired" })
      .eq("user_id", existingPayment.user_id)
      .eq("status", "active");

    const { data: newSub } = await admin
      .from("subscriptions")
      .insert({
        user_id: existingPayment.user_id,
        plan: "pro",
        status: "active",
        current_period_start: new Date().toISOString(),
        current_period_end: periodEnd.toISOString(),
      })
      .select("id")
      .single();

    if (newSub) {
      await admin.from("payments").update({ subscription_id: newSub.id }).eq("id", existingPayment.id);
    }

    await admin.from("activity_logs").insert({
      user_id: existingPayment.user_id,
      action: "payment.confirmed",
      metadata: { payment_id: existingPayment.id },
    });
  }

  return NextResponse.json({ ok: true });
}
