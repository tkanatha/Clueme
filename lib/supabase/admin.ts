import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

// Service-role Supabase client. Bypasses Row Level Security, so it must ONLY
// ever be used in trusted server-side code (Server Actions, Route Handlers) —
// never in the browser. Used by the ingestion pipeline to write manual_chunks
// before any RLS policies exist (policies arrive in Milestone 4).
export function createAdminClient() {
  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
