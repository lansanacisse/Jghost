"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { ReportRow } from "@/components/report-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { CATEGORIES, REPORTS, isCategoryCode, type CategoryCode } from "@/lib/data";
import { FILTERS, selectReports, type ExplorerFilter, type SortKey } from "@/lib/reports";

export function Explorer() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const [cat, setCat] = useState<CategoryCode | null>(() => {
    const m = params.get("motif");
    return isCategoryCode(m) ? m : null;
  });
  const [filter, setFilter] = useState<ExplorerFilter | null>(null);
  const [sort, setSort] = useState<SortKey>("date");

  const rows = useMemo(() => selectReports(REPORTS, { query, cat, filter, sort }), [query, cat, filter, sort]);
  const hasFilters = Boolean(query.trim() || cat || filter);

  // La recherche et le motif sont conservés dans l'adresse (lien partageable).
  useEffect(() => {
    const p = new URLSearchParams();
    if (query.trim()) p.set("q", query.trim());
    if (cat) p.set("motif", cat);
    const qs = p.toString();
    router.replace(pathname + (qs ? `?${qs}` : ""), { scroll: false });
  }, [query, cat, pathname, router]);

  const reset = () => {
    setQuery("");
    setCat(null);
    setFilter(null);
    document.getElementById("q")?.focus();
  };

  return (
    <>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <Label htmlFor="q">Entreprise, poste, ville ou plateforme</Label>
        <Input
          id="q"
          type="search"
          autoComplete="off"
          placeholder="ex. Data Analyst, Lyon, Indeed"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      <div className="mt-4 mb-6 space-y-2">
        <div role="group" aria-label="Motif" className="flex flex-wrap gap-2">
          {[{ code: null, label: "Tous les motifs" }, ...CATEGORIES].map((c) => (
            <Button key={c.code ?? "all"} type="button" variant="chip" aria-pressed={cat === c.code} onClick={() => setCat(c.code)}>
              {c.label}
            </Button>
          ))}
        </div>
        <div role="group" aria-label="Critères" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Button
              key={f.id}
              type="button"
              variant="chipAlt"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(filter === f.id ? null : f.id)}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border pb-3 text-sm text-muted-foreground">
        <span aria-live="polite">{rows.length} résultat(s)</span>
        <span className="flex max-w-full flex-wrap items-center gap-x-4 gap-y-2">
          {hasFilters && (
            <Button type="button" variant="link" className="min-h-10 text-sm" onClick={reset}>
              Réinitialiser les filtres
            </Button>
          )}
          <label htmlFor="sort">Trier par</label>
          <NativeSelect id="sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="date">Plus récents</option>
            <option value="obs">Plus d&apos;observations</option>
          </NativeSelect>
        </span>
      </div>

      <ol>
        {rows.map((r) => (
          <ReportRow key={r.id} report={r} />
        ))}
      </ol>

      {rows.length === 0 && (
        <div className="py-8 text-[#b5b5b5]">
          <p className="mb-3">Aucun signalement ne correspond. Si vous avez repéré cette offre, vous pouvez la signaler.</p>
          <Button asChild size="sm">
            <Link href="/signaler/">Signaler une offre</Link>
          </Button>
        </div>
      )}
      <p className="mt-6 text-[13px] text-subtle">Prototype : entreprises et signalements fictifs.</p>
    </>
  );
}
