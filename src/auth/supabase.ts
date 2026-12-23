import { createClient } from "@supabase/supabase-js";
import { readSupabaseConfiguration } from "./supabaseConfig";
import type { Database } from "../data/database.types";

const configuration = readSupabaseConfiguration({
  url: import.meta.env.VITE_SUPABASE_URL,
  publishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
});

export const supabaseConfiguration = configuration;
export const supabase =
  configuration.status === "configured"
    ? createClient<Database>(configuration.url, configuration.publishableKey, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
        },
      })
    : null;
