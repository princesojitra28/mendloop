import { createClient } from "@supabase/supabase-js";

// Server only. This key skips security rules, so never import this in a client component.
export const supabaseAdmin = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
