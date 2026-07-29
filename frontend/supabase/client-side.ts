import { createClient } from "@supabase/supabase-js";

// Client-side Supabase client - uses anon key (limited privileges)
// This is safe to use in browser code
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    }
  }
);
