// Avis de candidats sur les processus de recrutement : types, libellés, validation et statistiques.

import type { ContractType } from "@/lib/data";

export type ReviewStatus = "PENDING" | "PUBLISHED" | "REJECTED";

/** Issue de la candidature. */
export type ReviewOutcome = "OFFER" | "REJECTED" | "NO_REPLY" | "WITHDREW" | "ONGOING";

/** Durée totale du processus, de la candidature à la dernière réponse. */
export type ReviewDuration = "LT1W" | "1_2W" | "3_4W" | "1_2M" | "GT2M";

/** Constats cochés par le candidat. */
export type ReviewTag =
  | "CLEAR_JOB"
  | "SALARY_EARLY"
  | "FEEDBACK"
  | "ON_TIME"
  | "RESPECTFUL"
  | "LONG_TEST"
  | "JOB_DIFFERENT"
  | "SALARY_LOWER"
  | "INAPPROPRIATE";

export const OUTCOMES: { code: ReviewOutcome; label: string }[] = [
  { code: "OFFER", label: "Offre reçue" },
  { code: "REJECTED", label: "Refus reçu" },
  { code: "NO_REPLY", label: "Pas de réponse" },
  { code: "WITHDREW", label: "Candidature retirée" },
  { code: "ONGOING", label: "Toujours en cours" },
];

export const DURATIONS: { code: ReviewDuration; label: string }[] = [
  { code: "LT1W", label: "Moins d'une semaine" },
  { code: "1_2W", label: "1 à 2 semaines" },
  { code: "3_4W", label: "3 à 4 semaines" },
  { code: "1_2M", label: "1 à 2 mois" },
  { code: "GT2M", label: "Plus de 2 mois" },
];

/** Constats proposés, positifs puis négatifs. */
export const TAGS: { code: ReviewTag; label: string; positive: boolean }[] = [
  { code: "CLEAR_JOB", label: "Poste et missions clairement présentés", positive: true },
  { code: "SALARY_EARLY", label: "Salaire indiqué dès le début", positive: true },
  { code: "FEEDBACK", label: "Retour reçu après chaque étape", positive: true },
  { code: "ON_TIME", label: "Délais annoncés respectés", positive: true },
  { code: "RESPECTFUL", label: "Échanges courtois et ponctuels", positive: true },
  { code: "LONG_TEST", label: "Test ou exercice long à faire chez soi", positive: false },
  { code: "JOB_DIFFERENT", label: "Poste différent de l'annonce", positive: false },
  { code: "SALARY_LOWER", label: "Salaire proposé inférieur à l'annonce", positive: false },
  { code: "INAPPROPRIATE", label: "Questions déplacées ou sans rapport avec le poste", positive: false },
];

export const outcomeLabel = (c: ReviewOutcome): string => OUTCOMES.find((o) => o.code === c)?.label ?? c;
export const durationLabel = (c: ReviewDuration): string => DURATIONS.find((o) => o.code === c)?.label ?? c;
export const tagLabel = (c: ReviewTag): string => TAGS.find((o) => o.code === c)?.label ?? c;

const OUTCOME_CODES = new Set<string>(OUTCOMES.map((o) => o.code));
const DURATION_CODES = new Set<string>(DURATIONS.map((o) => o.code));
const TAG_CODES = new Set<string>(TAGS.map((o) => o.code));
export const isOutcome = (v: string): v is ReviewOutcome => OUTCOME_CODES.has(v);
export const isDuration = (v: string): v is ReviewDuration => DURATION_CODES.has(v);
export const isTag = (v: string): v is ReviewTag => TAG_CODES.has(v);

/** Avis tel qu'il est publié (sans donnée privée). */
export interface Review {
  id: string;
  company: string;
  title: string;
  contractType: ContractType;
  city: string;
  /** Mois de candidature (AAAA-MM) ou null. */
  appliedMonth: string | null;
  /** Nombre d'entretiens passés. */
  interviews: number;
  duration: ReviewDuration | null;
  outcome: ReviewOutcome;
  /** Salaires bruts annuels en euros. */
  salaryAnnounced: number | null;
  salaryOffered: number | null;
  /** Note globale du processus, de 1 à 5. */
  rating: number;
  tags: ReviewTag[];
  comment: string;
  advice: string;
  /** Date de publication (ISO). */
  publishedAt: string;
}

