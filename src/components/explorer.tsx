"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { ReportRow } from "@/components/report-row";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { CATEGORIES, REPORTS, SIZES, isCategoryCode, sizeLabel, type CompanySize, type ContractType } from "@/lib/data";
import {
  EMPTY_QUERY,
  PERIOD_OPTIONS,
  STATUS_OPTIONS,
  activeFilterCount,
  cityOptions,
  contractOptions,
  sectorOptions,
  selectReports,
  sizeOptions,
  type ExplorerQuery,
  type Period,
  type SortKey,
  type StatusFilter,
} from "@/lib/reports";

// Options proposées : uniquement les valeurs présentes dans les signalements publiés.
const CITIES = cityOptions(REPORTS);
const SECTORS = sectorOptions(REPORTS);
const SIZE_CODES = sizeOptions(REPORTS);
const CONTRACTS = contractOptions(REPORTS);

const oneOf = <T extends string>(value: string | null, allowed: readonly T[]): T | null =>
  value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : null;

/** Lit l'état des filtres depuis l'adresse ; toute valeur inconnue est ignorée. */
function fromParams(p: URLSearchParams): ExplorerQuery {
  const motif = p.get("motif");
  const statut = p.get("statut");
  const periode = p.get("periode");
  return {
    query: p.get("q") ?? "",
    cat: isCategoryCode(motif) ? motif : null,
    city: oneOf(p.get("lieu"), CITIES),
    sector: oneOf(p.get("secteur"), SECTORS),
    size: oneOf<CompanySize>(p.get("taille"), SIZE_CODES),
    contract: oneOf<ContractType>(p.get("contrat"), CONTRACTS),
    status: STATUS_OPTIONS.some((o) => o.value === statut) ? (statut as StatusFilter) : null,
    period: PERIOD_OPTIONS.some((o) => o.value === periode) ? (periode as Period) : null,
    doc: p.get("justificatifs") === "1",
    repub: p.get("republication") === "1",
    multi: p.get("observations") === "5",
    sort: p.get("tri") === "obs" ? "obs" : "date",
  };
}

function toParams(q: ExplorerQuery): string {
  const p = new URLSearchParams();
  if (q.query.trim()) p.set("q", q.query.trim());
  if (q.cat) p.set("motif", q.cat);
  if (q.city) p.set("lieu", q.city);
  if (q.sector) p.set("secteur", q.sector);
  if (q.size) p.set("taille", q.size);
  if (q.contract) p.set("contrat", q.contract);
  if (q.status) p.set("statut", q.status);
  if (q.period) p.set("periode", q.period);
  if (q.doc) p.set("justificatifs", "1");
  if (q.repub) p.set("republication", "1");
  if (q.multi) p.set("observations", "5");
  if (q.sort === "obs") p.set("tri", "obs");
  return p.toString();
}

