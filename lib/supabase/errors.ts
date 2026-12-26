import type { PostgrestError } from "@supabase/supabase-js";

/** Our own database functions raise messages in Bosnian (code P0001). Anything else gets a general text. */
export function errorText(error: PostgrestError) {
  return error.code === "P0001" ? error.message : "Nešto nije uspjelo. Provjeri internet pa probaj ponovo.";
}
