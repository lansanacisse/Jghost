// Mode Supabase : base partagée, interrogée directement par son API HTTP (PostgREST et authentification).
// Les règles d'accès sont appliquées par la base (voir supabase/schema.sql) : la clé « anon » est publique.

import type { CategoryCode, CompanySize, ContractType, ObservationKind, ReportStatus } from "@/lib/data";

import { toPublicReview, type ReviewDuration, type ReviewOutcome, type ReviewStatus, type ReviewTag } from "@/lib/reviews";

import { toPublicReport } from "./mapping";
import type { CompanyRequest, EventAction, ModEvent, ModReport, ModReview, RequestKind, RequestStatus, Store } from "./types";

export interface ReportRow {
  id: string;
  status: ReportStatus;
  cat: CategoryCode;
  title: string;
  company: string;
  contract_type: ContractType;
  city: string;
  platform: string;
  url: string;
  pub_date: string | null;
  last_seen: string | null;
  description: string;
  experience?: string;
  email?: string;
  sector: string;
  size: CompanySize | null;
  submitted_at: string;
  published_at: string | null;
  decision_note?: string | null;
  reply_date: string | null;
  reply_text: string | null;
  observations: { kind: ObservationKind; text: string }[] | null;
  history: { date: string; event: string }[] | null;
}

interface RequestRow {
  id: string;
  report_id: string;
  kind: RequestKind;
  email: string;
  message: string;
  status: RequestStatus;
  created_at: string;
  resolved_at: string | null;
  resolution_note: string | null;
}

export interface ReviewRow {
  id: string;
  status?: ReviewStatus;
  company: string;
  title: string;
  contract_type: ContractType;
  city: string;
  applied_month: string | null;
  interviews: number;
  duration: ReviewDuration | null;
  outcome: ReviewOutcome;
  salary_announced: number | null;
  salary_offered: number | null;
  rating: number;
  tags: ReviewTag[] | null;
  comment: string;
  advice: string;
  email?: string;
  submitted_at: string;
  published_at: string | null;
  decision_note?: string | null;
}

export function rowToModReview(r: ReviewRow): ModReview {
  return {
    id: r.id,
    status: r.status ?? "PUBLISHED",
    company: r.company,
    title: r.title,
    contractType: r.contract_type,
    city: r.city,
    appliedMonth: r.applied_month,
    interviews: r.interviews,
    duration: r.duration,
    outcome: r.outcome,
    salaryAnnounced: r.salary_announced,
    salaryOffered: r.salary_offered,
    rating: r.rating,
    tags: r.tags ?? [],
    comment: r.comment,
    advice: r.advice,
    email: r.email ?? "",
    submittedAt: r.submitted_at,
    publishedAt: r.published_at,
    decisionNote: r.decision_note ?? null,
  };
}

interface Session {
  accessToken: string;
  refreshToken: string;
  /** Expiration du jeton d'accès, en millisecondes depuis 1970. */
  expiresAt: number;
  email: string;
}

const PUBLIC_COLUMNS =
  "id,status,cat,title,company,contract_type,city,platform,url,pub_date,last_seen,description,sector,size,submitted_at,published_at,reply_date,reply_text,observations,history";
const SESSION_KEY = "lensup-supabase-session";

export function rowToModReport(r: ReportRow): ModReport {
  return {
    id: r.id,
    status: r.status,
    cat: r.cat,
    title: r.title,
    company: r.company,
    contractType: r.contract_type,
    city: r.city,
    platform: r.platform,
    url: r.url,
    pubDate: r.pub_date,
    lastSeen: r.last_seen,
    description: r.description,
    experience: r.experience ?? "",
    email: r.email ?? "",
    sector: r.sector,
    size: r.size,
    submittedAt: r.submitted_at,
    publishedAt: r.published_at,
    decisionNote: r.decision_note ?? null,
    reply: r.reply_date && r.reply_text ? { date: r.reply_date, text: r.reply_text } : null,
    observations: r.observations,
    history: r.history,
  };
}

