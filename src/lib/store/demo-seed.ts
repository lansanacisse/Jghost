// Dossiers de démonstration présents dans la file de modération au premier lancement du mode démo.

import type { Report } from "@/lib/data";

import type { CompanyRequest, ModEvent, ModReport } from "./types";

const base = {
  url: "",
  pubDate: null,
  lastSeen: null,
  experience: "",
  email: "candidat@exemple.fr",
  sector: "",
  size: null,
  publishedAt: null,
  decisionNote: null,
  reply: null,
  observations: null,
  history: null,
} satisfies Partial<ModReport>;

export const DEMO_QUEUE: ModReport[] = [
  {
    ...base,
    id: "GJ-01907",
    status: "PENDING",
    cat: "REPOST",
    title: "Data Analyst confirmé (H/F)",
    company: "Altamira Conseil",
    contractType: "CDI",
    city: "Lyon",
    platform: "LinkedIn",
    url: "https://www.linkedin.com/jobs/view/4107",
    pubDate: "2026-01-12",
    lastSeen: "2026-11-27",
    description: "Annonce vue en janvier, mars et juin. Candidature en mars sans réponse ; même descriptif republié sous une nouvelle URL.",
    submittedAt: "2026-11-28T06:42:00Z",
  },
  {
    ...base,
    id: "GJ-01903",
    status: "PENDING",
    cat: "FRAUD",
    title: "Télétravail – saisie de données",
    company: "Solvane Services",
    contractType: "Freelance",
    city: "À distance",
    platform: "Leboncoin",
    url: "https://www.leboncoin.fr/offres_d_emploi/2210",
    description: "Le recruteur demande un paiement pour un « kit de démarrage » avant tout entretien.",
    experience: "Échange d'e-mails avec le recruteur le 25/11, demande de 49 € avant l'entretien.",
    submittedAt: "2026-11-28T05:51:00Z",
  },
  {
    ...base,
    id: "GJ-01899",
    status: "NEEDS_INFO",
    cat: "GHOST",
    title: "Chargé·e de recrutement",
    company: "Brivane Logistique",
    contractType: "CDI",
    city: "Tours",
    platform: "Indeed",
    url: "https://fr.indeed.com/viewjob?jk=88",
    description: "Offre en ligne depuis plus de 6 mois selon l'utilisateur.",
    submittedAt: "2026-11-27T09:10:00Z",
    decisionNote: "Merci de joindre une capture datée montrant l'annonce en ligne il y a plusieurs mois.",
  },
  {
    ...base,
    id: "GJ-01896",
    status: "PENDING",
    cat: "BAIT",
    title: "Conseiller·ère clientèle",
    company: "Kerlis Digital",
    contractType: "CDD",
    city: "Nantes",
    platform: "HelloWork",
    url: "https://www.hellowork.com/fr-fr/emplois/5521",
    description: "Annonce présentée comme un CDD de 12 mois ; en entretien, le poste proposé était une mission d'intérim de 3 semaines.",
    submittedAt: "2026-11-26T15:30:00Z",
  },
];

export const DEMO_EVENTS: ModEvent[] = [
  { id: "e1", reportId: "GJ-01907", at: "2026-11-28T06:42:00Z", actor: "Candidat", action: "submitted", note: null },
  { id: "e2", reportId: "GJ-01903", at: "2026-11-28T05:51:00Z", actor: "Candidat", action: "submitted", note: null },
  { id: "e3", reportId: "GJ-01899", at: "2026-11-27T09:10:00Z", actor: "Candidat", action: "submitted", note: null },
  {
    id: "e4",
    reportId: "GJ-01899",
    at: "2026-11-27T11:02:00Z",
    actor: "moderation@lensup.demo",
    action: "info_requested",
    note: "Merci de joindre une capture datée montrant l'annonce en ligne il y a plusieurs mois.",
  },
  { id: "e5", reportId: "GJ-01896", at: "2026-11-26T15:30:00Z", actor: "Candidat", action: "submitted", note: null },
  { id: "e6", reportId: "GJ-01815", at: "2026-11-27T08:15:00Z", actor: "Entreprise", action: "request_received", note: null },
];

export const DEMO_REQUESTS: CompanyRequest[] = [
  {
    id: "R-0001",
    reportId: "GJ-01815",
    kind: "contest",
    email: "rh@maison-ondine.fr",
    message:
      "Le poste publié était bien un CDI. Le statut d'auto-entrepreneur évoqué en entretien concernait une mission ponctuelle distincte, proposée à titre d'alternative.",
    status: "open",
    createdAt: "2026-11-27T08:15:00Z",
    resolvedAt: null,
    resolutionNote: null,
  },
];

/** Signalement publié de démonstration, sous la forme stockée par la modération (et dans supabase/seed.sql). */
export function seedToModReport(r: Report): ModReport {
  return {
    ...base,
    id: r.id,
    status: r.status,
    cat: r.cat,
    title: r.title,
    company: r.company,
    contractType: r.contractType,
    city: r.city,
    platform: r.platform,
    email: "",
    description: r.observations.map((o) => o.text).join(" ").padEnd(30, "."),
    sector: r.sector,
    size: r.size,
    submittedAt: `${r.date}T09:00:00Z`,
    publishedAt: `${r.date}T09:00:00Z`,
    reply: r.reply,
    observations: r.observations,
    history: r.history,
  };
}
