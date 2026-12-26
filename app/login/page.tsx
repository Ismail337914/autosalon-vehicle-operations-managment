"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Button, Field, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

type Mode = "login" | "signup";

/** Supabase error messages in Bosnian, for the cases a user can fix. */
function translate(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Pogrešan email ili lozinka.";
  if (m.includes("email not confirmed")) return "Email još nije potvrđen. Otvori link iz maila pa se prijavi.";
  if (m.includes("already registered")) return "Račun s tim emailom već postoji. Prijavi se.";
  if (m.includes("password")) return "Lozinka mora imati bar 8 znakova.";
  if (m.includes("rate limit")) return "Previše pokušaja. Sačekaj malo pa probaj ponovo.";
  return "Nešto nije uspjelo. Probaj ponovo.";
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(params.get("greska") === "potvrda" ? "Link za potvrdu nije važeći ili je istekao." : "");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");
    if (password.length < 8) {
      setError("Lozinka mora imati bar 8 znakova.");
      return;
    }
    setBusy(true);
    const supabase = createClient();
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) return setError(translate(error.message));
        router.replace("/dashboard");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) return setError(translate(error.message));
        if (data.session) {
          router.replace("/dashboard");
          router.refresh();
        } else {
          setNotice("Poslali smo ti mail. Otvori link u njemu da potvrdiš račun, pa se prijavi.");
          setMode("login");
        }
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center text-xl font-semibold tracking-tight">
          Auto<span className="text-accent-strong">Place</span>
        </div>
        <div className="overflow-hidden rounded-panel border border-line bg-panel">
          <div role="tablist" className="grid grid-cols-2 border-b border-line">
            {(["login", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => {
                  setMode(m);
                  setError("");
                }}
                className={cn(
                  "min-h-control border-b-2 text-sm font-medium transition-colors",
                  mode === m ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg",
                )}
              >
                {m === "login" ? "Prijava" : "Novi račun"}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="grid gap-3 p-4">
            {!supabaseConfigured && (
              <p className="text-[13px] text-warn">Baza nije podešena, pa prijava još ne radi.</p>
            )}
            {mode === "signup" && (
              <Field label="Ime i prezime">
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" required />
              </Field>
            )}
            <Field label="Email">
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </Field>
            <Field label="Lozinka" hint={mode === "signup" ? "Bar 8 znakova." : undefined}>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
              />
            </Field>
            {error && <p className="text-[13px] text-danger">{error}</p>}
            {notice && <p className="text-[13px] text-ok">{notice}</p>}
            <Button type="submit" variant="primary" disabled={busy || !supabaseConfigured} className="mt-1 w-full">
              {busy ? "Sačekaj…" : mode === "login" ? "Prijavi se" : "Napravi račun"}
            </Button>
            {mode === "signup" && (
              <p className="text-xs text-subtle">
                Prvi račun postaje vlasnik. Ostale račune vlasnik mora odobriti prije nego što vide podatke.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
