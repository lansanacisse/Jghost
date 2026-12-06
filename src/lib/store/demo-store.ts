// Mode démo : tout le circuit fonctionne, les données restent dans le navigateur du visiteur.
// Utilisé tant que Supabase n'est pas configuré, et dans les tests.

import { REPORTS, type Report } from "@/lib/data";
import { isOutcome, toPublicReview } from "@/lib/reviews";

import { DEMO_EVENTS, DEMO_QUEUE, DEMO_REQUESTS, DEMO_REVIEWS, seedToModReport } from "./demo-seed";
import { toPublicReport } from "./mapping";
import type { CompanyRequest, Decision, EventAction, ModEvent, ModReport, ModReview, RequestKind, Store, Submission } from "./types";

/** Identifiants du compte modérateur de démonstration (affichés sur l'écran de connexion en mode démo). */
export const DEMO_MODERATOR = { email: "moderation@lensup.demo", password: "demo-moderation" } as const;

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const STATE_KEY = "lensup-demo-v2";
const SESSION_KEY = "lensup-demo-session";

interface DemoState {
  reports: ModReport[];
  events: ModEvent[];
  requests: CompanyRequest[];
  /** Absent des états enregistrés avant l'ajout des avis : complété au chargement. */
  reviews?: ModReview[];
  reviewSeq?: number;
  seq: number;
}

const initialState = (): DemoState => ({
  // Mêmes données de départ que supabase/seed.sql : signalements publiés puis dossiers en attente.
  reports: [...REPORTS.map(seedToModReport), ...structuredClone(DEMO_QUEUE)],
  events: structuredClone(DEMO_EVENTS),
  requests: structuredClone(DEMO_REQUESTS),
  reviews: structuredClone(DEMO_REVIEWS),
  reviewSeq: 122,
  seq: 1910,
});

/** Stockage en mémoire, pour les tests ou quand le navigateur refuse le stockage local. */
export function memoryStorage(): KeyValueStorage {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
}

function browserStorage(): KeyValueStorage {
  try {
    const s = window.localStorage;
    s.setItem("lensup-test", "1");
    s.removeItem("lensup-test");
    return s;
  } catch {
    return memoryStorage();
  }
}

const required = (value: string, message: string) => {
  if (!value.trim()) throw new Error(message);
};

