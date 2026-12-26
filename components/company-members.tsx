"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge, Button, Panel, PanelBody, PanelHeader, Select, Table, Td, Th } from "@/components/ui";
import type { AppRole } from "@/data/types";
import { roleLabels } from "@/lib/labels";
import { createClient } from "@/lib/supabase/client";
import { errorText } from "@/lib/supabase/errors";

type Member = { id: string; full_name: string; role: AppRole; is_active: boolean };
type Company = { name: string; join_code: string };

/** Real members of the signed-in user's company. Only the owner can approve people and change roles (RLS checks it). */
export function CompanyMembers({ userId, isOwner }: { userId: string; isOwner: boolean }) {
  const [company, setCompany] = useState<Company | null>(null);
  const [members, setMembers] = useState<Member[] | null>(null);
  const [error, setError] = useState("");

  // No company filter here: the database returns only rows of the user's own company.
  const load = useCallback(async () => {
    const supabase = createClient();
    const [companyResult, membersResult] = await Promise.all([
      supabase.from("companies").select("name, join_code").maybeSingle(),
      supabase.from("profiles").select("id, full_name, role, is_active").order("is_active").order("full_name"),
    ]);
    const failed = companyResult.error ?? membersResult.error;
    if (failed) return setError(errorText(failed));
    setCompany(companyResult.data);
    setMembers(membersResult.data);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request, not during the effect
    load();
  }, [load]);

  async function change(id: string, values: { role?: AppRole; is_active?: boolean }) {
    setError("");
    const { data, error } = await createClient().from("profiles").update(values).eq("id", id).select("id");
    if (error) return setError(errorText(error));
    if (data.length === 0) return setError("Nemaš dozvolu za ovu izmjenu.");
    await load();
  }

  return (
    <Panel>
      <PanelHeader title={company?.name ?? "Firma"} description="Zaposleni, njihove uloge i pristup." />
      {isOwner && company && (
        <PanelBody className="border-b border-line text-sm">
          Kod za nove zaposlene: <strong className="font-mono tracking-wider select-all">{company.join_code}</strong>
          <p className="mt-1 text-[13px] text-muted">Zaposleni ga unese poslije registracije, a ti ga onda odobriš ovdje.</p>
        </PanelBody>
      )}
      {error && <p role="alert" className="px-4 py-3 text-[13px] text-danger">{error}</p>}
      {members === null ? (
        !error && <PanelBody className="text-sm text-muted">Učitavanje…</PanelBody>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Ime</Th>
              <Th>Uloga</Th>
              <Th>Pristup</Th>
              {isOwner && <Th align="right">Izmjena</Th>}
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              // The owner can't change their own row, so a company never ends up without an owner.
              const editable = isOwner && m.id !== userId;
              return (
                <tr key={m.id}>
                  <Td className="font-medium">{m.full_name || "Bez imena"}</Td>
                  <Td>
                    {editable ? (
                      <Select
                        aria-label={`Uloga: ${m.full_name}`}
                        value={m.role}
                        onChange={(e) => change(m.id, { role: e.target.value as AppRole })}
                        className="w-auto"
                      >
                        {Object.entries(roleLabels).map(([role, label]) => (
                          <option key={role} value={role}>
                            {label}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      roleLabels[m.role]
                    )}
                  </Td>
                  <Td>{m.is_active ? <Badge tone="ok">Aktivan</Badge> : <Badge tone="warn">Bez pristupa</Badge>}</Td>
                  {isOwner && (
                    <Td align="right">
                      {editable && (
                        <Button size="sm" variant={m.is_active ? "ghost" : "primary"} onClick={() => change(m.id, { is_active: !m.is_active })}>
                          {m.is_active ? "Isključi" : "Odobri"}
                        </Button>
                      )}
                    </Td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </Panel>
  );
}