const rowToRequest = (r: RequestRow): CompanyRequest => ({
  id: r.id,
  reportId: r.report_id,
  kind: r.kind,
  email: r.email,
  message: r.message,
  status: r.status,
  createdAt: r.created_at,
  resolvedAt: r.resolved_at,
  resolutionNote: r.resolution_note,
});

/** Erreur lisible : les messages levés par nos fonctions SQL sont en français et destinés à l'utilisateur. */
class StoreError extends Error {}
const readable = (raw: string, fallback: string): string => (/[éèàçê]|introuvable|Indiquez/.test(raw) ? raw : fallback);

export interface SupabaseOptions {
  fetch?: typeof fetch;
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null;
  now?: () => number;
}

export function createSupabaseStore(url: string, anonKey: string, opts: SupabaseOptions = {}): Store {
  const base = url.replace(/\/+$/, "");
  const http = opts.fetch ?? ((...args: Parameters<typeof fetch>) => fetch(...args));
  const now = opts.now ?? Date.now;
  const storage =
    opts.storage === undefined ? (typeof window !== "undefined" ? safeLocalStorage() : null) : opts.storage;

  let session: Session | null = readSession();

  function readSession(): Session | null {
    try {
      const raw = storage?.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      return null;
    }
  }
  function writeSession(s: Session | null) {
    session = s;
    try {
      if (s) storage?.setItem(SESSION_KEY, JSON.stringify(s));
      else storage?.removeItem(SESSION_KEY);
    } catch {
      /* stockage indisponible : la session ne durera que le temps de la page */
    }
  }

  async function authRequest(path: string, body: unknown): Promise<Session | null> {
    const res = await http(`${base}/auth/v1/${path}`, {
      method: "POST",
      headers: { apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { access_token: string; refresh_token: string; expires_in: number; user?: { email?: string } };
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: now() + data.expires_in * 1000,
      email: data.user?.email ?? session?.email ?? "",
    };
  }

  /** Jeton à jour (renouvelé une minute avant expiration), ou null si personne n'est connecté. */
  async function token(): Promise<string | null> {
    if (!session) return null;
    if (session.expiresAt - now() > 60_000) return session.accessToken;
    const renewed = await authRequest("token?grant_type=refresh_token", { refresh_token: session.refreshToken }).catch(() => null);
    writeSession(renewed);
    return renewed?.accessToken ?? null;
  }

  async function api<T>(path: string, init: { method?: string; body?: unknown; auth?: boolean } = {}, fallback = "La requête a échoué."): Promise<T> {
    const bearer = init.auth ? await token() : null;
    if (init.auth && !bearer) throw new StoreError("Connexion requise.");
    let res: Response;
    try {
      res = await http(`${base}/rest/v1/${path}`, {
        method: init.method ?? "GET",
        // Clé publique dans « apikey » ; jeton du modérateur seulement s'il est connecté
        // (les clés « sb_publishable_… » ne sont pas des jetons et ne vont pas dans Authorization).
        headers: {
          apikey: anonKey,
          ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
      });
    } catch {
      throw new StoreError("Connexion au serveur impossible. Vérifiez votre accès à Internet.");
    }
    const text = await res.text();
    if (!res.ok) {
      let message = "";
      try {
        message = (JSON.parse(text) as { message?: string }).message ?? "";
      } catch {
        /* réponse non JSON */
      }
      throw new StoreError(readable(message, fallback));
    }
    return (text ? JSON.parse(text) : null) as T;
  }

  const rpc = <T = null>(name: string, args: Record<string, unknown>, auth: boolean, fallback: string) =>
    api<T>(`rpc/${name}`, { method: "POST", body: args, auth }, fallback);

  async function signOut() {
    const current = session;
    writeSession(null);
    if (current) {
      await http(`${base}/auth/v1/logout`, {
        method: "POST",
        headers: { apikey: anonKey, Authorization: `Bearer ${current.accessToken}` },
      }).catch(() => undefined);
    }
  }

  const isModerator = async (): Promise<boolean> => (await rpc<boolean>("is_moderator", {}, true, "").catch(() => false)) === true;

  return {
    mode: "supabase",

    async listPublished() {
      const rows = await api<ReportRow[]>(
        `public_reports?select=${PUBLIC_COLUMNS}&order=published_at.desc.nullslast`,
        {},
        "Impossible de charger les signalements.",
      );
      return rows.map((r) => toPublicReport(rowToModReport(r)));
    },

    async getPublished(id) {
      const rows = await api<ReportRow[]>(
        `public_reports?select=${PUBLIC_COLUMNS}&id=eq.${encodeURIComponent(id)}`,
        {},
        "Impossible de charger le signalement.",
      );
      return rows[0] ? toPublicReport(rowToModReport(rows[0])) : null;
    },

    async submitReport(sub) {
      const id = await rpc<string>("submit_report", { p: sub }, false, "L'envoi a échoué. Réessayez dans quelques instants.");
      return { id };
    },

    async submitCompanyRequest(r) {
      await rpc(
        "submit_company_request",
        { p_report_id: r.reportId, p_kind: r.kind, p_email: r.email, p_message: r.message },
        false,
        "L'envoi a échoué. Réessayez dans quelques instants.",
      );
    },

    async listReviews() {
      const rows = await api<ReviewRow[]>("public_reviews?select=*&order=published_at.desc", {}, "Impossible de charger les avis.");
      return rows.map((r) => toPublicReview(rowToModReview(r)));
    },

    async submitReview(r) {
      const id = await rpc<string>("submit_review", { p: r }, false, "L'envoi a échoué. Réessayez dans quelques instants.");
      return { id };
    },

    async getSession() {
      if (!(await token())) return null;
      if (!(await isModerator())) return null;
      return session ? { email: session.email } : null;
    },

    async signIn(email, password) {
      const s = await authRequest("token?grant_type=password", { email: email.trim(), password }).catch(() => null);
      if (!s) return { ok: false, error: "E-mail ou mot de passe incorrect." };
      writeSession(s);
      if (!(await isModerator())) {
        await signOut();
        return { ok: false, error: "Ce compte n'a pas accès à la modération." };
      }
      return { ok: true };
    },

    signOut,

    async listQueue() {
      const rows = await api<ReportRow[]>("reports?select=*&order=submitted_at.desc", { auth: true }, "Impossible de charger la file de modération.");
      return rows.map(rowToModReport);
    },

    async listEvents(reportId) {
      const rows = await api<{ id: number; report_id: string; at: string; actor: string; action: EventAction; note: string | null }[]>(
        `report_events?select=id,report_id,at,actor,action,note&report_id=eq.${encodeURIComponent(reportId)}&order=at`,
        { auth: true },
        "Impossible de charger l'historique.",
      );
      return rows.map((e): ModEvent => ({ id: String(e.id), reportId: e.report_id, at: e.at, actor: e.actor, action: e.action, note: e.note }));
    },

    async listRequests() {
      const rows = await api<RequestRow[]>("company_requests?select=*&order=created_at.desc", { auth: true }, "Impossible de charger les demandes.");
      return rows.map(rowToRequest);
    },

    async decide(reportId, decision) {
      await rpc("moderate_report", { p_report_id: reportId, p_decision: decision }, true, "La décision n'a pas pu être enregistrée.");
    },

    async resolveRequest(requestId, accept, note) {
      await rpc(
        "resolve_company_request",
        { p_request_id: requestId, p_accept: accept, p_note: note },
        true,
        "La demande n'a pas pu être traitée.",
      );
    },

    async listReviewQueue() {
      const rows = await api<ReviewRow[]>("reviews?select=*&order=submitted_at.desc", { auth: true }, "Impossible de charger les avis.");
      return rows.map(rowToModReview);
    },

    async decideReview(reviewId, decision) {
      await rpc("moderate_review", { p_review_id: reviewId, p_decision: decision }, true, "La décision n'a pas pu être enregistrée.");
    },
  };
}

function safeLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
