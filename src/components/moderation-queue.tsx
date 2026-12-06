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
import {
  CATEGORIES,
  SIZES,
  catLabel,
  isCategoryCode,
  reportHref,
  shownContract,
  type CategoryCode,
  type CompanySize,
  type Report,
} from "@/lib/data";
import { frDate } from "@/lib/reports";
import { durationLabel, euros, frMonth, outcomeLabel, tagLabel, type ModReview } from "@/lib/reviews";
import { DEMO_MODERATOR, getStore, type CompanyRequest, type EventAction, type ModEvent, type ModReport } from "@/lib/store";
import { findDuplicates } from "@/lib/store/mapping";
import { cn } from "@/lib/utils";

type TabId = "todo" | "requests" | "reviews" | "published" | "rejected";

const TABS: { id: TabId; label: string }[] = [
  { id: "todo", label: "À traiter" },
  { id: "requests", label: "Entreprises" },
  { id: "reviews", label: "Avis" },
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

/** Auteurs génériques enregistrés par le site : inutile de les répéter dans l'historique. */
const ANONYMOUS_ACTORS = new Set(["Candidat", "Entreprise"]);

const REVIEW_STATUS = { PENDING: "À traiter", PUBLISHED: "Publié", REJECTED: "Rejeté" } as const;

const KIND_LABEL = { claim: "Réponse de l'entreprise", contest: "Demande de rectification" } as const;
const REQUEST_STATUS = { open: "À traiter", accepted: "Acceptée", rejected: "Refusée" } as const;

/** Date et heure en heure de Paris : « 28 nov. 2026, 07:42 ». */
const dateTime = (iso: string): string =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" }).format(new Date(iso));

/** Date seule : « 28 nov. 2026 ». */
const dateOnly = (iso: string): string =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" }).format(new Date(iso));

const errorText = (err: unknown, fallback: string): string => (err instanceof Error && err.message ? err.message : fallback);

/** Note d'un changement de motif (« GHOST → FRAUD ») rédigée avec les libellés. */
function eventNote(e: ModEvent): string | null {
  if (e.action !== "category_changed" || !e.note) return e.note;
  const [from, to] = e.note.split(" → ").map((c) => c.trim());
  if (!from || !to || !isCategoryCode(from) || !isCategoryCode(to)) return e.note;
  return `Ancien motif : ${catLabel(from)}. Nouveau motif : ${catLabel(to)}.`;
}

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

  if (session === undefined) return <p className="py-20 text-center text-muted-foreground">Chargement…</p>;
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
    <div className="flex min-h-[calc(100svh-14rem)] items-center justify-center">
      <section aria-labelledby="login-title" className="w-full max-w-[420px] rounded-2xl bg-card p-6 ring-1 ring-border sm:p-8">
        <h1 id="login-title" className="mb-2 font-sans text-2xl font-bold">
          Connexion modérateur
        </h1>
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
          <Button type="submit" disabled={busy} className="w-full">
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
    </div>
  );
}

function Dashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const store = getStore();
  const [reports, setReports] = useState<ModReport[]>([]);
  const [requests, setRequests] = useState<CompanyRequest[]>([]);
  const [published, setPublished] = useState<Report[]>([]);
  const [reviews, setReviews] = useState<ModReview[]>([]);
  const [tab, setTab] = useState<TabId>("todo");
  const [selId, setSelId] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [q, r, p, v] = await Promise.all([store.listQueue(), store.listRequests(), store.listPublished(), store.listReviewQueue()]);
      setReports(q);
      setReviews(v);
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

  const counts: Record<TabId, number> = {
    todo: reports.filter((r) => inTab("todo", r)).length,
    requests: requests.filter((r) => r.status === "open").length,
    reviews: reviews.filter((r) => r.status === "PENDING").length,
    published: reports.filter((r) => inTab("published", r)).length,
    rejected: reports.filter((r) => inTab("rejected", r)).length,
  };

  const visibleReports = tab === "requests" || tab === "reviews" ? [] : reports.filter((r) => inTab(tab, r));
  // Demandes à traiter d'abord, puis les plus récentes.
  const visibleRequests = tab === "requests" ? [...requests].sort((a, b) => Number(b.status === "open") - Number(a.status === "open")) : [];
  const currentReport = visibleReports.find((r) => r.id === selId) ?? visibleReports[0];
  const currentRequest = visibleRequests.find((r) => r.id === selId) ?? visibleRequests[0];
  // Avis à traiter d'abord, puis les plus récents.
  const visibleReviews = tab === "reviews" ? [...reviews].sort((a, b) => Number(b.status === "PENDING") - Number(a.status === "PENDING")) : [];
  const currentReview = visibleReviews.find((r) => r.id === selId) ?? visibleReviews[0];
  const empty = loaded && visibleReports.length === 0 && visibleRequests.length === 0 && visibleReviews.length === 0;

  return (
    <>
      <h1 className="mb-4 text-[clamp(32px,5vw,42px)] leading-tight">Espace modération</h1>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-border">
        <div role="group" aria-label="Filtrer la file" className="-mb-px flex flex-wrap gap-x-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              aria-label={`${t.label} (${counts[t.id]})`}
              onClick={() => {
                setTab(t.id);
                setSelId("");
              }}
              className="inline-flex min-h-11 items-center gap-2 border-b-2 border-transparent px-3 text-[15px] text-muted-foreground hover:text-foreground aria-pressed:border-brand aria-pressed:font-medium aria-pressed:text-foreground"
            >
              {t.label}
              <span
                aria-hidden="true"
                className={cn(
                  "min-w-6 rounded-full px-1.5 text-center text-[13px] leading-6",
                  counts[t.id] > 0 && (t.id === "todo" || t.id === "requests" || t.id === "reviews") ? "bg-brand text-white" : "bg-muted text-muted-foreground",
                )}
              >
                {counts[t.id]}
              </span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 pb-2 text-sm text-muted-foreground">
          <span>
            Connecté : <span className="text-foreground">{email}</span>
          </span>
          <Button type="button" variant="outline" size="sm" onClick={onSignOut}>
            Se déconnecter
          </Button>
        </div>
      </div>

      {store.mode === "demo" && (
        <p className="mb-6 text-sm text-muted-foreground">Base de données non branchée : les données sont gardées dans ce navigateur.</p>
      )}

      {loadError && (
        <Alert variant="warning" className="mb-6">
          {loadError}
        </Alert>
      )}

      {empty ? (
        <p className="py-10 text-muted-foreground">Aucun élément dans cet onglet.</p>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          <section aria-label={tab === "requests" ? "Demandes des entreprises" : tab === "reviews" ? "Avis" : "Dossiers"} className="min-w-0">
            <ul className="flex flex-col gap-2">
              {visibleReports.map((r) => (
                <li key={r.id}>
                  <ListButton current={currentReport?.id === r.id} onClick={() => setSelId(r.id)}>
                    <span className="flex items-baseline justify-between gap-3 text-[13px]">
                      <span className="font-mono text-muted-foreground">{r.id}</span>
                      <StatusText status={r.status} className="font-medium" />
                    </span>
                    <span className="mt-1 block font-semibold leading-snug">{r.title}</span>
                    <span className="block text-sm text-muted-foreground">{r.company}</span>
                    <span className="mt-2 block text-[13px] text-muted-foreground">
                      {catLabel(r.cat)}, reçu le {dateOnly(r.submittedAt)}
                    </span>
                  </ListButton>
                </li>
              ))}
              {visibleRequests.map((q) => (
                <li key={q.id}>
                  <ListButton current={currentRequest?.id === q.id} onClick={() => setSelId(q.id)}>
                    <span className="flex items-baseline justify-between gap-3 text-[13px]">
                      <span className="font-mono text-muted-foreground">{q.reportId}</span>
                      <span className={cn("font-medium", q.status === "open" ? "text-info" : "text-muted-foreground")}>
                        {REQUEST_STATUS[q.status]}
                      </span>
                    </span>
                    <span className="mt-1 block font-semibold leading-snug">{KIND_LABEL[q.kind]}</span>
                    <span className="block text-sm text-muted-foreground">
                      {published.find((p) => p.id === q.reportId)?.title ?? q.reportId}
                    </span>
                    <span className="mt-2 block text-[13px] text-muted-foreground">Reçue le {dateOnly(q.createdAt)}</span>
                  </ListButton>
                </li>
              ))}
              {visibleReviews.map((v) => (
                <li key={v.id}>
                  <ListButton current={currentReview?.id === v.id} onClick={() => setSelId(v.id)}>
                    <span className="flex items-baseline justify-between gap-3 text-[13px]">
                      <span className="font-mono text-muted-foreground">{v.id}</span>
                      <span className={cn("font-medium", v.status === "PENDING" ? "text-info" : "text-muted-foreground")}>
                        {REVIEW_STATUS[v.status]}
                      </span>
                    </span>
                    <span className="mt-1 block font-semibold leading-snug">{v.title}</span>
                    <span className="block text-sm text-muted-foreground">{v.company}</span>
                    <span className="mt-2 block text-[13px] text-muted-foreground">
                      {v.rating}/5, {outcomeLabel(v.outcome).toLowerCase()}, reçu le {dateOnly(v.submittedAt)}
                    </span>
                  </ListButton>
                </li>
              ))}
            </ul>
          </section>

          {currentReview && <ReviewPanel key={currentReview.id} review={currentReview} onChanged={refresh} />}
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
      )}
    </>
  );
}

