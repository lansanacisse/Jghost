import type { CategoryCode, Report } from "./data";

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

export type ExplorerFilter = "recent" | "doc" | "cont" | "multi" | "repub";
export type SortKey = "date" | "obs";

export const FILTERS: { id: ExplorerFilter; label: string }[] = [
  { id: "recent", label: "Moins de 10 jours" },
  { id: "doc", label: "Avec justificatifs" },
  { id: "cont", label: "Contestés" },
  { id: "multi", label: "5 observations ou plus" },
  { id: "repub", label: "Republication constatée" },
];

/** Les données de démonstration datent de fin novembre 2026 : l'ancienneté se mesure à partir du signalement le plus récent. */
export function filterTest(filter: ExplorerFilter, reports: Report[]): (r: Report) => boolean {
  const ref = Math.max(...reports.map((r) => Date.parse(r.date)));
  switch (filter) {
    case "recent":
      return (r) => (ref - Date.parse(r.date)) / 86_400_000 <= 10;
    case "doc":
      return (r) => r.doc;
    case "cont":
      return (r) => r.status === "CONTESTED";
    case "multi":
      return (r) => r.obs >= 5;
    case "repub":
      return (r) => r.repub;
  }
}

export interface ExplorerQuery {
  query: string;
  cat: CategoryCode | null;
  filter: ExplorerFilter | null;
  sort: SortKey;
}

export function selectReports(reports: Report[], q: ExplorerQuery): Report[] {
  const test = q.filter ? filterTest(q.filter, reports) : () => true;
  return reports
    .filter((r) => (!q.cat || r.cat === q.cat) && test(r) && matches(r, q.query))
    .sort((a, b) => (q.sort === "obs" ? b.obs - a.obs : b.date.localeCompare(a.date)));
}

export function summarize(reports: Report[]): string {
  const obs = reports.reduce((sum, r) => sum + r.obs, 0);
  const contested = reports.filter((r) => r.status === "CONTESTED").length;
  return `${reports.length} signalement(s) · ${obs} observations · ${contested} contesté(s)`;
}
