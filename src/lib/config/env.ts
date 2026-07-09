/**
 * Central environment configuration.
 *
 * The ENTIRE app reads config through this module — never process.env directly
 * in feature code. This is what lets us switch dev / testing / production via
 * a single APP_ENV variable with zero source changes.
 */

export type AppEnv = "development" | "testing" | "production";

function getAppEnv(): AppEnv {
  const raw = process.env.APP_ENV ?? "development";
  if (raw === "development" || raw === "testing" || raw === "production") {
    return raw;
  }
  throw new Error(
    `Invalid APP_ENV "${raw}". Must be one of: development, testing, production.`
  );
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const appEnv = getAppEnv();
export const isProduction = appEnv === "production";
export const isTesting = appEnv === "testing";
export const isDevelopment = appEnv === "development";

/**
 * NOWPayments credentials automatically resolve to sandbox in dev/testing
 * and live credentials in production. This is the ONLY place that decision
 * is made — payment code just calls nowPaymentsConfig and never checks
 * APP_ENV itself.
 */
export const nowPaymentsConfig = isProduction
  ? {
      apiKey: required("NOWPAYMENTS_LIVE_API_KEY"),
      ipnSecret: required("NOWPAYMENTS_LIVE_IPN_SECRET"),
      baseUrl: required("NOWPAYMENTS_LIVE_BASE_URL"),
      mode: "live" as const,
    }
  : {
      apiKey: required("NOWPAYMENTS_SANDBOX_API_KEY"),
      ipnSecret: required("NOWPAYMENTS_SANDBOX_IPN_SECRET"),
      baseUrl: required("NOWPAYMENTS_SANDBOX_BASE_URL"),
      mode: "sandbox" as const,
    };

export const supabaseConfig = {
  url: required("NEXT_PUBLIC_SUPABASE_URL"),
  anonKey: required("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  serviceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),
};

// Gemini API free tier: no credit card, no expiration (google ai studio).
// Free-tier usage may be used by Google to improve their models — see DEPLOYMENT.md.
export const geminiConfig = {
  apiKey: required("GEMINI_API_KEY"),
  model: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
};

export const appConfig = {
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  maxUploadSizeMb: Number(process.env.NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB ?? 10),
  freePlanMaxRows: Number(process.env.FREE_PLAN_MAX_ROWS ?? 250),
  proPlanPriceUsd: Number(process.env.PRO_PLAN_PRICE_USD ?? 9.99),
};

export const securityConfig = {
  sessionSecret: required("SESSION_SECRET"),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60000),
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 30),
};
