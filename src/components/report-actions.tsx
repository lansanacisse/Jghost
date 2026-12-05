"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getStore } from "@/lib/store";
import { isValidEmail } from "@/lib/validation";

/** Confirmations communautaires (compteurs dérivés du nombre d'observations). */
export function ReportConfirmations({ obs, repub }: { obs: number; repub: boolean }) {
  const base = Math.max(1, Math.round(obs * 0.7));
  const items: [string, number][] = [
    ["J'ai aussi observé cette annonce", base],
    ["J'ai candidaté", Math.round(base / 2)],
    ["J'ai constaté une republication", repub ? Math.max(1, Math.round(base / 3)) : 0],
  ];
  const [on, setOn] = useState<Record<string, boolean>>({});

  return (
    <section aria-labelledby="h-conf">
      <h2 id="h-conf" className="mb-4 text-xl">
        Vous avez vu cette annonce ?
      </h2>
      <div className="flex flex-wrap gap-2">
        {items.map(([label, n]) => {
          const pressed = Boolean(on[label]);
          const total = n + (pressed ? 1 : 0);
          return (
            <Button
              key={label}
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={pressed}
              aria-label={`${label} (${total})`}
              className="h-auto min-h-11 py-2 text-left whitespace-normal aria-pressed:border-brand aria-pressed:bg-brand-muted"
              onClick={() => setOn((s) => ({ ...s, [label]: !pressed }))}
            >
              {label}
              <span aria-hidden="true" className="ml-2 font-mono text-muted-foreground">
                {total}
              </span>
            </Button>
          );
        })}
      </div>
    </section>
  );
}

/** Actions principales, en tête de fiche. */
export function ReportActions() {
  const [following, setFollowing] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" size="sm" aria-pressed={following} onClick={() => setFollowing((f) => !f)}>
        {following ? "Annonce suivie" : "Suivre cette annonce"}
      </Button>
      <Button asChild variant="outline" size="sm">
        <Link href="/signaler/">Ajouter une observation</Link>
      </Button>
    </div>
  );
}

type Mode = "claim" | "contest";
const TITLES: Record<Mode, string> = {
  claim: "Répondre au nom de l'entreprise",
  contest: "Demander une rectification",
};

/** Droit de réponse et demande de rectification, en pied de fiche. */
export function CompanyResponse({ reportId }: { reportId: string }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState<{ field: "email" | "msg"; text: string } | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);
  const formId = useId();

  const open = (m: Mode) => {
    setMode(m);
    setDone(false);
    setTimeout(() => emailRef.current?.focus(), 0);
  };
  const close = () => {
    setMode(null);
    setEmail("");
    setMsg("");
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError("");
    if (!isValidEmail(email)) {
      setError({ field: "email", text: "Indiquez une adresse e-mail valide." });
      emailRef.current?.focus();
      return;
    }
    if (msg.trim().length < 30) {
      setError({ field: "msg", text: "Le message doit contenir au moins 30 caractères." });
      msgRef.current?.focus();
      return;
    }
    setSending(true);
    try {
      await getStore().submitCompanyRequest({ reportId, kind: mode ?? "claim", email, message: msg });
      close();
      setDone(true);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "L'envoi a échoué.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-x-6">
        {(["claim", "contest"] as const).map((m) => (
          <Button
            key={m}
            type="button"
            variant="link"
            className="justify-start text-left text-sm whitespace-normal"
            aria-controls={formId}
            aria-expanded={mode === m}
            onClick={() => open(m)}
          >
            {m === "claim" ? "Vous représentez cette entreprise ? Répondre" : "Demander une rectification"}
          </Button>
        ))}
      </div>

      {mode && (
        <form id={formId} noValidate onSubmit={submit} className="flex max-w-[560px] flex-col gap-3 rounded-lg bg-card p-5">
          <h3 className="font-semibold">{TITLES[mode]}</h3>
          <div>
            <Label htmlFor="r-email">E-mail de contact</Label>
            <Input
              ref={emailRef}
              id="r-email"
              type="email"
              autoComplete="email"
              className="bg-background"
              aria-invalid={error?.field === "email" || undefined}
              aria-describedby="r-error"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="r-msg">Message (30 caractères minimum)</Label>
            <Textarea
              ref={msgRef}
              id="r-msg"
              rows={4}
              className="bg-background"
              aria-invalid={error?.field === "msg" || undefined}
              aria-describedby="r-error"
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
            />
          </div>
          <p id="r-error" role="alert" className="text-[13px] text-contested">
            {error?.text || sendError}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm" disabled={sending}>
              {sending ? "Envoi…" : "Envoyer"}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={close}>
              Annuler
            </Button>
          </div>
        </form>
      )}
      {done && (
        <p role="status" className="max-w-[560px] rounded-md bg-card px-3.5 py-3 text-sm text-zinc-300">
          Demande envoyée. La modération vous répondra par e-mail.
        </p>
      )}
    </div>
  );
}
