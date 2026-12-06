"use client";

import { StarIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { shownContract } from "@/lib/data";
import { frDate } from "@/lib/reports";
import {
  OUTCOMES,
  TAGS,
  durationLabel,
  euros,
  filterReviews,
  frMonth,
  isOutcome,
  outcomeLabel,
  summarizeByCompany,
  type Review,
  type ReviewOutcome,
} from "@/lib/reviews";
import { getStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const POSITIVE = new Set(TAGS.filter((t) => t.positive).map((t) => t.code));

/** Note sur 5 en étoiles, lisible par les lecteurs d'écran. */
export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span role="img" aria-label={`Note : ${String(value).replace(".", ",")} sur 5`} className={cn("inline-flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <StarIcon key={i} aria-hidden="true" className={cn("size-4", i <= Math.round(value) ? "fill-foreground text-foreground" : "text-subtle")} />
      ))}
    </span>
  );
}

/** Page publique des avis : synthèse par entreprise, recherche et liste. */
export function ReviewsList() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [outcome, setOutcome] = useState<ReviewOutcome | "">("");

  useEffect(() => {
    getStore()
      .listReviews()
      .then(setReviews)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Impossible de charger les avis.");
        setReviews([]);
      });
  }, []);

  const visible = useMemo(() => filterReviews(reviews ?? [], query, outcome), [reviews, query, outcome]);
  const summaries = useMemo(() => summarizeByCompany(visible), [visible]);

  return (
    <>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mb-8 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <div className="min-w-0">
          <Label htmlFor="avis-q">Entreprise, poste ou ville</Label>
          <Input id="avis-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ex. Kerlis, comptable, Lyon" />
        </div>
        <div className="min-w-0">
          <Label htmlFor="avis-issue">Issue</Label>
          <NativeSelect id="avis-issue" value={outcome} onChange={(e) => setOutcome(isOutcome(e.target.value) ? e.target.value : "")}>
            <option value="">Toutes</option>
            {OUTCOMES.map((o) => (
              <option key={o.code} value={o.code}>
                {o.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      </form>

      {error && <p className="mb-6 text-contested">{error}</p>}
      {reviews === null ? (
        <p className="py-10 text-muted-foreground">Chargement des avis…</p>
      ) : visible.length === 0 ? (
        <div className="py-10">
          <p className="mb-4 text-muted-foreground">Aucun avis ne correspond à cette recherche.</p>
          <Button asChild variant="outline">
            <Link href="/laisser-un-avis/">Laisser le premier avis</Link>
          </Button>
        </div>
      ) : (
        <>
          <section aria-labelledby="synthese-title" className="mb-10">
            <h2 id="synthese-title" className="mb-4 font-sans text-lg font-semibold">
              Par entreprise
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {summaries.map((s) => (
                <li key={s.company} className="rounded-2xl bg-card px-5 py-4 ring-1 ring-border">
                  <p className="font-semibold">{s.company}</p>
                  <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <Stars value={s.rating} /> {String(s.rating).replace(".", ",")} / 5, {s.count} avis
                  </p>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-[13px]">
                    <div>
                      <dt className="text-muted-foreground">Réponse</dt>
                      <dd className="m-0 text-[15px]">{s.replyRate === null ? "–" : `${s.replyRate} %`}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Entretiens</dt>
                      <dd className="m-0 text-[15px]">{String(s.interviews).replace(".", ",")}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Salaire proposé</dt>
                      <dd className="m-0 text-[15px]">{s.medianOffered === null ? "–" : euros(s.medianOffered)}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="liste-title">
            <h2 id="liste-title" className="mb-4 font-sans text-lg font-semibold">
              {visible.length} avis
            </h2>
            <ul className="flex flex-col gap-3">
              {visible.map((r) => (
                <ReviewCard key={r.id} review={r} />
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}

function ReviewCard({ review: r }: { review: Review }) {
  const facts: [string, string][] = [
    ["Issue", outcomeLabel(r.outcome)],
    ["Entretiens", String(r.interviews)],
    ...(r.duration ? ([["Durée", durationLabel(r.duration)]] as [string, string][]) : []),
    ...(r.salaryAnnounced !== null ? ([["Salaire annoncé", euros(r.salaryAnnounced)]] as [string, string][]) : []),
    ...(r.salaryOffered !== null ? ([["Salaire proposé", euros(r.salaryOffered)]] as [string, string][]) : []),
  ];
  const gap = r.salaryAnnounced !== null && r.salaryOffered !== null ? r.salaryOffered - r.salaryAnnounced : null;

  return (
    <li className="rounded-2xl bg-card px-6 py-5 ring-1 ring-border">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold leading-snug tracking-tight">{r.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {[r.company, r.city, shownContract(r.contractType)].filter(Boolean).join(", ")}
            {r.appliedMonth && `, candidature en ${frMonth(r.appliedMonth)}`}
          </p>
        </div>
        <Stars value={r.rating} className="pt-1" />
      </div>

      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt className="text-[13px] text-muted-foreground">{term}</dt>
            <dd className="m-0">{value}</dd>
          </div>
        ))}
      </dl>
      {gap !== null && gap !== 0 && (
        <p className={cn("mt-2 text-sm", gap < 0 ? "text-contested" : "text-published")}>
          {gap < 0 ? `${euros(-gap)} de moins que l'annonce` : `${euros(gap)} de plus que l'annonce`}
        </p>
      )}

      <p className="mt-4 text-[15px] whitespace-pre-line">{r.comment}</p>
      {r.advice && (
        <p className="mt-3 text-[15px] text-muted-foreground">
          <span className="font-semibold text-foreground">Conseil : </span>
          {r.advice}
        </p>
      )}
      {r.tags.length > 0 && (
        <ul aria-label="Constats" className="mt-4 flex flex-wrap gap-2">
          {r.tags.map((t) => (
            <li
              key={t}
              className={cn(
                "rounded-full px-3 py-1 text-[13px] ring-1",
                POSITIVE.has(t) ? "ring-published/50 text-published" : "ring-contested/50 text-contested",
              )}
            >
              {TAGS.find((x) => x.code === t)?.label ?? t}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-[13px] text-subtle">Publié le {frDate(r.publishedAt.slice(0, 10))}</p>
    </li>
  );
}
