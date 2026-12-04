"use client";

import { ChevronDownIcon, MapPinIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";

import { ReportCard } from "@/components/report-row";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NativeSelect } from "@/components/ui/native-select";
import { CATEGORIES, REPORTS, isCategoryCode, sizeLabel, type CompanySize, type ContractType } from "@/lib/data";
import {
  EMPTY_QUERY,
  PERIOD_OPTIONS,
  STATUS_OPTIONS,
  activeFilterCount,
  cityOptions,
  contractOptions,
  facetCount,
  sectorOptions,
  selectReports,
  sizeOptions,
  type ExplorerQuery,
  type Period,
  type SortKey,
  type StatusFilter,
} from "@/lib/reports";
import { cn } from "@/lib/utils";

// Options proposées : uniquement les valeurs présentes dans les signalements publiés.
const CITIES = cityOptions(REPORTS);
const SECTORS = sectorOptions(REPORTS);
const SIZE_CODES = sizeOptions(REPORTS);
const CONTRACTS = contractOptions(REPORTS);
const STATUSES = STATUS_OPTIONS.map((o) => o.value);

type ListKey = "cats" | "cities" | "sectors" | "sizes" | "contracts" | "statuses";

/** Valeurs répétées dans l'adresse (?lieu=Paris&lieu=Lyon) ; toute valeur inconnue est ignorée. */
const allOf = <T extends string>(p: URLSearchParams, name: string, allowed: readonly T[]): T[] =>
  [...new Set(p.getAll(name))].filter((v): v is T => (allowed as readonly string[]).includes(v));

