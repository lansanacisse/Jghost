"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { ReportRow } from "@/components/report-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { CATEGORIES, REPORTS, isCategoryCode, type CategoryCode } from "@/lib/data";
import { matches } from "@/lib/reports";

const LATEST = REPORTS.slice(0, 5);

export function LatestReports() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CategoryCode | null>(null);

  const rows = useMemo(() => LATEST.filter((r) => (!cat || r.cat === cat) && matches(r, query)), [cat, query]);

  // L'explorateur reprend la recherche en cours, sur l'ensemble des signalements.
  const explorerHref = useMemo(() => {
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
        <Link href={explorerHref} className="inline-flex min-h-11 items-center text-[15px] text-brand">
          Tous les signalements
        </Link>
      </div>

      <form
        role="search"
        className="grid gap-3 sm:grid-cols-[1fr_240px]"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(explorerHref);
        }}
      >
        <div className="min-w-0">
          <Label htmlFor="q">Rechercher</Label>
          <Input
            id="q"
            type="search"
            autoComplete="off"
            placeholder="Entreprise, poste, ville, plateforme"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="min-w-0">
          <Label htmlFor="motif">Motif</Label>
          <NativeSelect
            id="motif"
            className="[&_select]:h-12"
            value={cat ?? ""}
            onChange={(e) => setCat(isCategoryCode(e.target.value) ? e.target.value : null)}
          >
            <option value="">Tous les motifs</option>
            {CATEGORIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      </form>

      <p aria-live="polite" className="mt-5 mb-2 text-sm text-muted-foreground">
        {query.trim() || cat
          ? `${rows.length} ${rows.length > 1 ? "offres" : "offre"} parmi les 5 dernières, sur ${REPORTS.length} au total`
          : `${REPORTS.length} offres signalées au total. Les 5 plus récentes :`}
      </p>
      <ul className="border-t border-border">
        {rows.map((r) => (
          <ReportRow key={r.id} report={r} />
        ))}
      </ul>

      {rows.length === 0 && (
        <div className="py-8 text-[#b5b5b5]">
          <p className="mb-3">Aucun des 5 derniers signalements ne correspond. La recherche peut porter sur tous les signalements.</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="sm">
              <Link href={explorerHref}>Chercher dans tous les signalements</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery("");
                setCat(null);
              }}
            >
              Effacer
            </Button>
          </div>
        </div>
      )}
      <p className="mt-6 text-[13px] text-subtle">Prototype : entreprises et signalements fictifs.</p>
    </>
  );
}
