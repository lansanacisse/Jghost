export const MIN_DESC = 30;

export const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** Nom d'hôte d'une adresse http(s), sans « www. » ; chaîne vide si l'adresse est invalide. */
export function hostOf(value: string): string {
  try {
    const url = new URL(value.trim());
    return /^https?:$/.test(url.protocol) ? url.hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
}

/** Plateformes pour lesquelles le prototype simule une extraction réussie. */
export const KNOWN_PLATFORMS: Record<string, string> = {
  "linkedin.com": "LinkedIn",
  "indeed.com": "Indeed",
  "fr.indeed.com": "Indeed",
  "welcometothejungle.com": "Welcome to the Jungle",
  "hellowork.com": "HelloWork",
  "apec.fr": "APEC",
};

export interface ReportDetails {
  title: string;
  company: string;
  /** Type de contrat annoncé (une valeur de CONTRACT_TYPES). */
  contract: string;
  pub: string;
  last: string;
  motif: string;
  desc: string;
  accepted: boolean;
  /** Contact facultatif ; s'il est rempli, il doit être valide. */
  email?: string;
}

export type DetailsField = "title" | "company" | "contract" | "pub" | "last" | "motif" | "desc" | "email" | "accepted";

/** Erreurs de l'étape « Détails », dans l'ordre d'affichage. `today` au format AAAA-MM-JJ. */
export function validateDetails(d: ReportDetails, today: string): { field: DetailsField; message: string }[] {
  const errors: { field: DetailsField; message: string }[] = [];
  if (!d.title.trim()) errors.push({ field: "title", message: "Indiquez l'intitulé du poste." });
  if (!d.company.trim()) errors.push({ field: "company", message: "Indiquez le nom de l'entreprise." });
  if (!d.contract) errors.push({ field: "contract", message: "Choisissez le type de contrat." });
  if (d.pub && d.pub > today) errors.push({ field: "pub", message: "La date de publication ne peut pas être dans le futur." });
  if (d.last && (d.last > today || (d.pub && d.last < d.pub)))
    errors.push({ field: "last", message: "La dernière observation doit être postérieure à la publication et non future." });
  if (!d.motif) errors.push({ field: "motif", message: "Choisissez le motif du signalement." });
  if (d.desc.trim().length < MIN_DESC) errors.push({ field: "desc", message: `Décrivez les faits en ${MIN_DESC} caractères minimum.` });
  if (d.email?.trim() && !isValidEmail(d.email)) errors.push({ field: "email", message: "Indiquez une adresse e-mail valide, ou laissez le champ vide." });
  if (!d.accepted) errors.push({ field: "accepted", message: "Cochez l'attestation et l'acceptation des conditions." });
  return errors;
}

export function todayIso(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
