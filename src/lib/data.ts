// Données de démonstration : entreprises et signalements fictifs.
// À remplacer par les appels à l'API (Supabase) lors du développement du MVP.

export type CategoryCode = "GHOST" | "REPOST" | "CLOSED" | "BAIT" | "FRAUD" | "OTHER";
export type ReportStatus = "PUBLISHED" | "CONTESTED" | "NEEDS_INFO" | "PENDING" | "REJECTED";
export type Tone = "published" | "contested" | "info" | "pending";
export type ObservationKind = "verified" | "user" | "contested";
export type CompanySize = "TPE" | "PME" | "ETI" | "GE";
export type ContractType = "CDI" | "CDD" | "Freelance" | "Stage" | "Alternance" | "Non précisé";

export interface Category {
  code: CategoryCode;
  label: string;
  desc: string;
}

export interface Report {
  id: string;
  title: string;
  company: string;
  city: string;
  region: string;
  /** Contrat tel qu'il est annoncé (ex. « CDI annoncé »). */
  contract: string;
  /** Type de contrat normalisé, utilisé par les filtres. */
  contractType: ContractType;
  sector: string;
  size: CompanySize;
  platform: string;
  platforms: string;
  cat: CategoryCode;
  status: ReportStatus;
  /** Date de publication du signalement (ISO). */
  date: string;
  obs: number;
  reports: number;
  evidence: string;
  source: string;
  doc: boolean;
  repub: boolean;
  observations: { kind: ObservationKind; text: string }[];
  history: { date: string; event: string }[];
  reply: { date: string; text: string } | null;
}

export interface QueueItem {
  id: string;
  cat: CategoryCode;
  status: ReportStatus;
  title: string;
  company: string;
  platform: string;
  age: string;
  dupes: string;
  evidence: string;
  desc: string;
  ai: string;
  log: string[];
}

export const CATEGORIES: Category[] = [
  { code: "GHOST", label: "Job fantôme présumé", desc: "L'offre semble ne pas correspondre à un recrutement actif." },
  { code: "REPOST", label: "Republication répétée", desc: "L'annonce semble republiée régulièrement." },
  { code: "CLOSED", label: "Poste potentiellement pourvu", desc: "L'annonce reste accessible malgré des indices de clôture." },
  { code: "BAIT", label: "Annonce trompeuse présumée", desc: "Écart apparent entre l'annonce et le poste proposé." },
  { code: "FRAUD", label: "Suspicion d'arnaque", desc: "L'annonce présente des caractéristiques potentiellement frauduleuses." },
  { code: "OTHER", label: "Autre", desc: "Autre situation à documenter." },
];

/** Catégories d'entreprises selon l'effectif (catégories INSEE). */
export const SIZES: { code: CompanySize; label: string }[] = [
  { code: "TPE", label: "Moins de 10 salariés" },
  { code: "PME", label: "10 à 249 salariés" },
  { code: "ETI", label: "250 à 4 999 salariés" },
  { code: "GE", label: "5 000 salariés et plus" },
];

/** Entreprises fictives de la démonstration : secteur et taille. */
const COMPANIES: Record<string, { sector: string; size: CompanySize }> = {
  "Altamira Conseil": { sector: "Conseil et études", size: "PME" },
  "Brivane Logistique": { sector: "Transport et logistique", size: "ETI" },
  "Kerlis Digital": { sector: "Numérique", size: "PME" },
  "Maison Ondine": { sector: "Commerce", size: "TPE" },
  "Solvane Services": { sector: "Services aux entreprises", size: "TPE" },
};

export const STATUS: Record<ReportStatus, { label: string; tone: Tone }> = {
  PUBLISHED: { label: "Publié", tone: "published" },
  CONTESTED: { label: "Contesté", tone: "contested" },
  NEEDS_INFO: { label: "Infos demandées", tone: "info" },
  PENDING: { label: "En attente", tone: "pending" },
  REJECTED: { label: "Rejeté", tone: "contested" },
};

export const OBS_KIND: Record<ObservationKind, { label: string; tone: Tone }> = {
  verified: { label: "Vérifié par la modération", tone: "published" },
  user: { label: "Déclaration d'un utilisateur", tone: "info" },
  contested: { label: "Information contestée", tone: "contested" },
};

