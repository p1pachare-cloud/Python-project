import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getPublicSupabaseEnv } from "./env.ts";
import type { Database } from "./types.ts";

if (typeof window !== "undefined") {
  throw new Error(
    "[PyQuest Security] src/lib/supabase/admin.ts is server-only and cannot be imported in a browser context."
  );
}

/**
 * Creates a server-only Supabase admin client using SUPABASE_SERVICE_ROLE_KEY.
 * Returns null if the service role key is not configured.
 *
 * SECURITY: Never import or call this module from client components.
 */
export function createAdminClient(): SupabaseClient<Database> | null {
  if (typeof window !== "undefined") {
    throw new Error(
      "[PyQuest Security] createAdminClient() cannot be called in a browser context."
    );
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceRoleKey) {
    return null;
  }

  const { NEXT_PUBLIC_SUPABASE_URL } = getPublicSupabaseEnv();
  return createClient<Database>(NEXT_PUBLIC_SUPABASE_URL, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

