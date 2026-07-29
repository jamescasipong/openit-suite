

import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

// Client-side Supabase client with anon key (limited privileges)
// This is safe to use in browser code
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});