/** Ce que le candidat envoie depuis le formulaire « Laisser un avis ». */
export interface ReviewSubmission {
  company: string;
  title: string;
  contract: ContractType;
  city: string;
  appliedMonth: string;
  interviews: number;
  duration: ReviewDuration | "";
  outcome: ReviewOutcome;
  salaryAnnounced: number | null;
  salaryOffered: number | null;
  rating: number;
  tags: ReviewTag[];
  comment: string;
  advice: string;
  /** E-mail facultatif, jamais publié. */
  email: string;
}

/** Avis vu par la modération. */
export interface ModReview extends Omit<Review, "publishedAt"> {
  status: ReviewStatus;
  email: string;
  submittedAt: string;
  publishedAt: string | null;
  decisionNote: string | null;
}

export type ReviewDecision = { kind: "publish" } | { kind: "reject"; note: string };

export const MIN_COMMENT = 30;
export const MAX_INTERVIEWS = 10;
export const MIN_SALARY = 5_000;
export const MAX_SALARY = 500_000;

/** Champs du formulaire, en texte tels que saisis. */
export interface ReviewDraft {
  company: string;
  title: string;
  contract: string;
  city: string;
  appliedMonth: string;
  interviews: string;
  duration: string;
  outcome: string;
  salaryAnnounced: string;
  salaryOffered: string;
  rating: string;
  tags: string[];
  comment: string;
  advice: string;
  email: string;
  accepted: boolean;
}

export type ReviewField =
  | "company"
  | "title"
  | "contract"
  | "appliedMonth"
  | "outcome"
  | "salaryAnnounced"
  | "salaryOffered"
  | "rating"
  | "comment"
  | "email"
  | "accepted";

/** Montant saisi (« 42 000 », « 42000 € », « 42k ») converti en euros ; null si vide, NaN si illisible. */
export function parseSalary(raw: string): number | null {
  const s = raw.trim().toLowerCase().replace(/[\s  €]/g, "").replace(",", ".");
  if (!s) return null;
  const k = s.endsWith("k");
  const n = Number(k ? s.slice(0, -1) : s);
  if (!Number.isFinite(n)) return Number.NaN;
  return Math.round(k ? n * 1000 : n);
}

const salaryOk = (n: number | null) => n === null || (Number.isFinite(n) && n >= MIN_SALARY && n <= MAX_SALARY);

/** Erreurs du formulaire d'avis, dans l'ordre d'affichage. `thisMonth` au format AAAA-MM. */
export function validateReview(d: ReviewDraft, thisMonth: string): { field: ReviewField; message: string }[] {
  const errors: { field: ReviewField; message: string }[] = [];
  if (!d.company.trim()) errors.push({ field: "company", message: "Indiquez le nom de l'entreprise." });
  if (!d.title.trim()) errors.push({ field: "title", message: "Indiquez l'intitulé du poste." });
  if (!d.contract) errors.push({ field: "contract", message: "Choisissez le type de contrat." });
  if (d.appliedMonth && (!/^\d{4}-\d{2}$/.test(d.appliedMonth) || d.appliedMonth > thisMonth))
    errors.push({ field: "appliedMonth", message: "Le mois de candidature doit être passé ou en cours (AAAA-MM)." });
  if (!isOutcome(d.outcome)) errors.push({ field: "outcome", message: "Indiquez l'issue de votre candidature." });
  const announced = parseSalary(d.salaryAnnounced);
  const offered = parseSalary(d.salaryOffered);
  const range = `entre ${MIN_SALARY.toLocaleString("fr-FR")} et ${MAX_SALARY.toLocaleString("fr-FR")} € brut par an`;
  if (!salaryOk(announced)) errors.push({ field: "salaryAnnounced", message: `Le salaire annoncé doit être ${range}, ou laissé vide.` });
  if (!salaryOk(offered)) errors.push({ field: "salaryOffered", message: `Le salaire proposé doit être ${range}, ou laissé vide.` });
  const rating = Number(d.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.push({ field: "rating", message: "Donnez une note de 1 à 5 au processus." });
  if (d.comment.trim().length < MIN_COMMENT)
    errors.push({ field: "comment", message: `Racontez votre expérience en ${MIN_COMMENT} caractères minimum.` });
  if (d.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()))
    errors.push({ field: "email", message: "Indiquez une adresse e-mail valide, ou laissez le champ vide." });
  if (!d.accepted) errors.push({ field: "accepted", message: "Cochez l'attestation et l'acceptation des conditions." });
  return errors;
}