function ListButton({ current, onClick, children }: { current: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-current={current || undefined}
      onClick={onClick}
      className="w-full rounded-xl bg-card px-4 py-3 text-left ring-1 ring-border hover:ring-brand aria-[current=true]:bg-brand-muted aria-[current=true]:ring-2 aria-[current=true]:ring-brand"
    >
      {children}
    </button>
  );
}

const panelClass = "min-w-0 rounded-2xl bg-card p-5 ring-1 ring-border sm:p-7";

/** Section titrée d'un dossier. */
function Block({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("mt-8", className)}>
      <h3 className="mb-3 font-sans text-base font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function Facts({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-3">
      {items.map(([term, value]) => (
        <div key={term} className={cn("min-w-0", term === "Lien" && "col-span-2")}>
          <dt className="text-[13px] text-muted-foreground">{term}</dt>
          <dd className="m-0 text-[15px]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Historique d'un signalement, en chronologie. */
function History({ reportId, version }: { reportId: string; version: string }) {
  const [events, setEvents] = useState<ModEvent[] | null>(null);
  useEffect(() => {
    getStore()
      .listEvents(reportId)
      .then(setEvents)
      .catch(() => setEvents([]));
  }, [reportId, version]);

  return (
    <Block title="Historique">
      {events === null ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : events.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun événement.</p>
      ) : (
        <ol className="m-0 list-none border-l-2 border-border p-0 pl-5">
          {events.map((e) => {
            const note = eventNote(e);
            return (
              <li key={e.id} className="relative pb-4 last:pb-0">
                <span aria-hidden="true" className="absolute top-1.5 -left-[27px] size-3 rounded-full bg-card ring-2 ring-brand" />
                <p className="font-medium">{ACTION_LABEL[e.action]}</p>
                {note && <p className="text-[15px] text-zinc-300">{note}</p>}
                <p className="text-[13px] text-muted-foreground">
                  <time dateTime={e.at}>{dateTime(e.at)}</time>
                  {!ANONYMOUS_ACTORS.has(e.actor) && <>, {e.actor}</>}
                </p>
              </li>
            );
          })}
        </ol>
      )}
    </Block>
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

  return (
    <section aria-labelledby="d-title" className={panelClass}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[13px]">
        <span className="font-mono text-muted-foreground">{r.id}</span>
        <StatusText status={r.status} className="font-medium" />
      </div>
      <h2 id="d-title" className="mt-1 text-[24px] leading-tight font-bold">
        {r.title}
      </h2>
      <p className="mt-1 text-muted-foreground">
        {r.company}, reçu le {dateTime(r.submittedAt)}
      </p>
      {isPublic && (
        <p className="mt-3 text-sm">
          <Link href={reportHref(r.id)} className="text-brand">
            Voir la fiche publique
          </Link>
        </p>
      )}

      <Block title="Annonce">
        <Facts
          items={[
            ["Motif déclaré", catLabel(r.cat)],
            ["Contrat", shownContract(r.contractType) ?? "Non précisé"],
            ["Lieu", r.city || "Non renseigné"],
            ["Plateforme", r.platform || "Non renseignée"],
            ["Publiée le", r.pubDate ? frDate(r.pubDate) : "Inconnu"],
            ["Dernière observation", r.lastSeen ? frDate(r.lastSeen) : "Inconnue"],
            [
              "Lien",
              r.url ? (
                <a href={r.url} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-brand">
                  {r.url}
                </a>
              ) : (
                "Non fourni"
              ),
            ],
          ]}
        />
      </Block>

      <Block title="Signalement">
        <p className="whitespace-pre-line">{r.description}</p>
        <div className="mt-4 rounded-xl bg-muted p-4 text-[15px]">
          <p className="mb-2 text-[13px] font-medium text-muted-foreground">Informations privées, jamais publiées</p>
          <p className="mb-2">
            <span className="text-muted-foreground">Expérience de candidature : </span>
            {r.experience || "non renseignée"}
          </p>
          <p>
            <span className="text-muted-foreground">Contact du déclarant : </span>
            {r.email ? (
              <a href={`mailto:${r.email}?subject=${encodeURIComponent(`Votre signalement ${r.id}`)}`} className="text-brand">
                {r.email}
              </a>
            ) : (
              "non fourni"
            )}
          </p>
        </div>
        {r.decisionNote && (
          <p className="mt-4 text-[15px]">
            <span className="text-muted-foreground">Dernière note de décision : </span>
            {r.decisionNote}
          </p>
        )}
      </Block>

      <Block title="Doublons probables">
        {duplicates.length === 0 ? (
          <p className="text-[15px] text-muted-foreground">Aucun signalement proche pour cette entreprise.</p>
        ) : (
          <ul className="m-0 list-none p-0 text-[15px]">
            {duplicates.map((d) => (
              <li key={d.id}>
                {d.isPublic ? (
                  <Link href={reportHref(d.id)} className="font-mono text-brand">
                    {d.id}
                  </Link>
                ) : (
                  <span className="font-mono">{d.id}</span>
                )}
                <span className="text-muted-foreground">
                  {d.score >= 1 ? ", même intitulé" : `, intitulé similaire à ${Math.round(d.score * 100)} %`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Block>

      <Block title="Décision" className="border-t border-border pt-8">
        <div className="flex flex-wrap items-end gap-3">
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
          <fieldset className="mt-5 min-w-0">
            <legend className="mb-2 text-sm text-muted-foreground">Informations sur l&apos;entreprise, publiées avec le signalement (facultatives)</legend>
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

        <div className="mt-5">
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
        </div>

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
      </Block>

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
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[13px]">
        <span className="font-mono text-muted-foreground">{q.reportId}</span>
        <span className={cn("font-medium", q.status === "open" ? "text-info" : "text-muted-foreground")}>{REQUEST_STATUS[q.status]}</span>
      </div>
      <h2 id="q-title" className="mt-1 text-[24px] leading-tight font-bold">
        {KIND_LABEL[q.kind]}
      </h2>
      <p className="mt-1 text-muted-foreground">
        Sur{" "}
        <Link href={reportHref(q.reportId)} className="text-brand">
          {report ? `${report.title}, ${report.company}` : q.reportId}
        </Link>
        , reçue le {dateTime(q.createdAt)}
      </p>

      <Block title="Message">
        <blockquote className="m-0 rounded-xl bg-muted px-4 py-3 whitespace-pre-line">{q.message}</blockquote>
        <p className="mt-3 text-[15px]">
          <span className="text-muted-foreground">Contact : </span>
          <a href={`mailto:${q.email}?subject=${encodeURIComponent(`Signalement ${q.reportId}`)}`} className="text-brand">
            {q.email}
          </a>
        </p>
      </Block>

      <Block title="Décision" className="border-t border-border pt-8">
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
            {REQUEST_STATUS[q.status]} le {q.resolvedAt ? dateTime(q.resolvedAt) : "date inconnue"}.
            {q.resolutionNote && <span className="block text-muted-foreground">Note : {q.resolutionNote}</span>}
          </p>
        )}
        <p role="status" className={cn("mt-3 min-h-6 text-[15px]", feedback?.error ? "text-contested" : "text-published")}>
          {feedback?.text}
        </p>
      </Block>
      <History reportId={q.reportId} version={`${q.status}-${feedback?.text ?? ""}`} />
    </section>
  );
}

/** Fiche d'un avis : contenu complet et décision (publier ou rejeter). */
function ReviewPanel({ review: v, onChanged }: { review: ModReview; onChanged: () => Promise<void> }) {
  const store = getStore();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(null);

  const decide = async (publish: boolean) => {
    setBusy(true);
    setFeedback(null);
    try {
      await store.decideReview(v.id, publish ? { kind: "publish" } : { kind: "reject", note });
      setFeedback({ text: publish ? "Avis publié." : "Avis rejeté.", error: false });
      setNote("");
      await onChanged();
    } catch (err) {
      setFeedback({ text: errorText(err, "L'action a échoué."), error: true });
    } finally {
      setBusy(false);
    }
  };

  const facts: [string, React.ReactNode][] = [
    ["Contrat", shownContract(v.contractType) ?? "Non précisé"],
    ["Localisation", v.city || "Non précisée"],
    ["Candidature", v.appliedMonth ? frMonth(v.appliedMonth) : "Non précisée"],
    ["Issue", outcomeLabel(v.outcome)],
    ["Entretiens", String(v.interviews)],
    ["Durée", v.duration ? durationLabel(v.duration) : "Non précisée"],
    ["Salaire annoncé", v.salaryAnnounced !== null ? euros(v.salaryAnnounced) : "Non renseigné"],
    ["Salaire proposé", v.salaryOffered !== null ? euros(v.salaryOffered) : "Non renseigné"],
  ];

  return (
    <section aria-labelledby="v-title" className={panelClass}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[13px]">
        <span className="font-mono text-muted-foreground">{v.id}</span>
        <span className={cn("font-medium", v.status === "PENDING" ? "text-info" : "text-muted-foreground")}>{REVIEW_STATUS[v.status]}</span>
      </div>
      <h2 id="v-title" className="mt-1 text-[24px] leading-tight font-bold">
        {v.title}
      </h2>
      <p className="mt-1 text-muted-foreground">
        {v.company}, note {v.rating}/5, reçu le {dateTime(v.submittedAt)}
      </p>

      <Block title="Processus">
        <Facts items={facts} />
        {v.tags.length > 0 && <p className="mt-4 text-[15px]">Constats : {v.tags.map(tagLabel).join(" ; ")}.</p>}
      </Block>

      <Block title="Témoignage">
        <blockquote className="m-0 rounded-xl bg-muted px-4 py-3 whitespace-pre-line">{v.comment}</blockquote>
        {v.advice && (
          <p className="mt-3 text-[15px]">
            <span className="text-muted-foreground">Conseil : </span>
            {v.advice}
          </p>
        )}
        <p className="mt-3 text-[15px]">
          <span className="text-muted-foreground">Contact (privé) : </span>
          {v.email ? (
            <a href={`mailto:${v.email}?subject=${encodeURIComponent(`Votre avis ${v.id}`)}`} className="text-brand">
              {v.email}
            </a>
          ) : (
            "aucun"
          )}
        </p>
      </Block>

      <Block title="Décision" className="border-t border-border pt-8">
        {v.status !== "PENDING" && (
          <p className="mb-4 text-[15px]">
            {v.status === "PUBLISHED" ? `Publié le ${v.publishedAt ? dateTime(v.publishedAt) : "date inconnue"}.` : "Rejeté."}
            {v.decisionNote && <span className="block text-muted-foreground">Motif : {v.decisionNote}</span>}
          </p>
        )}
        <p className="mb-4 text-sm text-muted-foreground">
          Vérifiez que l&apos;avis décrit des faits, ne nomme ni ne permet d&apos;identifier une personne et ne contient pas de
          propos injurieux ou diffamatoires.
        </p>
        <Label htmlFor="v-note">Motif du rejet (obligatoire pour rejeter)</Label>
        <Textarea id="v-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="mt-4 flex flex-wrap gap-2">
          {v.status !== "PUBLISHED" && (
            <Button type="button" disabled={busy} onClick={() => decide(true)}>
              Publier
            </Button>
          )}
          {v.status !== "REJECTED" && (
            <Button type="button" variant="outline" disabled={busy} onClick={() => decide(false)}>
              {v.status === "PUBLISHED" ? "Retirer et rejeter" : "Rejeter"}
            </Button>
          )}
        </div>
        <p role="status" className={cn("mt-3 min-h-6 text-[15px]", feedback?.error ? "text-contested" : "text-published")}>
          {feedback?.text}
        </p>
      </Block>
    </section>
  );
}
