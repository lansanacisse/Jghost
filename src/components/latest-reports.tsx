"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { ReportRow } from "@/components/report-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORIES, REPORTS, type CategoryCode } from "@/lib/data";
import { matches, summarize } from "@/lib/reports";

const LATEST = REPORTS.slice(0, 5);

export function LatestReports() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CategoryCode | null>(null);

  const rows = useMemo(() => LATEST.filter((r) => (!cat || r.cat === cat) && matches(r, query)), [cat, query]);

  // La recherche avancée reprend la recherche en cours.
  const advancedHref = useMemo(() => {
    const p = new URLSearchParams();
    if (query.trim()) p.set("q", query.trim());
    if (cat) p.set("motif", cat);
    const qs = p.toString();
    return "/explorer/" + (qs ? `?${qs}` : "");
  }, [query, cat]);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 id="h-derniers" className="text-[clamp(26px,4vw,32px)]">
          Derniers signalements
        </h2>
        <Link href={advancedHref} className="inline-flex min-h-11 items-center text-[15px] text-brand">
          Recherche avancée
        </Link>
      </div>

      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(advancedHref);
        }}
      >
        <label htmlFor="q" className="sr-only">
          Rechercher une entreprise, un poste, une ville ou une plateforme
        </label>
        <Input
          id="q"
          type="search"
          autoComplete="off"
          placeholder="Entreprise, poste, ville, plateforme"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      <div role="group" aria-label="Filtrer par motif" className="mt-3.5 mb-5 flex flex-wrap gap-2">
        {[{ code: null, label: "Tous les motifs" }, ...CATEGORIES].map((c) => (
          <Button key={c.code ?? "all"} type="button" variant="chip" aria-pressed={cat === c.code} onClick={() => setCat(c.code)}>
            {c.label}
          </Button>
        ))}
      </div>

      <p aria-live="polite" className="mb-2 text-sm text-muted-foreground">
        {summarize(rows)}
      </p>
      <ol className="border-t border-border">
        {rows.map((r, i) => (
          <ReportRow key={r.id} report={r} index={i + 1} />
        ))}
      </ol>

      {rows.length === 0 && (
        <div className="py-8 text-[#b5b5b5]">
          <p className="mb-3">Aucun signalement publié ne correspond à cette recherche.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery("");
              setCat(null);
            }}
          >
            Effacer la recherche
          </Button>
        </div>
      )}
      <p className="mt-6 text-[13px] text-subtle">Prototype : entreprises et signalements fictifs.</p>
    </>
  );
}
