import { SIZES, type CategoryCode, type CompanySize, type ContractType, type Report } from "./data";

/** Minuscules sans accents, pour une recherche tolérante. */
export const normalize = (s: string): string =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Tous les mots de la requête doivent figurer dans l'intitulé, l'entreprise, la ville ou la plateforme. */
export function matches(report: Report, query: string): boolean {
  if (!query.trim()) return true;
  const hay = normalize([report.title, report.company, report.city, report.platform].join(" "));
  return normalize(query).split(/\s+/).every((word) => hay.includes(word));
}

/** 2026-11-24 → 24/11/2026 */
export const frDate = (iso: string): string => iso.split("-").reverse().join("/");

export type SortKey = "date" | "obs";
export type StatusFilter = "PUBLISHED" | "CONTESTED";
export type Period = "10" | "30";

export const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "PUBLISHED", label: "Publiés" },
  { value: "CONTESTED", label: "Contestés" },
];

export const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: "10", label: "10 derniers jours" },
  { value: "30", label: "30 derniers jours" },
];

/** Valeurs distinctes présentes dans les données, triées : seules les options qui donnent des résultats sont proposées. */
const distinct = <T extends string>(values: T[]): T[] => [...new Set(values)].sort((a, b) => a.localeCompare(b, "fr"));

export const cityOptions = (reports: Report[]): string[] => distinct(reports.map((r) => r.city));
export const sectorOptions = (reports: Report[]): string[] => distinct(reports.map((r) => r.sector));
export const contractOptions = (reports: Report[]): ContractType[] => distinct(reports.map((r) => r.contractType));
export const sizeOptions = (reports: Report[]): CompanySize[] =>
  SIZES.map((s) => s.code).filter((code) => reports.some((r) => r.size === code));

export interface ExplorerQuery {
  /** Poste, entreprise ou plateforme. */
  query: string;
  /** Ville ou région saisie dans la barre de recherche. */
  where: string;
  cats: CategoryCode[];
  cities: string[];
  sectors: string[];
  sizes: CompanySize[];
  contracts: ContractType[];
  statuses: StatusFilter[];
  period: Period | null;
  /** Justificatifs publiés. */
  doc: boolean;
  /** Republication constatée. */
  repub: boolean;
  /** Au moins 5 observations. */
  multi: boolean;
  sort: SortKey;
}

export const EMPTY_QUERY: ExplorerQuery = {
  query: "",
  where: "",
  cats: [],
  cities: [],
  sectors: [],
  sizes: [],
  contracts: [],
  statuses: [],
  period: null,
  doc: false,
  repub: false,
  multi: false,
  sort: "date",
};

/** La ville ou la région contient le lieu saisi. */
export function matchesWhere(report: Report, where: string): boolean {
  if (!where.trim()) return true;
  return normalize(`${report.city} ${report.region}`).includes(normalize(where));
}

/** Nombre de critères cochés dans le panneau « Affiner » (hors barre de recherche et tri). */
export const activeFilterCount = (q: ExplorerQuery): number =>
  q.cats.length +
  q.cities.length +
  q.sectors.length +
  q.sizes.length +
  q.contracts.length +
  q.statuses.length +
  [q.period, q.doc || null, q.repub || null, q.multi || null].filter(Boolean).length;

const within = <T,>(selected: T[], value: T) => selected.length === 0 || selected.includes(value);

export function selectReports(reports: Report[], q: ExplorerQuery): Report[] {
  // Les données de démonstration datent de fin novembre 2026 : la période se mesure
  // à partir du signalement le plus récent plutôt que de la date du jour.
  const ref = Math.max(...reports.map((r) => Date.parse(r.date)));
  const withinPeriod = (r: Report) => !q.period || (ref - Date.parse(r.date)) / 86_400_000 <= Number(q.period);

  return reports
    .filter(
      (r) =>
        within(q.cats, r.cat) &&
        within(q.cities, r.city) &&
        within(q.sectors, r.sector) &&
        within(q.sizes, r.size) &&
        within(q.contracts, r.contractType) &&
        within(q.statuses, r.status as StatusFilter) &&
        withinPeriod(r) &&
        (!q.doc || r.doc) &&
        (!q.repub || r.repub) &&
        (!q.multi || r.obs >= 5) &&
        matches(r, q.query) &&
        matchesWhere(r, q.where),
    )
    .sort((a, b) => (q.sort === "obs" ? b.obs - a.obs : b.date.localeCompare(a.date)));
}

/**
 * Nombre d'offres obtenues si l'on cochait uniquement cette valeur dans sa rubrique,
 * les autres critères restant inchangés.
 */
export const facetCount = (reports: Report[], q: ExplorerQuery, patch: Partial<ExplorerQuery>): number =>
  selectReports(reports, { ...q, ...patch }).length;
