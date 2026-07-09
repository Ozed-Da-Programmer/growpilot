import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { createInvoice } from "@/lib/payments/nowpayments";
import { nowPaymentsConfig, appConfig } from "@/lib/config/env";
import { createInvoiceSchema } from "@/lib/validation/schemas";
import { rateLimit } from "@/lib/utils/rate-limit";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { allowed } = rateLimit(`invoice:${user.id}`);
  if (!allowed) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  const parsed = createInvoiceSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const orderId = `gp_${user.id}_${randomUUID()}`;

  const invoice = await createInvoice({
    orderId,
    amountUsd: appConfig.proPlanPriceUsd,
    description: "GrowthPilot AI — Pro Plan (monthly)",
  });

  await supabase.from("payments").insert({
    user_id: user.id,
    nowpayments_invoice_id: invoice.id,
    amount_usd: appConfig.proPlanPriceUsd,
    status: "pending",
    is_sandbox: nowPaymentsConfig.mode === "sandbox",
  });

  return NextResponse.json({ invoiceUrl: invoice.invoice_url });
}
