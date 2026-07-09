import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseConfig } from "@/lib/config/env";

/**
 * Service-role client. BYPASSES Row Level Security.
 * Server-only (webhooks, admin routes, background jobs) — never import
 * this from a Client Component or expose the key to the browser.
 */
export function createAdminClient() {
  return createSupabaseClient(supabaseConfig.url, supabaseConfig.serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
