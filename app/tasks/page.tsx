"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge, Button, EmptyState, Field, Input, Modal, PageHeader, Panel, Select, Table, Td, Th } from "@/components/ui";
import type { TaskPriority, TaskStatus } from "@/data/types";
import { taskPriorityLabels, taskPriorityTone, taskStatusLabels } from "@/lib/labels";
import { useAppStore } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export default function TasksPage() {
  const tasks = useAppStore((s) => s.tasks);
  const vehicles = useAppStore((s) => s.vehicles);
  const teamMembers = useAppStore((s) => s.teamMembers);
  const createTask = useAppStore((s) => s.createTask);
  const updateTaskStatus = useAppStore((s) => s.updateTaskStatus);
  const [filter, setFilter] = useState<"open" | "all">("open");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", vehicleId: "", assigneeId: "", priority: "medium" as TaskPriority, dueDate: "" });
  const [error, setError] = useState("");

  const rows = tasks
    .filter((t) => filter === "all" || t.status !== "completed")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const submit = () => {
    if (!form.title.trim()) return setError("Unesite naziv zadatka.");
    if (!form.assigneeId) return setError("Odaberite zaduženu osobu.");
    if (!form.dueDate) return setError("Odaberite rok.");
    createTask({
      title: form.title.trim(),
      vehicleId: form.vehicleId || undefined,
      assigneeId: form.assigneeId,
      priority: form.priority,
      dueDate: form.dueDate,
    });
    setForm({ title: "", vehicleId: "", assigneeId: "", priority: "medium", dueDate: "" });
    setError("");
    setOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Zadaci"
        description="Operativni zadaci vezani uz vozila i transport."
        actions={
          <>
            <Select value={filter} onChange={(e) => setFilter(e.target.value as "open" | "all")} aria-label="Prikaz zadataka" className="w-44">
              <option value="open">Samo otvoreni</option>
              <option value="all">Svi zadaci</option>
            </Select>
            <Button variant="primary" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              Novi zadatak
            </Button>
          </>
        }
      />
      <Panel>
        {rows.length === 0 ? (
          <EmptyState title="Nema zadataka" text="Kreirajte novi zadatak ili promijenite prikaz." />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Zadatak</Th>
                <Th>Vozilo</Th>
                <Th>Zadužen</Th>
                <Th>Rok</Th>
                <Th>Prioritet</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => {
                const v = vehicles.find((x) => x.id === t.vehicleId);
                return (
                  <tr key={t.id}>
                    <Td className={t.status === "completed" ? "text-muted line-through" : ""}>{t.title}</Td>
                    <Td>
                      {v ? (
                        <Link href={`/vehicles/${v.id}`} className="text-muted hover:text-accent-strong">
                          {v.brand} {v.model}
                        </Link>
                      ) : (
                        <span className="text-subtle">–</span>
                      )}
                    </Td>
                    <Td className="text-muted">{teamMembers.find((m) => m.id === t.assigneeId)?.name}</Td>
                    <Td>{formatDate(t.dueDate)}</Td>
                    <Td>
                      <Badge tone={taskPriorityTone[t.priority]}>{taskPriorityLabels[t.priority]}</Badge>
                    </Td>
                    <Td>
                      <Select
                        value={t.status}
                        onChange={(e) => updateTaskStatus(t.id, e.target.value as TaskStatus)}
                        aria-label={`Status zadatka ${t.title}`}
                        className="h-control-sm w-36 text-[13px]"
                      >
                        {Object.entries(taskStatusLabels).map(([k, l]) => (
                          <option key={k} value={k}>
                            {l}
                          </option>
                        ))}
                      </Select>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Panel>

      {open && (
        <Modal
          title="Novi zadatak"
          onClose={() => setOpen(false)}
          footer={
            <>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Odustani
              </Button>
              <Button variant="primary" onClick={submit}>
                Kreiraj zadatak
              </Button>
            </>
          }
        >
          <Field label="Naziv">
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="Vozilo (nije obavezno)">
            <Select value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}>
              <option value="">Bez vozila</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.brand} {v.model} {v.year}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Zadužena osoba">
              <Select value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}>
                <option value="">Odaberite</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Prioritet">
              <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}>
                {Object.entries(taskPriorityLabels).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Rok">
            <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          </Field>
          {error && (
            <p role="alert" className="text-[13px] text-danger">
              {error}
            </p>
          )}
        </Modal>
      )}
    </>
  );
}