export function createDemoStore(storage: KeyValueStorage = browserStorage(), now: () => Date = () => new Date()): Store {
  const load = (): DemoState => {
    try {
      const raw = storage.getItem(STATE_KEY);
      if (raw) {
        const state = JSON.parse(raw) as DemoState;
        state.reviews ??= structuredClone(DEMO_REVIEWS);
        state.reviewSeq ??= 122;
        return state;
      }
    } catch {
      /* état illisible : on repart des données de démonstration */
    }
    return initialState();
  };
  const save = (s: DemoState) => storage.setItem(STATE_KEY, JSON.stringify(s));
  const iso = () => now().toISOString();
  const session = () => storage.getItem(SESSION_KEY);

  const requireModerator = (): string => {
    const email = session();
    if (!email) throw new Error("Connexion requise.");
    return email;
  };

  const log = (s: DemoState, reportId: string, actor: string, action: EventAction, note: string | null = null) => {
    s.events.push({ id: `e${s.events.length + 1}-${Date.now()}`, reportId, at: iso(), actor, action, note });
  };

  const published = (s: DemoState): Report[] =>
    s.reports.filter((r) => r.status === "PUBLISHED" || r.status === "CONTESTED").map(toPublicReport);

  return {
    mode: "demo",

    async listPublished() {
      return published(load());
    },

    async getPublished(id) {
      return published(load()).find((r) => r.id === id) ?? null;
    },

    async submitReport(sub: Submission) {
      required(sub.title, "Intitulé manquant.");
      required(sub.company, "Entreprise manquante.");
      const s = load();
      const id = `GJ-${String(s.seq).padStart(5, "0")}`;
      s.seq += 1;
      s.reports.push({
        id,
        status: "PENDING",
        cat: sub.motif,
        title: sub.title.trim(),
        company: sub.company.trim(),
        contractType: sub.contract,
        city: sub.city.trim(),
        platform: sub.platform.trim(),
        url: sub.url.trim(),
        pubDate: sub.pub || null,
        lastSeen: sub.last || null,
        description: sub.desc.trim(),
        experience: sub.exp.trim(),
        email: sub.email.trim(),
        sector: "",
        size: null,
        submittedAt: iso(),
        publishedAt: null,
        decisionNote: null,
        reply: null,
        observations: null,
        history: null,
      });
      log(s, id, "Candidat", "submitted");
      save(s);
      return { id };
    },

    async submitCompanyRequest(r: { reportId: string; kind: RequestKind; email: string; message: string }) {
      const s = load();
      if (!published(s).some((p) => p.id === r.reportId)) throw new Error("Signalement introuvable.");
      s.requests.push({
        id: `R-${String(s.requests.length + 1).padStart(4, "0")}`,
        reportId: r.reportId,
        kind: r.kind,
        email: r.email.trim(),
        message: r.message.trim(),
        status: "open",
        createdAt: iso(),
        resolvedAt: null,
        resolutionNote: null,
      });
      log(s, r.reportId, "Entreprise", "request_received");
      save(s);
    },

    async listReviews() {
      return (load().reviews ?? [])
        .filter((r) => r.status === "PUBLISHED")
        .map(toPublicReview)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    },

    async submitReview(sub) {
      required(sub.company, "Entreprise manquante.");
      required(sub.title, "Intitulé manquant.");
      if (!isOutcome(sub.outcome)) throw new Error("Issue de la candidature manquante.");
      if (!Number.isInteger(sub.rating) || sub.rating < 1 || sub.rating > 5) throw new Error("La note doit être comprise entre 1 et 5.");
      if (sub.comment.trim().length < 30) throw new Error("Le témoignage doit compter au moins 30 caractères.");
      const s = load();
      const seq = s.reviewSeq ?? 122;
      const id = `AV-${String(seq).padStart(5, "0")}`;
      s.reviewSeq = seq + 1;
      (s.reviews ??= []).push({
        id,
        status: "PENDING",
        company: sub.company.trim(),
        title: sub.title.trim(),
        contractType: sub.contract,
        city: sub.city.trim(),
        appliedMonth: sub.appliedMonth || null,
        interviews: sub.interviews,
        duration: sub.duration || null,
        outcome: sub.outcome,
        salaryAnnounced: sub.salaryAnnounced,
        salaryOffered: sub.salaryOffered,
        rating: sub.rating,
        tags: [...sub.tags],
        comment: sub.comment.trim(),
        advice: sub.advice.trim(),
        email: sub.email.trim(),
        submittedAt: iso(),
        publishedAt: null,
        decisionNote: null,
      });
      save(s);
      return { id };
    },

    async getSession() {
      const email = session();
      return email ? { email } : null;
    },

    async signIn(email, password) {
      if (email.trim().toLowerCase() === DEMO_MODERATOR.email && password === DEMO_MODERATOR.password) {
        storage.setItem(SESSION_KEY, DEMO_MODERATOR.email);
        return { ok: true };
      }
      return { ok: false, error: "E-mail ou mot de passe incorrect." };
    },

    async signOut() {
      storage.removeItem(SESSION_KEY);
    },

    async listQueue() {
      requireModerator();
      return load().reports.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    },

    async listEvents(reportId) {
      requireModerator();
      return load()
        .events.filter((e) => e.reportId === reportId)
        .sort((a, b) => a.at.localeCompare(b.at));
    },

    async listRequests() {
      requireModerator();
      return load().requests.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async decide(reportId, decision: Decision) {
      const actor = requireModerator();
      const s = load();
      const r = s.reports.find((x) => x.id === reportId);
      if (!r) throw new Error("Signalement introuvable.");
      switch (decision.kind) {
        case "publish":
          r.status = "PUBLISHED";
          r.publishedAt = iso();
          r.sector = decision.sector.trim();
          r.size = decision.size;
          r.decisionNote = null;
          log(s, reportId, actor, "published");
          break;
        case "reject":
          required(decision.note, "Indiquez le motif du rejet.");
          r.status = "REJECTED";
          r.decisionNote = decision.note.trim();
          log(s, reportId, actor, "rejected", r.decisionNote);
          break;
        case "request_info":
          required(decision.note, "Indiquez les justificatifs demandés.");
          r.status = "NEEDS_INFO";
          r.decisionNote = decision.note.trim();
          log(s, reportId, actor, "info_requested", r.decisionNote);
          break;
        case "change_category":
          if (decision.cat !== r.cat) {
            log(s, reportId, actor, "category_changed", `${r.cat} → ${decision.cat}`);
            r.cat = decision.cat;
          }
          break;
        case "note":
          required(decision.note, "La note est vide.");
          log(s, reportId, actor, "note", decision.note.trim());
          break;
      }
      save(s);
    },

    async resolveRequest(requestId, accept, note) {
      const actor = requireModerator();
      const s = load();
      const req = s.requests.find((x) => x.id === requestId);
      if (!req) throw new Error("Demande introuvable.");
      if (req.status !== "open") throw new Error("Cette demande a déjà été traitée.");
      req.status = accept ? "accepted" : "rejected";
      req.resolvedAt = iso();
      req.resolutionNote = note.trim() || null;
      if (accept) {
        const reply = { date: iso().slice(0, 10), text: req.message };
        const mod = s.reports.find((x) => x.id === req.reportId);
        if (mod) {
          mod.reply = reply;
          if (req.kind === "contest") mod.status = "CONTESTED";
        }
      }
      log(s, req.reportId, actor, accept ? "request_accepted" : "request_rejected", req.resolutionNote);
      save(s);
    },

    async listReviewQueue() {
      requireModerator();
      return (load().reviews ?? []).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    },

    async decideReview(reviewId, decision) {
      requireModerator();
      const s = load();
      const r = s.reviews?.find((x) => x.id === reviewId);
      if (!r) throw new Error("Avis introuvable.");
      if (decision.kind === "publish") {
        r.status = "PUBLISHED";
        r.publishedAt = iso();
        r.decisionNote = null;
      } else {
        required(decision.note, "Indiquez le motif du rejet.");
        r.status = "REJECTED";
        r.decisionNote = decision.note.trim();
      }
      save(s);
    },
  };
}