const RAW_REPORTS: Omit<Report, "sector" | "size">[] = [
  {
    id: "GJ-01842", title: "Data Analyst confirmé (H/F)", company: "Altamira Conseil", city: "Lyon", region: "Lyon (69)", contract: "CDI", contractType: "CDI",
    platform: "LinkedIn", platforms: "LinkedIn et Indeed", cat: "REPOST", status: "PUBLISHED", date: "2026-11-24",
    obs: 14, reports: 3, evidence: "4 captures, dont 2 publiées", source: "linkedin.com/jobs/view/…", doc: true, repub: true,
    observations: [
      { kind: "verified", text: "L'annonce a été observée en ligne à 5 dates distinctes entre janvier et novembre 2026, dont 2 republications sous une nouvelle URL." },
      { kind: "user", text: "« J'ai candidaté en mars, sans réponse. La même offre est réapparue en juin avec un descriptif quasi identique. »" },
      { kind: "contested", text: "Selon un contributeur, le poste aurait été pourvu en avril. L'entreprise ne l'a pas confirmé." },
    ],
    history: [
      { date: "2026-01-12", event: "Première observation sur LinkedIn" },
      { date: "2026-03-15", event: "Nouvelle observation" },
      { date: "2026-06-20", event: "Republication sous une nouvelle URL" },
      { date: "2026-09-10", event: "Descriptif modifié : liste des missions réécrite" },
      { date: "2026-11-20", event: "Nouvelle observation sur Indeed" },
    ],
    reply: { date: "2026-11-26", text: "« Ce poste correspond à un besoin récurrent : nous recrutons plusieurs analystes par an et republions l’offre à chaque ouverture. »" },
  },
  {
    id: "GJ-01830", title: "Chargé·e de recrutement", company: "Brivane Logistique", city: "Orléans", region: "Orléans (45)", contract: "CDI", contractType: "CDI",
    platform: "Indeed", platforms: "Indeed", cat: "GHOST", status: "CONTESTED", date: "2026-11-22",
    obs: 9, reports: 2, evidence: "Aucun justificatif publié", source: "fr.indeed.com/viewjob?…", doc: false, repub: false,
    observations: [
      { kind: "user", text: "« L'offre est en ligne depuis le printemps ; aucune des trois personnes de mon entourage qui ont postulé n'a reçu de réponse. »" },
      { kind: "contested", text: "L'entreprise indique que le recrutement est actif et que des entretiens ont eu lieu en octobre." },
    ],
    history: [
      { date: "2026-04-03", event: "Première observation sur Indeed" },
      { date: "2026-11-22", event: "Signalement publié" },
      { date: "2026-11-25", event: "Contestation déposée par l'entreprise" },
    ],
    reply: { date: "2026-11-25", text: "« Le poste est toujours ouvert ; plusieurs candidats ont été reçus en entretien en octobre. »" },
  },
  {
    id: "GJ-01827", title: "Développeur Full-Stack", company: "Kerlis Digital", city: "Nantes", region: "Nantes (44)", contract: "CDI", contractType: "CDI",
    platform: "Welcome to the Jungle", platforms: "Welcome to the Jungle", cat: "CLOSED", status: "PUBLISHED", date: "2026-11-21",
    obs: 6, reports: 1, evidence: "2 captures publiées", source: "welcometothejungle.com/…", doc: true, repub: false,
    observations: [
      { kind: "verified", text: "Le profil LinkedIn de l'entreprise annonce l'arrivée d'un développeur full-stack en septembre ; l'offre est toujours en ligne fin novembre." },
    ],
    history: [
      { date: "2026-07-02", event: "Première observation" },
      { date: "2026-11-21", event: "Signalement publié" },
    ],
    reply: null,
  },
  {
    id: "GJ-01815", title: "Assistant·e commercial·e", company: "Maison Ondine", city: "Paris", region: "Paris (75)", contract: "CDI annoncé", contractType: "CDI",
    platform: "HelloWork", platforms: "HelloWork", cat: "BAIT", status: "PUBLISHED", date: "2026-11-19",
    obs: 2, reports: 1, evidence: "Aucun justificatif publié", source: "hellowork.com/…", doc: false, repub: false,
    observations: [{ kind: "user", text: "« L'annonce parle d'un CDI ; en entretien, on m'a proposé un statut d'auto-entrepreneur. »" }],
    history: [{ date: "2026-11-19", event: "Signalement publié" }],
    reply: null,
  },
  {
    id: "GJ-01809", title: "Télétravail – saisie de données", company: "Solvane Services", city: "À distance", region: "À distance", contract: "Non précisé", contractType: "Non précisé",
    platform: "Leboncoin", platforms: "Leboncoin", cat: "FRAUD", status: "PUBLISHED", date: "2026-11-18",
    obs: 11, reports: 4, evidence: "3 captures et 1 échange d’e-mails, dont 2 publiés", source: "leboncoin.fr/…", doc: true, repub: false,
    observations: [
      { kind: "verified", text: "Quatre signalements indépendants décrivent une demande de paiement d'un « kit de démarrage » avant tout entretien." },
    ],
    history: [
      { date: "2026-11-10", event: "Première observation" },
      { date: "2026-11-18", event: "Signalement publié" },
    ],
    reply: null,
  },
  {
    id: "GJ-01790", title: "Ingénieur·e IA – NLP", company: "Altamira Conseil", city: "Paris", region: "Paris (75)", contract: "CDI", contractType: "CDI",
    platform: "LinkedIn", platforms: "LinkedIn", cat: "REPOST", status: "PUBLISHED", date: "2026-11-15",
    obs: 7, reports: 2, evidence: "Aucun justificatif publié", source: "linkedin.com/jobs/view/…", doc: false, repub: true,
    observations: [{ kind: "user", text: "« Même intitulé et même descriptif republiés trois fois depuis juillet. »" }],
    history: [
      { date: "2026-07-08", event: "Première observation" },
      { date: "2026-09-14", event: "Republication constatée" },
      { date: "2026-11-15", event: "Signalement publié" },
    ],
    reply: null,
  },
  {
    id: "GJ-01744", title: "Comptable fournisseurs", company: "Brivane Logistique", city: "Tours", region: "Tours (37)", contract: "CDD", contractType: "CDD",
    platform: "APEC", platforms: "APEC", cat: "GHOST", status: "PUBLISHED", date: "2026-11-02",
    obs: 3, reports: 1, evidence: "Aucun justificatif publié", source: "apec.fr/…", doc: false, repub: true,
    observations: [{ kind: "user", text: "« Offre republiée chaque mois depuis mai, sans changement de contenu. »" }],
    history: [
      { date: "2026-05-06", event: "Première observation" },
      { date: "2026-11-02", event: "Signalement publié" },
    ],
    reply: null,
  },
];

