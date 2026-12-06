// Contrat de la couche de données, commun au mode démo (navigateur) et au mode Supabase.

import type { CategoryCode, CompanySize, ContractType, ObservationKind, Report, ReportStatus } from "@/lib/data";
import type { ModReview, Review, ReviewDecision, ReviewSubmission } from "@/lib/reviews";

export type { ModReview, Review, ReviewDecision, ReviewSubmission } from "@/lib/reviews";

/** Ce qu'un candidat envoie depuis le formulaire « Signaler une offre ». */
export interface Submission {
  url: string;
  title: string;
  company: string;
  contract: ContractType;
  city: string;
  platform: string;
  /** Date de publication de l'annonce (AAAA-MM-JJ) ou vide. */
  pub: string;
  /** Dernière observation de l'annonce (AAAA-MM-JJ) ou vide. */
  last: string;
  motif: CategoryCode;
  desc: string;
  /** Expérience de candidature, facultative. */
  exp: string;
  /** E-mail pour être recontacté par la modération, facultatif et jamais publié. */
  email: string;
}

/** Signalement vu par la modération : toutes les données, y compris privées. */
export interface ModReport {
  id: string;
  status: ReportStatus;
  cat: CategoryCode;
  title: string;
  company: string;
  contractType: ContractType;
  city: string;
  platform: string;
  url: string;
  pubDate: string | null;
  lastSeen: string | null;
  description: string;
  experience: string;
  /** Contact du déclarant (privé). */
  email: string;
  /** Complétés par la modération au moment de publier. */
  sector: string;
  size: CompanySize | null;
  submittedAt: string;
  publishedAt: string | null;
  /** Dernière note de décision (motif de rejet, justificatifs demandés…). */
  decisionNote: string | null;
  reply: { date: string; text: string } | null;
  /** Données enrichies des signalements de démonstration (facultatives). */
  observations: { kind: ObservationKind; text: string }[] | null;
  history: { date: string; event: string }[] | null;
}

export type EventAction =
  | "submitted"
  | "published"
  | "rejected"
  | "info_requested"
  | "category_changed"
  | "note"
  | "request_received"
  | "request_accepted"
  | "request_rejected";

/** Entrée du journal d'un signalement. */
export interface ModEvent {
  id: string;
  reportId: string;
  /** Horodatage ISO. */
  at: string;
  actor: string;
  action: EventAction;
  note: string | null;
}

export type RequestKind = "claim" | "contest";
export type RequestStatus = "open" | "accepted" | "rejected";

/** Réponse ou demande de rectification envoyée par une entreprise depuis une fiche publique. */
export interface CompanyRequest {
  id: string;
  reportId: string;
  kind: RequestKind;
  email: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
  resolvedAt: string | null;
  resolutionNote: string | null;
}

/** Décisions possibles sur un signalement. */
export type Decision =
  | { kind: "publish"; sector: string; size: CompanySize | null }
  | { kind: "reject"; note: string }
  | { kind: "request_info"; note: string }
  | { kind: "change_category"; cat: CategoryCode }
  | { kind: "note"; note: string };

export type SignInResult = { ok: true } | { ok: false; error: string };

export interface Store {
  /** « demo » : données gardées dans le navigateur ; « supabase » : base partagée. */
  readonly mode: "demo" | "supabase";

  // Site public
  listPublished(): Promise<Report[]>;
  getPublished(id: string): Promise<Report | null>;
  submitReport(s: Submission): Promise<{ id: string }>;
  submitCompanyRequest(r: { reportId: string; kind: RequestKind; email: string; message: string }): Promise<void>;
  /** Avis publiés sur les processus de recrutement, les plus récents d'abord. */
  listReviews(): Promise<Review[]>;
  submitReview(r: ReviewSubmission): Promise<{ id: string }>;

  // Espace modération (réservé aux modérateurs connectés)
  getSession(): Promise<{ email: string } | null>;
  signIn(email: string, password: string): Promise<SignInResult>;
  signOut(): Promise<void>;
  listQueue(): Promise<ModReport[]>;
  listEvents(reportId: string): Promise<ModEvent[]>;
  listRequests(): Promise<CompanyRequest[]>;
  decide(reportId: string, decision: Decision): Promise<void>;
  resolveRequest(requestId: string, accept: boolean, note: string): Promise<void>;
  /** Tous les avis, y compris en attente et rejetés. */
  listReviewQueue(): Promise<ModReview[]>;
  decideReview(reviewId: string, decision: ReviewDecision): Promise<void>;
}
