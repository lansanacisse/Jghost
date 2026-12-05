"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { StatusText } from "@/components/report-row";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, SIZES, catLabel, reportHref, shownContract, type CategoryCode, type CompanySize, type Report } from "@/lib/data";
import { frDate } from "@/lib/reports";
import { DEMO_MODERATOR, getStore, type CompanyRequest, type EventAction, type ModEvent, type ModReport } from "@/lib/store";
import { findDuplicates } from "@/lib/store/mapping";
import { cn } from "@/lib/utils";

type TabId = "todo" | "requests" | "published" | "rejected";

const TABS: { id: TabId; label: string }[] = [
  { id: "todo", label: "À traiter" },
  { id: "requests", label: "Entreprises" },
  { id: "published", label: "Publiés" },
  { id: "rejected", label: "Rejetés" },
];

const inTab = (tab: TabId, r: ModReport): boolean =>
  tab === "todo"
    ? r.status === "PENDING" || r.status === "NEEDS_INFO"
    : tab === "published"
      ? r.status === "PUBLISHED" || r.status === "CONTESTED"
      : tab === "rejected" && r.status === "REJECTED";

const ACTION_LABEL: Record<EventAction, string> = {
  submitted: "Signalement reçu",
  published: "Publié",
  rejected: "Rejeté",
  info_requested: "Justificatifs demandés",
  category_changed: "Motif modifié",
  note: "Note interne",
  request_received: "Demande d'une entreprise reçue",
  request_accepted: "Demande d'entreprise acceptée",
  request_rejected: "Demande d'entreprise refusée",
};

const KIND_LABEL = { claim: "Réponse de l'entreprise", contest: "Demande de rectification" } as const;
const REQUEST_STATUS = { open: "À traiter", accepted: "Acceptée", rejected: "Refusée" } as const;

/** Date et heure en heure de Paris : « 28/11/2026 07:42 ». */
const dateTime = (iso: string): string =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" }).format(new Date(iso));

const errorText = (err: unknown, fallback: string): string => (err instanceof Error && err.message ? err.message : fallback);

/** Espace modération : connexion, puis file des signalements et demandes des entreprises. */
export function ModerationQueue() {
  const store = getStore();
  const [session, setSession] = useState<{ email: string } | null | undefined>(undefined);

  useEffect(() => {
    store
      .getSession()
      .then(setSession)
      .catch(() => setSession(null));
  }, [store]);

  if (session === undefined) return <p className="text-muted-foreground">Chargement…</p>;
  if (!session) return <SignIn onSignedIn={setSession} />;
  return (
    <Dashboard
      email={session.email}
      onSignOut={async () => {
        await store.signOut();
        setSession(null);
      }}
    />
  );
}

function SignIn({ onSignedIn }: { onSignedIn: (s: { email: string }) => void }) {
  const store = getStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Indiquez votre e-mail et votre mot de passe.");
      emailRef.current?.focus();
      return;
    }
    setBusy(true);
    const res = await store.signIn(email, password).catch(() => ({ ok: false as const, error: "Connexion impossible pour le moment." }));
    setBusy(false);
    if (res.ok) onSignedIn({ email: email.trim().toLowerCase() });
    else {
      setError(res.error);
      emailRef.current?.focus();
    }
  };

  return (
    <section aria-labelledby="login-title" className="max-w-[420px]">
      <h2 id="login-title" className="mb-2 text-xl font-bold">
        Connexion modérateur
      </h2>
      <p className="mb-6 text-muted-foreground">Accès réservé aux comptes autorisés.</p>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <Label htmlFor="login-email">E-mail</Label>
          <Input ref={emailRef} id="login-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="login-password">Mot de passe</Label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className="text-[15px] text-contested">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy} className="self-start">
          {busy ? "Connexion…" : "Se connecter"}
        </Button>
      </form>
      {store.mode === "demo" && (
        <Alert className="mt-8">
          <p className="mb-1 font-semibold text-foreground">Base de données non branchée</p>
          <p>
            Les données restent pour l&apos;instant dans ce navigateur. Compte d&apos;essai :{" "}
            <span className="font-mono">{DEMO_MODERATOR.email}</span>, mot de passe <span className="font-mono">{DEMO_MODERATOR.password}</span>.
          </p>
        </Alert>
      )}
    </section>
  );
}

function Dashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const store = getStore();
  const [reports, setReports] = useState<ModReport[]>([]);
  const [requests, setRequests] = useState<CompanyRequest[]>([]);
  const [published, setPublished] = useState<Report[]>([]);
  const [tab, setTab] = useState<TabId>("todo");
  const [selId, setSelId] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [q, r, p] = await Promise.all([store.listQueue(), store.listRequests(), store.listPublished()]);
      setReports(q);
      setRequests(r);
      setPublished(p);
      setLoadError("");
    } catch (err) {
      setLoadError(errorText(err, "Impossible de charger la modération."));
    } finally {
      setLoaded(true);
    }
  }, [store]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const todo = reports.filter((r) => inTab("todo", r));
  const openRequests = requests.filter((r) => r.status === "open");
  const counts: Record<TabId, number> = {
    todo: todo.length,
    requests: openRequests.length,
    published: reports.filter((r) => inTab("published", r)).length,
    rejected: reports.filter((r) => inTab("rejected", r)).length,
  };

  const visibleReports = tab === "requests" ? [] : reports.filter((r) => inTab(tab, r));
  // Demandes à traiter d'abord, puis les plus récentes.
  const visibleRequests = tab === "requests" ? [...requests].sort((a, b) => Number(b.status === "open") - Number(a.status === "open")) : [];
  const currentReport = visibleReports.find((r) => r.id === selId) ?? visibleReports[0];
  const currentRequest = visibleRequests.find((r) => r.id === selId) ?? visibleRequests[0];

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px] text-muted-foreground">
          Connecté : <span className="text-foreground">{email}</span>
          {store.mode === "demo" && " (données gardées dans ce navigateur)"}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={onSignOut}>
          Se déconnecter
        </Button>
      </div>

      <p aria-live="polite" className="mb-4 text-[15px] text-muted-foreground">
        {counts.todo} signalement{counts.todo > 1 ? "s" : ""} à traiter, {counts.requests} demande{counts.requests > 1 ? "s" : ""}{" "}
        d&apos;entreprise en attente
      </p>

      <div role="group" aria-label="Filtrer la file" className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Button
            key={t.id}
            type="button"
            variant="chipAlt"
            aria-pressed={tab === t.id}
            onClick={() => {
              setTab(t.id);
              setSelId("");
            }}
          >
            {t.label} ({counts[t.id]})
          </Button>
        ))}
      </div>

      {loadError && (
        <Alert variant="warning" className="mb-6">
          {loadError}
        </Alert>
      )}

      <div className="flex flex-wrap items-start gap-6">
        <section aria-label={tab === "requests" ? "Demandes des entreprises" : "Dossiers"} className="min-w-0 flex-[1_1_320px]">
          {loaded && visibleReports.length === 0 && visibleRequests.length === 0 && (
            <p className="text-muted-foreground">Rien dans cette vue.</p>
          )}
          <ul className="flex flex-col gap-2">
            {visibleReports.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  aria-current={currentReport?.id === r.id || undefined}
                  onClick={() => setSelId(r.id)}
                  className="w-full rounded-xl bg-card px-4 py-3 text-left ring-1 ring-border hover:ring-brand aria-[current=true]:ring-2 aria-[current=true]:ring-brand"
                >
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px]">
                    <span className="font-mono text-muted-foreground">{r.id}</span>
                    <StatusText status={r.status} className="font-medium" />
                  </span>
                  <span className="mt-1 block font-semibold">{r.title}</span>
                  <span className="block text-sm text-muted-foreground">
                    {r.company}, {catLabel(r.cat)}, reçu le {dateTime(r.submittedAt)}
                  </span>
                </button>
              </li>
            ))}
            {visibleRequests.map((q) => (
              <li key={q.id}>
                <button
                  type="button"
                  aria-current={currentRequest?.id === q.id || undefined}
                  onClick={() => setSelId(q.id)}
                  className="w-full rounded-xl bg-card px-4 py-3 text-left ring-1 ring-border hover:ring-brand aria-[current=true]:ring-2 aria-[current=true]:ring-brand"
                >
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px]">
                    <span className="font-mono text-muted-foreground">{q.reportId}</span>
                    <span className={cn("font-medium", q.status === "open" ? "text-info" : "text-muted-foreground")}>
                      {REQUEST_STATUS[q.status]}
                    </span>
                  </span>
                  <span className="mt-1 block font-semibold">{KIND_LABEL[q.kind]}</span>
                  <span className="block text-sm text-muted-foreground">
                    {published.find((p) => p.id === q.reportId)?.title ?? q.reportId}, reçue le {dateTime(q.createdAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {currentReport && (
          <ReportPanel key={currentReport.id} report={currentReport} all={reports} published={published} onChanged={refresh} />
        )}
        {currentRequest && (
          <RequestPanel
            key={currentRequest.id}
            request={currentRequest}
            report={published.find((p) => p.id === currentRequest.reportId) ?? null}
            onChanged={refresh}
          />
        )}
      </div>
    </>
  );
}

const panelClass = "min-w-0 flex-[999_1_560px] rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6";

/** Historique d'un signalement. */
function History({ reportId, version }: { reportId: string; version: string }) {
  const [events, setEvents] = useState<ModEvent[] | null>(null);
  useEffect(() => {
    getStore()
      .listEvents(reportId)
      .then(setEvents)
      .catch(() => setEvents([]));
  }, [reportId, version]);

  return (
    <>
      <h3 className="mt-8 mb-2 text-sm font-semibold text-muted-foreground">Historique</h3>
      {events === null ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : events.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun événement.</p>
      ) : (
        <ol className="text-[14px]">
          {events.map((e) => (
            <li key={e.id} className="py-1.5">
              <span className="font-mono text-[13px] text-muted-foreground">{dateTime(e.at)}</span> · <span className="font-medium">{ACTION_LABEL[e.action]}</span>
              <span className="text-muted-foreground"> par {e.actor}</span>
              {e.note && <span className="block text-zinc-300">{e.note}</span>}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

function ReportPanel({
  report: r,
  all,
  published,
  onChanged,
}: {
  report: ModReport;
  all: ModReport[];
  published: Report[];
  onChanged: () => Promise<void>;
}) {
  const store = getStore();
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [cat, setCat] = useState<CategoryCode>(r.cat);
  const [sector, setSector] = useState(r.sector);
  const [size, setSize] = useState<CompanySize | "">(r.size ?? "");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);

  const duplicates = useMemo(
    () =>
      findDuplicates(r, [...published, ...all.filter((x) => x.status !== "PUBLISHED" && x.status !== "CONTESTED")]).map((d) => ({
        ...d,
        isPublic: published.some((p) => p.id === d.id),
      })),
    [r, all, published],
  );

  const run = async (action: () => Promise<void>, done: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      await action();
      setNote("");
      setNoteError("");
      setFeedback({ text: done, error: false });
      await onChanged();
    } catch (err) {
      setFeedback({ text: errorText(err, "L'action a échoué."), error: true });
    } finally {
      setBusy(false);
    }
  };

  const needNote = (message: string): string | null => {
    const text = note.trim();
    if (!text) {
      setNoteError(message);
      noteRef.current?.focus();
      return null;
    }
    return text;
  };

  const canPublish = r.status === "PENDING" || r.status === "NEEDS_INFO" || r.status === "REJECTED";
  const isPublic = r.status === "PUBLISHED" || r.status === "CONTESTED";

  const facts: [string, React.ReactNode][] = [
    ["Contrat", shownContract(r.contractType) ?? "Non précisé"],
    ["Lieu", r.city || "Non renseigné"],
    ["Plateforme", r.platform || "Non renseignée"],
    [
      "Annonce",
      r.url ? (
        <a href={r.url} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-brand">
          {r.url}
        </a>
      ) : (
        "Lien non fourni"
      ),
    ],
    ["Publiée le", r.pubDate ? frDate(r.pubDate) : "Inconnu"],
    ["Dernière observation", r.lastSeen ? frDate(r.lastSeen) : "Inconnue"],
  ];

  return (
    <section aria-labelledby="d-title" className={panelClass}>
      <p className="mb-1 flex flex-wrap gap-x-3 text-[13px]">
        <span className="font-mono text-muted-foreground">{r.id}</span>
        <StatusText status={r.status} className="font-medium" />
        <span className="text-muted-foreground">reçu le {dateTime(r.submittedAt)}</span>
      </p>
      <h2 id="d-title" className="mb-1 text-[22px] leading-tight font-bold">
        {r.title}
      </h2>
      <p className="mb-5 text-muted-foreground">{r.company}</p>

      {isPublic && (
        <p className="mb-5 text-sm">
          <Link href={reportHref(r.id)} className="text-brand">
            Voir la fiche publique
          </Link>
        </p>
      )}

      <dl className="m-0 mb-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {facts.map(([term, value]) => (
          <div key={term} className="min-w-0">
            <dt className="text-[13px] text-muted-foreground">{term}</dt>
            <dd className="m-0 text-[15px]">{value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mb-1 text-sm font-semibold text-muted-foreground">Faits observés</h3>
      <p className="mb-4 whitespace-pre-line">{r.description}</p>
      {r.experience && (
        <>
          <h3 className="mb-1 text-sm font-semibold text-muted-foreground">Expérience de candidature (privée)</h3>
          <p className="mb-4 whitespace-pre-line">{r.experience}</p>
        </>
      )}
      <p className="mb-4 text-[15px]">
        <span className="text-muted-foreground">Contact du déclarant (privé) : </span>
        {r.email ? <a href={`mailto:${r.email}?subject=${encodeURIComponent(`Votre signalement ${r.id}`)}`} className="text-brand">{r.email}</a> : "non fourni"}
      </p>
      {r.decisionNote && (
        <p className="mb-4 rounded-lg bg-muted px-4 py-3 text-[15px]">
          <span className="text-muted-foreground">Dernière note de décision : </span>
          {r.decisionNote}
        </p>
      )}

      <h3 className="mb-1 text-sm font-semibold text-muted-foreground">Doublons probables</h3>
      {duplicates.length === 0 ? (
        <p className="mb-6 text-[15px]">Aucun signalement proche pour cette entreprise.</p>
      ) : (
        <ul className="mb-6 text-[15px]">
          {duplicates.map((d) => (
            <li key={d.id}>
              {d.isPublic ? (
                <Link href={reportHref(d.id)} className="font-mono text-brand">
                  {d.id}
                </Link>
              ) : (
                <span className="font-mono">{d.id}</span>
              )}{" "}
              <span className="text-muted-foreground">(similarité {d.score.toLocaleString("fr-FR")})</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <Label htmlFor="d-cat">Motif</Label>
          <NativeSelect id="d-cat" value={cat} onChange={(e) => setCat(e.target.value as CategoryCode)}>
            {CATEGORIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </NativeSelect>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={busy || cat === r.cat}
          onClick={() => run(() => store.decide(r.id, { kind: "change_category", cat }), "Motif modifié.")}
        >
          Changer le motif
        </Button>
      </div>

      {canPublish && (
        <fieldset className="mb-6 rounded-xl bg-muted p-4">
          <legend className="sr-only">Informations sur l&apos;entreprise publiées avec le signalement</legend>
          <p className="mb-3 text-sm text-muted-foreground">Informations sur l&apos;entreprise, publiées avec le signalement (facultatives) :</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="d-sector">Secteur</Label>
              <Input id="d-sector" value={sector} onChange={(e) => setSector(e.target.value)} placeholder="Ex. Numérique" />
            </div>
            <div>
              <Label htmlFor="d-size">Taille</Label>
              <NativeSelect id="d-size" value={size} onChange={(e) => setSize(e.target.value as CompanySize | "")}>
                <option value="">Non renseignée</option>
                {SIZES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} : {s.label}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>
        </fieldset>
      )}

      <Label htmlFor="d-note">Note de décision</Label>
      <Textarea
        ref={noteRef}
        id="d-note"
        rows={3}
        aria-describedby="d-note-help"
        aria-invalid={Boolean(noteError) || undefined}
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          setNoteError("");
        }}
      />
      <p id="d-note-help" className={cn("mt-1.5 text-[13px]", noteError ? "text-contested" : "text-muted-foreground")}>
        {noteError || "Obligatoire pour rejeter ou demander des justificatifs. Versée à l'historique, jamais publiée."}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {canPublish && (
          <Button
            type="button"
            disabled={busy}
            onClick={() => run(() => store.decide(r.id, { kind: "publish", sector, size: size || null }), "Signalement publié sur le site.")}
          >
            Publier
          </Button>
        )}
        {(r.status === "PENDING" || r.status === "NEEDS_INFO") && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => {
              const text = needNote("Précisez les justificatifs demandés.");
              if (text) void run(() => store.decide(r.id, { kind: "request_info", note: text }), "Justificatifs demandés.");
            }}
          >
            Demander des justificatifs
          </Button>
        )}
        {r.status !== "REJECTED" && (
          <Button
            type="button"
            variant="warning"
            disabled={busy}
            onClick={() => {
              const text = needNote("Un rejet doit être motivé : indiquez la raison.");
              if (text) void run(() => store.decide(r.id, { kind: "reject", note: text }), isPublic ? "Signalement retiré du site." : "Signalement rejeté.");
            }}
          >
            {isPublic ? "Retirer du site" : "Rejeter"}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => {
            const text = needNote("La note est vide.");
            if (text) void run(() => store.decide(r.id, { kind: "note", note: text }), "Note ajoutée à l'historique.");
          }}
        >
          Ajouter une note interne
        </Button>
      </div>
      <p role="status" className={cn("mt-3 min-h-6 text-[15px]", feedback?.error ? "text-contested" : "text-published")}>
        {feedback?.text}
      </p>
      {(r.status === "NEEDS_INFO" || feedback?.text === "Justificatifs demandés.") && r.email && (
        <p className="text-sm text-muted-foreground">
          Pensez à écrire au déclarant :{" "}
          <a
            className="text-brand"
            href={`mailto:${r.email}?subject=${encodeURIComponent(`Votre signalement ${r.id}`)}&body=${encodeURIComponent(r.decisionNote ?? "")}`}
          >
            ouvrir un e-mail
          </a>
          .
        </p>
      )}

      <History reportId={r.id} version={`${r.status}-${r.cat}-${feedback?.text ?? ""}`} />
    </section>
  );
}

function RequestPanel({ request: q, report, onChanged }: { request: CompanyRequest; report: Report | null; onChanged: () => Promise<void> }) {
  const store = getStore();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(null);

  const resolve = async (accept: boolean) => {
    setBusy(true);
    setFeedback(null);
    try {
      await store.resolveRequest(q.id, accept, note);
      setFeedback({
        text: accept ? "Demande acceptée : la réponse est publiée sur la fiche." : "Demande refusée.",
        error: false,
      });
      setNote("");
      await onChanged();
    } catch (err) {
      setFeedback({ text: errorText(err, "L'action a échoué."), error: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="q-title" className={panelClass}>
      <p className="mb-1 flex flex-wrap gap-x-3 text-[13px]">
        <span className={cn("font-medium", q.status === "open" ? "text-info" : "text-muted-foreground")}>{REQUEST_STATUS[q.status]}</span>
        <span className="text-muted-foreground">reçue le {dateTime(q.createdAt)}</span>
      </p>
      <h2 id="q-title" className="mb-1 text-[22px] leading-tight font-bold">
        {KIND_LABEL[q.kind]}
      </h2>
      <p className="mb-5 text-muted-foreground">
        Sur{" "}
        <Link href={reportHref(q.reportId)} className="text-brand">
          {report ? `${report.title}, ${report.company}` : q.reportId}
        </Link>{" "}
        <span className="font-mono">({q.reportId})</span>
      </p>

      <dl className="m-0 mb-5">
        <dt className="text-[13px] text-muted-foreground">Contact</dt>
        <dd className="m-0 mb-3">
          <a href={`mailto:${q.email}?subject=${encodeURIComponent(`Signalement ${q.reportId}`)}`} className="text-brand">
            {q.email}
          </a>
        </dd>
        <dt className="text-[13px] text-muted-foreground">Message</dt>
        <dd className="m-0">
          <blockquote className="m-0 rounded-lg bg-muted px-4 py-3 whitespace-pre-line">{q.message}</blockquote>
        </dd>
      </dl>

      {q.status === "open" ? (
        <>
          <p className="mb-4 text-sm text-muted-foreground">
            Vérifiez d&apos;abord l&apos;identité de l&apos;entreprise (domaine de l&apos;adresse e-mail, appel au standard). Accepter publie ce message
            comme réponse de l&apos;entreprise sur la fiche
            {q.kind === "contest" ? " et fait passer le signalement en « Contesté »" : ""}.
          </p>
          <Label htmlFor="q-note">Note (facultative, versée à l&apos;historique)</Label>
          <Textarea id="q-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" disabled={busy} onClick={() => resolve(true)}>
              Accepter et publier la réponse
            </Button>
            <Button type="button" variant="outline" disabled={busy} onClick={() => resolve(false)}>
              Refuser
            </Button>
          </div>
        </>
      ) : (
        <p className="text-[15px]">
          {REQUEST_STATUS[q.status]} le {q.resolvedAt ? dateTime(q.resolvedAt) : "?"}
          {q.resolutionNote && <span className="block text-muted-foreground">Note : {q.resolutionNote}</span>}
        </p>
      )}
      <p role="status" className={cn("mt-3 min-h-6 text-[15px]", feedback?.error ? "text-contested" : "text-published")}>
        {feedback?.text}
      </p>
      <History reportId={q.reportId} version={`${q.status}-${feedback?.text ?? ""}`} />
    </section>
  );
}