export const REPORTS: Report[] = RAW_REPORTS.map((r) => {
  const company = COMPANIES[r.company];
  if (!company) throw new Error(`Entreprise inconnue dans les données de démonstration : ${r.company}`);
  return { ...r, ...company };
});

export const QUEUE: QueueItem[] = [
  { id: "GJ-01907", cat: "REPOST", status: "PENDING", title: "Data Analyst confirmé (H/F)", company: "Altamira Conseil", platform: "LinkedIn", age: "il y a 12 min", dupes: "GJ-01842 (similarité 0,94), GJ-01611 (0,81, à vérifier)", evidence: "1 capture d’écran", desc: "Annonce vue en janvier, mars et juin. Candidature en mars sans réponse ; même descriptif republié sous une nouvelle URL.", ai: "Rapprochement probable avec GJ-01842 : même entreprise, titre identique, descriptif similaire à 94 %.", log: ["28/11 06:42 : reçu, soumission utilisateur", "28/11 06:42 : contrôle automatique conforme"] },
  { id: "GJ-01903", cat: "FRAUD", status: "PENDING", title: "Télétravail – saisie de données", company: "Solvane Services", platform: "Leboncoin", age: "il y a 1 h", dupes: "GJ-01809 (0,88, à vérifier)", evidence: "2 captures, 1 échange d’e-mails", desc: "Le recruteur demande un paiement pour un « kit de démarrage » avant tout entretien.", ai: "Le motif FRAUD est cohérent avec la demande de paiement préalable décrite.", log: ["28/11 05:51 : reçu, soumission utilisateur"] },
  { id: "GJ-01899", cat: "GHOST", status: "NEEDS_INFO", title: "Chargé·e de recrutement", company: "Brivane Logistique", platform: "Indeed", age: "il y a 1 j", dupes: "GJ-01830 (0,77, à vérifier)", evidence: "Aucun", desc: "Offre en ligne depuis plus de 6 mois selon l’utilisateur.", ai: "Date de première observation non justifiée.", log: ["27/11 : reçu", "27/11 : justificatif demandé"] },
  { id: "GJ-01894", cat: "BAIT", status: "CONTESTED", title: "Assistant·e commercial·e", company: "Maison Ondine", platform: "HelloWork", age: "il y a 3 j", dupes: "Aucun", evidence: "1 capture", desc: "Poste présenté comme un CDI ; l’entretien portait sur un statut d’auto-entrepreneur.", ai: "Contestation reçue d’un représentant, identité en cours de vérification.", log: ["25/11 : publié", "27/11 : contesté, demande de rectification"] },
];

export const sizeLabel = (code: CompanySize): string => SIZES.find((s) => s.code === code)?.label ?? code;
export const catLabel = (code: CategoryCode): string => CATEGORIES.find((c) => c.code === code)?.label ?? code;
export const findReport = (id: string): Report | undefined => REPORTS.find((r) => r.id === id);
export const isCategoryCode = (value: string | null): value is CategoryCode =>
  value !== null && CATEGORIES.some((c) => c.code === value);
