import "server-only";
import crypto from "crypto";
import { nowPaymentsConfig, appConfig } from "@/lib/config/env";

export interface CreateInvoiceParams {
  orderId: string;
  amountUsd: number;
  description: string;
}

export interface NowPaymentsInvoice {
  id: string;
  invoice_url: string;
  order_id: string;
}

/**
 * All NOWPayments calls go through here. `nowPaymentsConfig` already resolved
 * to sandbox or live credentials based on APP_ENV — this code never checks
 * that itself, so there's exactly one place that decision is made.
 */
export async function createInvoice(params: CreateInvoiceParams): Promise<NowPaymentsInvoice> {
  const res = await fetch(`${nowPaymentsConfig.baseUrl}/invoice`, {
    method: "POST",
    headers: {
      "x-api-key": nowPaymentsConfig.apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      price_amount: params.amountUsd,
      price_currency: "usd",
      order_id: params.orderId,
      order_description: params.description,
      ipn_callback_url: `${appConfig.url}/api/payments/webhook`,
      success_url: `${appConfig.url}/billing?status=success`,
      cancel_url: `${appConfig.url}/billing?status=canceled`,
    }),
  });

  if (!res.ok) {
    throw new Error(`NOWPayments invoice creation failed: ${res.status}`);
  }

  return res.json();
}

/**
 * Verifies the IPN webhook signature per NOWPayments' HMAC-SHA512 scheme:
 * the payload is sorted by key, JSON-stringified, then HMAC'd with the IPN secret.
 * NEVER trust a webhook body without this check passing first.
 */
export function verifyWebhookSignature(rawBody: string, signatureHeader: string | null): boolean {
  if (!signatureHeader) return false;

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return false;
  }

  const sorted = Object.keys(payload)
    .sort()
    .reduce<Record<string, unknown>>((acc, key) => {
      acc[key] = payload[key];
      return acc;
    }, {});

  const computed = crypto
    .createHmac("sha512", nowPaymentsConfig.ipnSecret)
    .update(JSON.stringify(sorted))
    .digest("hex");

  return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(signatureHeader));
}
