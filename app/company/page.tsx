"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button, Field, Input, Panel, Tabs } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { errorText } from "@/lib/supabase/errors";
import { useSession } from "@/lib/supabase/use-session";

type Mode = "create" | "join";

/** First step after sign-up: create a company (you become its owner) or join one with its code. */
function CompanyForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("create");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    // The database function does the work: it checks the rules and sets role and approval itself.
    const supabase = createClient();
    const { error } =
      mode === "create"
        ? await supabase.rpc("create_company", { company_name: name })
        : await supabase.rpc("join_company", { code });
    if (error) {
      setError(errorText(error));
      setBusy(false);
      return;
    }
    // The app reads the profile again there; someone still waiting for approval is sent back here.
    router.replace("/dashboard");
  }

  return (
    <Panel>
      <Tabs
        tabs={[
          { id: "create", label: "Nova firma" },
          { id: "join", label: "Imam kod firme" },
        ]}
        value={mode}
        onChange={(m) => {
          setMode(m);
          setError("");
        }}
      />
      <form onSubmit={submit} className="grid gap-3 p-4">
        {mode === "create" ? (
          <Field label="Naziv firme" hint="Postaješ vlasnik i možeš dodati zaposlene.">
            <Input value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={120} required />
          </Field>
        ) : (
          <Field label="Kod firme" hint="Dobiješ ga od vlasnika. On poslije mora odobriti tvoj račun.">
            <Input value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" required />
          </Field>
        )}
        {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
        <Button type="submit" variant="primary" disabled={busy} className="mt-1 w-full">
          {busy ? "Sačekaj…" : mode === "create" ? "Napravi firmu" : "Pošalji zahtjev"}
        </Button>
      </form>
    </Panel>
  );
}

export default function CompanyPage() {
  const router = useRouter();
  const session = useSession();
  const done = session.state === "demo" || (session.state === "signed_in" && session.active);

  useEffect(() => {
    if (done) router.replace("/dashboard");
  }, [done, router]);

  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-xl font-semibold tracking-tight">Tvoja firma</h1>
        {session.state === "signed_in" && !session.active ? (
          session.companyId ? (
            <Panel className="grid gap-3 p-4 text-sm">
              <p>Tvoj račun čeka odobrenje vlasnika firme.</p>
              <p className="text-muted">Kad te odobri, ovdje se otvara aplikacija.</p>
              <Button variant="primary" onClick={() => window.location.reload()}>
                Provjeri ponovo
              </Button>
            </Panel>
          ) : (
            <CompanyForm />
          )
        ) : (
          <p className="text-center text-sm text-muted">Učitavanje…</p>
        )}
        <Button variant="ghost" onClick={signOut} className="mt-4 w-full">
          Odjavi se
        </Button>
      </div>
    </main>
  );
}
