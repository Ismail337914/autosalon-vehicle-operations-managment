/** Public Supabase settings. Both are safe in the browser: access is enforced by Row Level Security. */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** False until both variables are set, so the app keeps working on demo data without a database. */
export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);