/** Liste déroulante de filtre, avec libellé visible et option « tous ». */
function FilterSelect({
  id,
  label,
  allLabel,
  value,
  options,
  onChange,
  className,
}: {
  id: string;
  label: string;
  allLabel: string;
  value: string | null;
  options: { value: string; label: string }[];
  onChange: (value: string | null) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">{allLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}

const CHECKS: { key: "doc" | "repub" | "multi"; label: string }[] = [
  { key: "doc", label: "Avec justificatifs publiés" },
  { key: "repub", label: "Republication constatée" },
  { key: "multi", label: "5 observations ou plus" },
];

export function Explorer() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState<ExplorerQuery>(() => fromParams(params));

  const rows = useMemo(() => selectReports(REPORTS, q), [q]);
  const active = activeFilterCount(q);
  const update = (patch: Partial<ExplorerQuery>) => setQ((s) => ({ ...s, ...patch }));
  const toggle = (key: "doc" | "repub" | "multi", value: boolean) =>
    setQ((s) => {
      const next = { ...s };
      next[key] = value;
      return next;
    });

  // Les filtres sont conservés dans l'adresse : la page peut être partagée ou rechargée.
  useEffect(() => {
    const qs = toParams(q);
    router.replace(pathname + (qs ? `?${qs}` : ""), { scroll: false });
  }, [q, pathname, router]);

  const clear = () => {
    setQ((s) => ({ ...EMPTY_QUERY, sort: s.sort }));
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
          value={q.query}
          onChange={(e) => update({ query: e.target.value })}
        />
      </form>

      <fieldset className="mt-5 min-w-0">
        <legend className="sr-only">Filtres</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <FilterSelect
            id="f-motif"
            label="Motif"
            allLabel="Tous les motifs"
            className="col-span-2 sm:col-span-1"
            value={q.cat}
            options={CATEGORIES.map((c) => ({ value: c.code, label: c.label }))}
            onChange={(v) => update({ cat: isCategoryCode(v) ? v : null })}
          />
          <FilterSelect
            id="f-lieu"
            label="Lieu"
            allLabel="Tous les lieux"
            value={q.city}
            options={CITIES.map((c) => ({ value: c, label: c }))}
            onChange={(v) => update({ city: v })}
          />
          <FilterSelect
            id="f-secteur"
            label="Secteur"
            allLabel="Tous les secteurs"
            value={q.sector}
            options={SECTORS.map((c) => ({ value: c, label: c }))}
            onChange={(v) => update({ sector: v })}
          />
          <FilterSelect
            id="f-contrat"
            label="Type de contrat"
            allLabel="Tous les contrats"
            value={q.contract}
            options={CONTRACTS.map((c) => ({ value: c, label: c }))}
            onChange={(v) => update({ contract: oneOf<ContractType>(v, CONTRACTS) })}
          />
          <FilterSelect
            id="f-taille"
            label="Taille de l'entreprise"
            allLabel="Toutes les tailles"
            value={q.size}
            options={SIZES.filter((s) => SIZE_CODES.includes(s.code)).map((s) => ({ value: s.code, label: `${s.code} : ${sizeLabel(s.code).toLowerCase()}` }))}
            onChange={(v) => update({ size: oneOf<CompanySize>(v, SIZE_CODES) })}
          />
          <FilterSelect
            id="f-statut"
            label="Statut"
            allLabel="Tous les statuts"
            value={q.status}
            options={STATUS_OPTIONS}
            onChange={(v) => update({ status: oneOf<StatusFilter>(v, STATUS_OPTIONS.map((o) => o.value)) })}
          />
          <FilterSelect
            id="f-periode"
            label="Signalé depuis"
            allLabel="Toute période"
            value={q.period}
            options={PERIOD_OPTIONS}
            onChange={(v) => update({ period: oneOf<Period>(v, PERIOD_OPTIONS.map((o) => o.value)) })}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          {CHECKS.map((c) => (
            <div key={c.key} className="flex items-center gap-2.5">
              <Checkbox id={`f-${c.key}`} checked={q[c.key]} onCheckedChange={(v) => toggle(c.key, v === true)} className="mt-0" />
              <label htmlFor={`f-${c.key}`} className="cursor-pointer text-[15px] text-[#c8c8c8]">
                {c.label}
              </label>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="mt-7 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-b border-border pb-3">
        <p aria-live="polite" className="flex min-h-11 flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
          <span className="text-foreground">
            {rows.length} {rows.length > 1 ? "offres" : "offre"}
            {rows.length === REPORTS.length ? " signalées au total" : ` sur ${REPORTS.length} au total`}
          </span>
          {active > 0 && (
            <Button type="button" variant="link" className="min-h-11 text-sm" onClick={clear}>
              Effacer les filtres ({active})
            </Button>
          )}
        </p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <label htmlFor="sort" className="whitespace-nowrap">
            Trier par
          </label>
          <NativeSelect id="sort" value={q.sort} onChange={(e) => update({ sort: e.target.value as SortKey })}>
            <option value="date">Plus récents</option>
            <option value="obs">Plus d&apos;observations</option>
          </NativeSelect>
        </div>
      </div>

      <ul>
        {rows.map((r) => (
          <ReportRow key={r.id} report={r} />
        ))}
      </ul>

      {rows.length === 0 && (
        <div className="py-8 text-[#b5b5b5]">
          <p className="mb-3">
            Aucun signalement ne correspond à ces critères.
            {active > 0 ? " Essayez d'élargir les filtres." : " Si vous avez repéré cette offre, vous pouvez la signaler."}
          </p>
          <div className="flex flex-wrap gap-3">
            {active > 0 && (
              <Button type="button" variant="outline" size="sm" onClick={clear}>
                Effacer les filtres
              </Button>
            )}
            <Button asChild size="sm">
              <Link href="/signaler/">Signaler une offre</Link>
            </Button>
          </div>
        </div>
      )}
      <p className="mt-6 text-[13px] text-subtle">Prototype : entreprises et signalements fictifs.</p>
    </>
  );
}
