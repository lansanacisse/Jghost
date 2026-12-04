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
  query: string;
  cat: CategoryCode | null;
  city: string | null;
  sector: string | null;
  size: CompanySize | null;
  contract: ContractType | null;
  status: StatusFilter | null;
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
  cat: null,
  city: null,
  sector: null,
  size: null,
  contract: null,
  status: null,
  period: null,
  doc: false,
  repub: false,
  multi: false,
  sort: "date",
};

/** Nombre de filtres actifs (hors recherche texte et tri). */
export const activeFilterCount = (q: ExplorerQuery): number =>
  [q.cat, q.city, q.sector, q.size, q.contract, q.status, q.period, q.doc || null, q.repub || null, q.multi || null].filter(Boolean)
    .length;

export function selectReports(reports: Report[], q: ExplorerQuery): Report[] {
  // Les données de démonstration datent de fin novembre 2026 : la période se mesure
  // à partir du signalement le plus récent plutôt que de la date du jour.
  const ref = Math.max(...reports.map((r) => Date.parse(r.date)));
  const withinPeriod = (r: Report) => !q.period || (ref - Date.parse(r.date)) / 86_400_000 <= Number(q.period);

  return reports
    .filter(
      (r) =>
        (!q.cat || r.cat === q.cat) &&
        (!q.city || r.city === q.city) &&
        (!q.sector || r.sector === q.sector) &&
        (!q.size || r.size === q.size) &&
        (!q.contract || r.contractType === q.contract) &&
        (!q.status || r.status === q.status) &&
        withinPeriod(r) &&
        (!q.doc || r.doc) &&
        (!q.repub || r.repub) &&
        (!q.multi || r.obs >= 5) &&
        matches(r, q.query),
    )
    .sort((a, b) => (q.sort === "obs" ? b.obs - a.obs : b.date.localeCompare(a.date)));
}

export function summarize(reports: Report[]): string {
  const obs = reports.reduce((sum, r) => sum + r.obs, 0);
  const contested = reports.filter((r) => r.status === "CONTESTED").length;
  const n = reports.length;
  const base = `${n} signalement${n > 1 ? "s" : ""}, ${obs} observation${obs > 1 ? "s" : ""}`;
  return contested ? `${base}, dont ${contested} contesté${contested > 1 ? "s" : ""}` : base;
}
