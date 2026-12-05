import type { CategoryCode, ContractType, Report } from "./data";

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
/** Valeurs distinctes présentes dans les données, triées : seules les options qui donnent des résultats sont proposées. */
/** Valeurs distinctes non vides, triées (une ville ou un secteur non renseigné n'est pas proposé). */
const distinct = <T extends string>(values: T[]): T[] => [...new Set(values)].filter(Boolean).sort((a, b) => a.localeCompare(b, "fr"));

export const cityOptions = (reports: Report[]): string[] => distinct(reports.map((r) => r.city));
export const sectorOptions = (reports: Report[]): string[] => distinct(reports.map((r) => r.sector));
export const contractOptions = (reports: Report[]): ContractType[] => distinct(reports.map((r) => r.contractType));

export interface ExplorerQuery {
  /** Poste, entreprise ou plateforme. */
  query: string;
  /** Ville ou région saisie dans la barre de recherche. */
  where: string;
  cats: CategoryCode[];
  cities: string[];
  sectors: string[];
  contracts: ContractType[];
  sort: SortKey;
}

export const EMPTY_QUERY: ExplorerQuery = {
  query: "",
  where: "",
  cats: [],
  cities: [],
  sectors: [],
  contracts: [],
  sort: "date",
};

/** La ville contient le lieu saisi. */
export function matchesWhere(report: Report, where: string): boolean {
  if (!where.trim()) return true;
  return normalize(report.city).includes(normalize(where));
}

/** Nombre de critères cochés dans le panneau « Affiner » (hors barre de recherche et tri). */
export const activeFilterCount = (q: ExplorerQuery): number =>
  q.cats.length +
  q.cities.length +
  q.sectors.length +
  q.contracts.length;

const within = <T,>(selected: T[], value: T) => selected.length === 0 || selected.includes(value);

export function selectReports(reports: Report[], q: ExplorerQuery): Report[] {
  return reports
    .filter(
      (r) =>
        within(q.cats, r.cat) &&
        within(q.cities, r.city) &&
        within(q.sectors, r.sector) &&
        within(q.contracts, r.contractType) &&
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

/** Délai à partir duquel une offre est considérée « toujours diffusée après plusieurs mois ». */
export const LONG_RUNNING_DAYS = 90;

const daysBetween = (from: string, to: string): number => (Date.parse(to) - Date.parse(from)) / 86_400_000;

export interface SiteStats {
  /** Offres signalées et publiées. */
  offers: number;
  /** Entreprises distinctes concernées. */
  companies: number;
  /** Signalements contenant au moins un fait vérifié par la modération. */
  verified: number;
  /** Offres encore observées en ligne au moins LONG_RUNNING_DAYS jours après leur première observation. */
  longRunning: number;
  /** Signalements ayant reçu une réponse de l'entreprise. */
  replies: number;
}

/** Chiffres clés affichés sur l'accueil, calculés à partir des signalements publiés. */
export function siteStats(reports: Report[]): SiteStats {
  const longRunning = reports.filter((r) => {
    const dates = [...r.history.map((h) => h.date), r.date].sort();
    return daysBetween(dates[0] ?? r.date, dates[dates.length - 1] ?? r.date) >= LONG_RUNNING_DAYS;
  });
  return {
    offers: reports.length,
    companies: new Set(reports.map((r) => r.company)).size,
    verified: reports.filter((r) => r.observations.some((o) => o.kind === "verified")).length,
    longRunning: longRunning.length,
    replies: reports.filter((r) => r.reply !== null).length,
  };
}
