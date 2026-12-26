"use client";

import { useEffect, useState } from "react";
import type { AppRole } from "@/data/types";
import { createClient } from "./client";
import { supabaseConfigured } from "./env";

export type SessionInfo =
  | { state: "demo" }
  | { state: "loading" }
  | { state: "signed_out" }
  | {
      state: "signed_in";
      userId: string;
      email: string;
      fullName: string;
      role: AppRole | null;
      /** Null until the user creates or joins a company. */
      companyId: string | null;
      /** False while the company's owner hasn't approved the account. */
      active: boolean;
    };

/** The signed-in user and their profile (role, company, active). "demo" when Supabase isn't configured. */
export function useSession(): SessionInfo {
  const [info, setInfo] = useState<SessionInfo>(supabaseConfigured ? { state: "loading" } : { state: "demo" });

  useEffect(() => {
    if (!supabaseConfigured) return;
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) {
        if (!cancelled) setInfo({ state: "signed_out" });
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role, is_active, company_id")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled) return;
      setInfo({
        state: "signed_in",
        userId: user.id,
        email: user.email ?? "",
        fullName: profile?.full_name ?? "",
        role: profile?.role ?? null,
        companyId: profile?.company_id ?? null,
        active: profile?.is_active ?? false,
      });
    }

    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  return info;
}