function fromParams(p: URLSearchParams): ExplorerQuery {
  const periode = p.get("periode");
  return {
    query: p.get("q") ?? "",
    where: p.get("ou") ?? "",
    cats: p.getAll("motif").filter(isCategoryCode),
    cities: allOf(p, "lieu", CITIES),
    sectors: allOf(p, "secteur", SECTORS),
    sizes: allOf<CompanySize>(p, "taille", SIZE_CODES),
    contracts: allOf<ContractType>(p, "contrat", CONTRACTS),
    statuses: allOf<StatusFilter>(p, "statut", STATUSES),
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
  if (q.where.trim()) p.set("ou", q.where.trim());
  const lists: [string, string[]][] = [
    ["motif", q.cats],
    ["lieu", q.cities],
    ["secteur", q.sectors],
    ["taille", q.sizes],
    ["contrat", q.contracts],
    ["statut", q.statuses],
  ];
  for (const [name, values] of lists) for (const v of values) p.append(name, v);
  if (q.period) p.set("periode", q.period);
  if (q.doc) p.set("justificatifs", "1");
  if (q.repub) p.set("republication", "1");
  if (q.multi) p.set("observations", "5");
  if (q.sort === "obs") p.set("tri", "obs");
  return p.toString();
}

/** Rubrique dépliable du panneau « Affiner la recherche ». */
function Section({ title, selected = 0, defaultOpen = false, children }: { title: string; selected?: number; defaultOpen?: boolean; children: React.ReactNode }) {
  // Ouverte au chargement si elle est utile ; ensuite, seul l'utilisateur la plie ou la déplie.
  const [initiallyOpen] = useState(defaultOpen || selected > 0);
  return (
    <details open={initiallyOpen || undefined} className="group border-b border-border">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
        <span>
          {title}
          {selected > 0 && <span className="ml-1.5 font-normal text-brand">({selected})</span>}
        </span>
        <ChevronDownIcon className="size-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <fieldset className="min-w-0 pb-4">
        <legend className="sr-only">{title}</legend>
        {children}
      </fieldset>
    </details>
  );
}

/** Case à cocher d'une option, suivie du nombre d'offres correspondantes. */
function Option({ label, count, checked, onChange }: { label: string; count?: number; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  const empty = count === 0 && !checked;
  return (
    <div className={cn("flex min-h-10 items-center gap-3", empty && "opacity-50")}>
      <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChange(v === true)} className="mt-0" />
      <label htmlFor={id} className="flex-1 cursor-pointer text-[15px] text-[#c8c8c8]">
        {label}
        {count !== undefined && <span className="ml-1 text-subtle">({count})</span>}
      </label>
    </div>
  );
}

export function Explorer() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState<ExplorerQuery>(() => fromParams(params));
  // La barre de recherche n'est appliquée qu'à l'envoi du formulaire.
  const [draft, setDraft] = useState({ query: q.query, where: q.where });
  const [panelOpen, setPanelOpen] = useState(false);

  const rows = useMemo(() => selectReports(REPORTS, q), [q]);
  const active = activeFilterCount(q);
  const update = (patch: Partial<ExplorerQuery>) => setQ((s) => ({ ...s, ...patch }));

  const toggleIn = <K extends ListKey>(key: K, value: ExplorerQuery[K][number], on: boolean) =>
    setQ((s) => {
      const list = s[key] as string[];
      const next = on ? [...list, value] : list.filter((v) => v !== value);
      return { ...s, [key]: next };
    });

  /** Une option de liste : cochée, et nombre d'offres si on ne cochait qu'elle dans sa rubrique. */
  const option = <K extends ListKey>(key: K, value: ExplorerQuery[K][number], label: string) => (
    <Option
      key={value}
      label={label}
      count={facetCount(REPORTS, q, { [key]: [value] })}
      checked={(q[key] as string[]).includes(value)}
      onChange={(on) => toggleIn(key, value, on)}
    />
  );

  // Les critères sont conservés dans l'adresse : la page peut être partagée ou rechargée.
  useEffect(() => {
    const qs = toParams(q);
    router.replace(pathname + (qs ? `?${qs}` : ""), { scroll: false });
  }, [q, pathname, router]);

  const clear = () => setQ((s) => ({ ...EMPTY_QUERY, query: s.query, where: s.where, sort: s.sort }));
  const resetAll = () => {
    setDraft({ query: "", where: "" });
    setQ((s) => ({ ...EMPTY_QUERY, sort: s.sort }));
  };

  const searched = [q.query.trim(), q.where.trim()].filter(Boolean).join(", ");

  return (
    <>
      <form
        role="search"
        aria-label="Rechercher une offre signalée"
        className="grid overflow-hidden rounded-md border border-[#3a3a3a] bg-card sm:grid-cols-[1fr_1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          update({ query: draft.query, where: draft.where });
          document.getElementById("resultats")?.focus({ preventScroll: true });
        }}
      >
        <div className="relative border-b border-border sm:border-r sm:border-b-0">
          <label htmlFor="q" className="sr-only">
            Poste, entreprise ou plateforme
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="q"
            type="search"
            autoComplete="off"
            placeholder="Poste, entreprise ou plateforme"
            value={draft.query}
            onChange={(e) => setDraft((d) => ({ ...d, query: e.target.value }))}
            className="h-14 w-full bg-transparent pr-4 pl-12 text-base placeholder:text-subtle focus-visible:outline-offset-[-2px]"
          />
        </div>
        <div className="relative border-b border-border sm:border-b-0">
          <label htmlFor="ou" className="sr-only">
            Ville ou région
          </label>
          <MapPinIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="ou"
            type="search"
            autoComplete="off"
            placeholder="Ville ou région"
            value={draft.where}
            onChange={(e) => setDraft((d) => ({ ...d, where: e.target.value }))}
            className="h-14 w-full bg-transparent pr-4 pl-12 text-base placeholder:text-subtle focus-visible:outline-offset-[-2px]"
          />
        </div>
        <div className="p-2">
          <Button type="submit" className="h-12 w-full px-6 sm:w-auto">
            Rechercher
          </Button>
        </div>
      </form>

      <div className="mt-8 grid gap-x-10 gap-y-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div>
          <Button
            type="button"
            variant="outline"
            className="w-full lg:hidden"
            aria-expanded={panelOpen}
            aria-controls="affiner"
            onClick={() => setPanelOpen((o) => !o)}
          >
            Affiner la recherche{active > 0 ? ` (${active})` : ""}
          </Button>
          <aside id="affiner" aria-labelledby="h-affiner" className={cn("mt-4 lg:mt-0 lg:block", panelOpen ? "block" : "hidden")}>
            <div className="flex min-h-11 items-center justify-between gap-3 border-b border-border">
              <h2 id="h-affiner" className="font-sans text-base font-semibold">
                Affiner la recherche
              </h2>
              {active > 0 && (
                <Button type="button" variant="link" className="min-h-11 px-0 text-sm" onClick={clear}>
                  Effacer ({active})
                </Button>
              )}
            </div>

            <Section title="Motif" selected={q.cats.length} defaultOpen>
              {CATEGORIES.map((c) => option("cats", c.code, c.label))}
            </Section>
            <Section title="Lieu" selected={q.cities.length} defaultOpen>
              {CITIES.map((c) => option("cities", c, c))}
            </Section>
            <Section title="Type de contrat" selected={q.contracts.length} defaultOpen>
              {CONTRACTS.map((c) => option("contracts", c, c))}
            </Section>
            <Section title="Secteur" selected={q.sectors.length}>
              {SECTORS.map((c) => option("sectors", c, c))}
            </Section>
            <Section title="Taille de l'entreprise" selected={q.sizes.length}>
              {SIZE_CODES.map((c) => option("sizes", c, `${c}, ${sizeLabel(c).toLowerCase()}`))}
            </Section>
            <Section title="Statut" selected={q.statuses.length}>
              {STATUS_OPTIONS.map((o) => option("statuses", o.value, o.label))}
            </Section>
            <Section title="Signalé depuis" selected={q.period ? 1 : 0}>
              {[{ value: null, label: "Toute période" }, ...PERIOD_OPTIONS].map((o) => (
                <label key={o.label} className="flex min-h-10 cursor-pointer items-center gap-3 text-[15px] text-[#c8c8c8]">
                  <input
                    type="radio"
                    name="periode"
                    checked={q.period === o.value}
                    onChange={() => update({ period: o.value as Period | null })}
                    className="size-4 accent-[#8fcfa3]"
                  />
                  {o.label}
                </label>
              ))}
            </Section>
            <Section title="Autres critères" selected={[q.doc, q.repub, q.multi].filter(Boolean).length}>
              <Option label="Avec justificatifs publiés" count={facetCount(REPORTS, q, { doc: true })} checked={q.doc} onChange={(v) => update({ doc: v })} />
              <Option label="Republication constatée" count={facetCount(REPORTS, q, { repub: true })} checked={q.repub} onChange={(v) => update({ repub: v })} />
              <Option label="5 observations ou plus" count={facetCount(REPORTS, q, { multi: true })} checked={q.multi} onChange={(v) => update({ multi: v })} />
            </Section>
          </aside>
        </div>

        <section aria-labelledby="h-resultats" className="min-w-0">
          <h2 id="h-resultats" className="sr-only">
            Résultats
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border pb-3">
            <p id="resultats" tabIndex={-1} aria-live="polite" className="min-h-11 content-center text-sm text-muted-foreground outline-none">
              <span className="text-foreground">
                {rows.length} {rows.length > 1 ? "offres" : "offre"}
                {rows.length === REPORTS.length ? " signalées au total" : ` sur ${REPORTS.length} au total`}
              </span>
              {searched && <> pour « {searched} »</>}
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

          <ul aria-label="Offres signalées" className="mt-4 grid gap-3">
            {rows.map((r) => (
              <ReportCard key={r.id} report={r} />
            ))}
          </ul>

          {rows.length === 0 && (
            <div className="py-8 text-[#b5b5b5]">
              <p className="mb-3">
                Aucun signalement ne correspond à ces critères. Essayez d&apos;élargir la recherche. Si vous avez repéré cette
                offre, vous pouvez la signaler.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button type="button" variant="outline" size="sm" onClick={resetAll}>
                  Tout effacer
                </Button>
                <Button asChild size="sm">
                  <Link href="/signaler/">Signaler une offre</Link>
                </Button>
              </div>
            </div>
          )}
          <p className="mt-6 text-[13px] text-subtle">
            Seuls les signalements relus par la modération apparaissent ici. Prototype : entreprises et signalements fictifs.
          </p>
        </section>
      </div>
    </>
  );
}