/** Brouillon validé converti en envoi. À n'appeler qu'après validateReview sans erreur. */
export function draftToSubmission(d: ReviewDraft): ReviewSubmission {
  return {
    company: d.company.trim(),
    title: d.title.trim(),
    contract: d.contract as ContractType,
    city: d.city.trim(),
    appliedMonth: d.appliedMonth,
    interviews: Math.min(MAX_INTERVIEWS, Math.max(0, Number(d.interviews) || 0)),
    duration: isDuration(d.duration) ? d.duration : "",
    outcome: d.outcome as ReviewOutcome,
    salaryAnnounced: parseSalary(d.salaryAnnounced),
    salaryOffered: parseSalary(d.salaryOffered),
    rating: Number(d.rating),
    tags: d.tags.filter(isTag),
    comment: d.comment.trim(),
    advice: d.advice.trim(),
    email: d.email.trim(),
  };
}

/** « 42 000 € » */
export const euros = (n: number): string => `${n.toLocaleString("fr-FR")} €`;

/** « mars 2026 » à partir de « 2026-03 ». */
export function frMonth(month: string): string {
  const [y, m] = month.split("-").map(Number);
  if (!y || !m) return month;
  return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
}

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/** Avis dont l'entreprise, le poste ou la ville contiennent la recherche ; filtrés par issue si elle est donnée. */
export function filterReviews(reviews: Review[], query: string, outcome: ReviewOutcome | "" = ""): Review[] {
  const q = normalize(query);
  return reviews.filter(
    (r) => (!outcome || r.outcome === outcome) && (!q || normalize(`${r.company} ${r.title} ${r.city}`).includes(q)),
  );
}

export interface CompanySummary {
  company: string;
  count: number;
  /** Note moyenne arrondie au dixième. */
  rating: number;
  /** Part des candidatures ayant reçu une réponse (offre ou refus), en %, sur les processus terminés ; null si aucun. */
  replyRate: number | null;
  /** Salaire proposé médian, null si aucun n'est renseigné. */
  medianOffered: number | null;
  /** Nombre d'entretiens moyen, arrondi au dixième. */
  interviews: number;
}

const median = (values: number[]): number | null => {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  const hi = s[mid] ?? 0;
  return s.length % 2 ? hi : Math.round(((s[mid - 1] ?? hi) + hi) / 2);
};
const round1 = (n: number) => Math.round(n * 10) / 10;

/** Synthèse par entreprise, les plus commentées d'abord. */
export function summarizeByCompany(reviews: Review[]): CompanySummary[] {
  const groups = new Map<string, [Review, ...Review[]]>();
  for (const r of reviews) {
    const key = normalize(r.company);
    const group = groups.get(key);
    if (group) group.push(r);
    else groups.set(key, [r]);
  }
  return [...groups.values()]
    .map(([first, ...rest]): CompanySummary => {
      const list = [first, ...rest];
      const finished = list.filter((r) => r.outcome !== "ONGOING" && r.outcome !== "WITHDREW");
      const replied = finished.filter((r) => r.outcome === "OFFER" || r.outcome === "REJECTED").length;
      return {
        company: first.company,
        count: list.length,
        rating: round1(list.reduce((t, r) => t + r.rating, 0) / list.length),
        replyRate: finished.length ? Math.round((replied / finished.length) * 100) : null,
        medianOffered: median(list.map((r) => r.salaryOffered).filter((n): n is number => n !== null)),
        interviews: round1(list.reduce((t, r) => t + r.interviews, 0) / list.length),
      };
    })
    .sort((a, b) => b.count - a.count || b.rating - a.rating || a.company.localeCompare(b.company, "fr"));
}

/** Avis public tiré d'un dossier de modération. */
export function toPublicReview(r: ModReview): Review {
  return {
    id: r.id,
    company: r.company,
    title: r.title,
    contractType: r.contractType,
    city: r.city,
    appliedMonth: r.appliedMonth,
    interviews: r.interviews,
    duration: r.duration,
    outcome: r.outcome,
    salaryAnnounced: r.salaryAnnounced,
    salaryOffered: r.salaryOffered,
    rating: r.rating,
    tags: r.tags,
    comment: r.comment,
    advice: r.advice,
    publishedAt: r.publishedAt ?? r.submittedAt,
  };
}
