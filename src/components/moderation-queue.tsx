"use client";

import { useMemo, useRef, useState } from "react";

import { StatusText, toneText } from "@/components/report-row";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { QUEUE, STATUS, type QueueItem, type ReportStatus } from "@/lib/data";
import { cn } from "@/lib/utils";

type Item = QueueItem & { hidden: boolean };
type TabId = "todo" | "contested" | "all";

const TABS: { id: TabId; label: string; test: (i: Item) => boolean }[] = [
  { id: "todo", label: "À traiter", test: (i) => i.status === "PENDING" || i.status === "NEEDS_INFO" },
  { id: "contested", label: "Contestations", test: (i) => i.status === "CONTESTED" },
  { id: "all", label: "Tous", test: () => true },
];

const NOTE_HELP = "Obligatoire pour un rejet, facultative sinon.";

function stamp() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ModerationQueue() {
  const [items, setItems] = useState<Item[]>(() => QUEUE.map((q) => ({ ...q, hidden: false, log: [...q.log] })));
  const [tab, setTab] = useState<TabId>("todo");
  const [selId, setSelId] = useState(QUEUE[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState(false);
  const noteRef = useRef<HTMLTextAreaElement>(null);

  const visible = useMemo(() => items.filter(TABS.find((t) => t.id === tab)!.test), [items, tab]);
  // Le dossier affiché appartient toujours à la vue courante.
  const current = visible.find((i) => i.id === selId) ?? visible[0];
  const count = (s: ReportStatus) => items.filter((i) => i.status === s).length;

  const select = (id: string) => {
    setSelId(id);
    setNote("");
    setNoteError(false);
  };

  const decide = (apply: (i: Item) => { patch: Partial<Item>; label: string }, needNote = false) => {
    if (!current) return;
    const text = note.trim();
    if (needNote && !text) {
      setNoteError(true);
      noteRef.current?.focus();
      return;
    }
    const { patch, label } = apply(current);
    setItems((all) =>
      all.map((i) => (i.id === current.id ? { ...i, ...patch, log: [...i.log, `${stamp()} : ${label}${text ? `. Motif : ${text}` : ""}`] } : i)),
    );
    setSelId(current.id);
    setNote("");
    setNoteError(false);
  };

  const statusText = (i: Item) => STATUS[i.status].label + (i.hidden ? " (masqué)" : "");

  return (
    <>
      <p aria-live="polite" className="mb-6 text-[15px] text-muted-foreground">
        {count("PENDING")} en attente, {count("NEEDS_INFO")} en attente de justificatifs, {count("CONTESTED")} contestation(s)
      </p>
      <div role="group" aria-label="Filtrer la file" className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Button key={t.id} type="button" variant="chipAlt" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label} ({items.filter(t.test).length})
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-8">
        <section aria-label="Dossiers" className="min-w-0 flex-[1_1_340px]">
          {visible.length ? (
            <ul className="border-t border-border">
              {visible.map((i) => (
                <li key={i.id} className="border-b border-border">
                  <button
                    type="button"
                    aria-current={i.id === current?.id}
                    onClick={() => select(i.id)}
                    className="w-full px-3 py-3.5 text-left hover:bg-card aria-[current=true]:bg-zinc-900"
                  >
                    <span className="flex flex-wrap justify-between gap-2 font-mono text-xs text-muted-foreground">
                      <span className="flex gap-3">
                        <span>{i.id}</span>
                        <span>{i.cat}</span>
                      </span>
                      <span className={toneText[STATUS[i.status].tone]}>{statusText(i)}</span>
                    </span>
                    <span className="mt-0.5 block text-[15px]">{i.title}</span>
                    <span className="block text-[13px] text-muted-foreground">
                      {i.company}, reçu {i.age}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-muted-foreground">Aucun dossier dans cette vue.</p>
          )}
        </section>

        {current && (
          <section aria-labelledby="d-title" className="min-w-0 flex-[999_1_560px] rounded-lg border border-border bg-zinc-950 p-4 sm:p-6">
            <p className="flex flex-wrap justify-between gap-2 font-mono text-xs text-muted-foreground">
              <span className="flex gap-3">
                <span>{current.id}</span>
                <span>{current.cat}</span>
              </span>
              <StatusText status={current.status} />
            </p>
            <h2 id="d-title" className="mt-1.5 text-[28px]">
              {current.title}
            </h2>
            <p className="text-muted-foreground">
              {current.company}, {current.platform}
            </p>

            <dl className="my-5 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[minmax(140px,auto)_1fr]">
              <dt className="text-muted-foreground">Contrôle automatique</dt>
              <dd className="m-0">Champs obligatoires présents, URL valide</dd>
              <dt className="text-muted-foreground">Doublons probables</dt>
              <dd className="m-0">{current.dupes}</dd>
              <dt className="text-muted-foreground">Justificatifs</dt>
              <dd className="m-0">{current.evidence}</dd>
              <dt className="text-muted-foreground">Description</dt>
              <dd className="m-0 text-zinc-200">{current.desc}</dd>
              <dt className="text-muted-foreground">Suggestion automatique</dt>
              <dd className="m-0 text-zinc-200">
                {current.ai} <span className="text-muted-foreground">À confirmer par un modérateur.</span>
              </dd>
            </dl>

            <Label htmlFor="note">Note de décision (versée au journal)</Label>
            <Textarea
              ref={noteRef}
              id="note"
              rows={2}
              aria-describedby="note-help"
              aria-invalid={noteError || undefined}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setNoteError(false);
              }}
            />
            <p id="note-help" className={cn("mt-1.5 text-[13px]", noteError ? "text-contested" : "text-muted-foreground")}>
              {noteError ? "Un rejet doit être motivé : indiquez la raison." : NOTE_HELP}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" disabled={current.status === "PUBLISHED"} onClick={() => decide(() => ({ patch: { status: "PUBLISHED" }, label: "publié" }))}>
                Publier
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={current.status === "NEEDS_INFO"}
                onClick={() => decide(() => ({ patch: { status: "NEEDS_INFO" }, label: "justificatifs demandés" }))}
              >
                Demander des justificatifs
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => decide((i) => ({ patch: { hidden: !i.hidden }, label: i.hidden ? "réaffiché" : "masqué temporairement" }))}
              >
                {current.hidden ? "Réafficher" : "Masquer temporairement"}
              </Button>
              <Button
                size="sm"
                variant="warning"
                disabled={current.status === "REJECTED"}
                onClick={() => decide(() => ({ patch: { status: "REJECTED" }, label: "rejeté" }), true)}
              >
                Rejeter
              </Button>
            </div>

            <h3 className="mt-7 mb-1.5 text-sm font-medium text-muted-foreground">Journal des décisions</h3>
            <ol className="font-mono text-[13px] text-muted-foreground">
              {current.log.map((l, n) => (
                <li key={n} className="border-t border-border py-1.5">
                  {l}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </>
  );
}
