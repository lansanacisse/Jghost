import { beforeEach, describe, expect, it } from "vitest";

import { REPORTS } from "@/lib/data";

import { seedToModReport } from "./demo-seed";
import { DEMO_MODERATOR, createDemoStore, memoryStorage, type KeyValueStorage } from "./demo-store";
import { findDuplicates, titleSimilarity, toPublicReport } from "./mapping";
import type { Store, Submission } from "./types";

const submission: Submission = {
  url: "https://www.indeed.fr/offre/1",
  title: "Développeur·se Java",
  company: "Société Test",
  contract: "Intérim",
  city: "Lille",
  platform: "Indeed",
  pub: "2026-09-01",
  last: "2026-11-20",
  motif: "GHOST",
  desc: "Annonce toujours en ligne depuis septembre, sans aucune réponse aux candidatures.",
  exp: "Candidature envoyée le 10/09.",
  email: "candidat@exemple.fr",
};

let storage: KeyValueStorage;
let store: Store;
let clock = 0;

beforeEach(() => {
  storage = memoryStorage();
  clock = Date.parse("2026-12-01T10:00:00Z");
  store = createDemoStore(storage, () => new Date((clock += 1000)));
});

const signIn = () => store.signIn(DEMO_MODERATOR.email, DEMO_MODERATOR.password);

describe("envoi d'un signalement", () => {
  it("crée un dossier en attente, invisible du public", async () => {
    const before = (await store.listPublished()).length;
    const { id } = await store.submitReport(submission);
    expect(id).toBe("GJ-01910");
    expect(await store.listPublished()).toHaveLength(before);
    expect(await store.getPublished(id)).toBeNull();
  });

  it("numérote les signalements à la suite", async () => {
    await store.submitReport(submission);
    expect((await store.submitReport(submission)).id).toBe("GJ-01911");
  });
});

describe("accès à la modération", () => {
  it("refuse la file sans connexion", async () => {
    await expect(store.listQueue()).rejects.toThrow("Connexion requise.");
  });

  it("refuse un mauvais mot de passe", async () => {
    expect(await store.signIn(DEMO_MODERATOR.email, "faux")).toEqual({ ok: false, error: "E-mail ou mot de passe incorrect." });
    expect(await store.getSession()).toBeNull();
  });

  it("ouvre puis ferme la session", async () => {
    expect(await signIn()).toEqual({ ok: true });
    expect(await store.getSession()).toEqual({ email: DEMO_MODERATOR.email });
    await store.signOut();
    expect(await store.getSession()).toBeNull();
  });
});

describe("décisions", () => {
  it("publie : le signalement apparaît côté public, sans donnée privée", async () => {
    const { id } = await store.submitReport(submission);
    await signIn();
    await store.decide(id, { kind: "publish", sector: "Numérique", size: "PME" });
    const pub = await store.getPublished(id);
    expect(pub).toMatchObject({ id, status: "PUBLISHED", sector: "Numérique", size: "PME", contractType: "Intérim" });
    expect(JSON.stringify(pub)).not.toContain("candidat@exemple.fr");
    expect(JSON.stringify(pub)).not.toContain("Candidature envoyée");
    expect((await store.listEvents(id)).map((e) => e.action)).toEqual(["submitted", "published"]);
  });

  it("exige un motif pour rejeter ou demander des justificatifs", async () => {
    const { id } = await store.submitReport(submission);
    await signIn();
    await expect(store.decide(id, { kind: "reject", note: " " })).rejects.toThrow("Indiquez le motif du rejet.");
    await expect(store.decide(id, { kind: "request_info", note: "" })).rejects.toThrow("Indiquez les justificatifs demandés.");
    await store.decide(id, { kind: "reject", note: "Doublon de GJ-01842" });
    const r = (await store.listQueue()).find((x) => x.id === id);
    expect(r).toMatchObject({ status: "REJECTED", decisionNote: "Doublon de GJ-01842" });
    expect(await store.getPublished(id)).toBeNull();
  });

  it("change le motif et journalise l'ancien et le nouveau", async () => {
    const { id } = await store.submitReport(submission);
    await signIn();
    await store.decide(id, { kind: "change_category", cat: "FRAUD" });
    const events = await store.listEvents(id);
    expect(events.at(-1)).toMatchObject({ action: "category_changed", note: "GHOST → FRAUD", actor: DEMO_MODERATOR.email });
  });

  it("conserve les données entre deux chargements", async () => {
    const { id } = await store.submitReport(submission);
    const again = createDemoStore(storage);
    await again.signIn(DEMO_MODERATOR.email, DEMO_MODERATOR.password);
    expect((await again.listQueue()).some((r) => r.id === id)).toBe(true);
  });
});

describe("demandes des entreprises", () => {
  it("une contestation acceptée rend le signalement « contesté » avec la réponse publiée", async () => {
    const { id } = await store.submitReport(submission);
    await signIn();
    await store.decide(id, { kind: "publish", sector: "", size: null });
    const message = "Le poste a été pourvu en octobre et l'annonce retirée de notre site carrière.";
    await store.submitCompanyRequest({ reportId: id, kind: "contest", email: "rh@test.fr", message });
    const req = (await store.listRequests()).find((r) => r.reportId === id)!;
    expect(req.status).toBe("open");
    await store.resolveRequest(req.id, true, "Vérifié par téléphone");
    expect(await store.getPublished(id)).toMatchObject({ status: "CONTESTED", reply: { text: message } });
    await expect(store.resolveRequest(req.id, false, "")).rejects.toThrow("déjà été traitée");
  });

  it("accepte une réponse sur un signalement de démonstration", async () => {
    await signIn();
    const seed = (await store.listRequests()).find((r) => r.reportId === "GJ-01815")!;
    await store.resolveRequest(seed.id, true, "");
    expect(await store.getPublished("GJ-01815")).toMatchObject({ status: "CONTESTED", reply: { text: seed.message } });
  });

  it("refuse une demande sur un signalement non publié", async () => {
    const { id } = await store.submitReport(submission);
    await expect(
      store.submitCompanyRequest({ reportId: id, kind: "claim", email: "a@b.fr", message: "x".repeat(40) }),
    ).rejects.toThrow("Signalement introuvable.");
  });
});

describe("signalements de démonstration", () => {
  it("s'affichent à l'identique, qu'ils viennent du code ou de la base", () => {
    for (const r of REPORTS) expect(toPublicReport(seedToModReport(r))).toEqual(r);
  });

  it("figurent dans l'onglet des publiés de la modération", async () => {
    await signIn();
    const queue = await store.listQueue();
    expect(queue.filter((r) => r.status === "PUBLISHED" || r.status === "CONTESTED").map((r) => r.id).sort()).toEqual(
      REPORTS.map((r) => r.id).sort(),
    );
    expect(await store.listPublished()).toEqual(REPORTS);
  });
});

describe("outils de modération", () => {
  it("repère les doublons probables (même entreprise, intitulé proche)", () => {
    expect(titleSimilarity("Data Analyst confirmé (H/F)", "Data Analyst confirmé")).toBeGreaterThan(0.6);
    const dupes = findDuplicates(
      { id: "X", company: "Altamira Conseil", title: "Data Analyst confirmé (H/F)" },
      [
        { id: "A", company: "altamira conseil", title: "Data Analyst confirmé (H/F)" },
        { id: "B", company: "Altamira Conseil", title: "Ingénieur IA" },
        { id: "C", company: "Autre", title: "Data Analyst confirmé (H/F)" },
      ],
    );
    expect(dupes).toEqual([{ id: "A", score: 1 }]);
  });

  it("construit l'historique public à partir des dates", () => {
    const r = toPublicReport({
      id: "GJ-1", status: "PUBLISHED", cat: "GHOST", title: "T", company: "C", contractType: "CDI", city: "", platform: "Indeed",
      url: "https://fr.indeed.com/x", pubDate: "2026-01-02", lastSeen: "2026-03-04", description: "d", experience: "e", email: "m",
      sector: "", size: null, submittedAt: "2026-03-05T10:00:00Z", publishedAt: "2026-03-06T10:00:00Z", decisionNote: null,
      reply: null, observations: null, history: null,
    });
    expect(r.history).toEqual([
      { date: "2026-01-02", event: "Annonce publiée sur Indeed" },
      { date: "2026-03-04", event: "Dernière observation" },
      { date: "2026-03-06", event: "Signalement publié" },
    ]);
    expect(r.source).toBe("fr.indeed.com/…");
  });
});

describe("avis sur les recrutements", () => {
  const avis = {
    company: "Société Test",
    title: "Comptable",
    contract: "CDI" as const,
    city: "Lille",
    appliedMonth: "2026-10",
    interviews: 2,
    duration: "1_2W" as const,
    outcome: "REJECTED" as const,
    salaryAnnounced: 35000,
    salaryOffered: null,
    rating: 3,
    tags: ["FEEDBACK" as const],
    comment: "Deux entretiens, refus motivé reçu au bout de dix jours.",
    advice: "",
    email: "moi@exemple.fr",
  };

  it("garde un avis envoyé en attente jusqu'à sa publication", async () => {
    const before = await store.listReviews();
    expect(before.length).toBeGreaterThan(0);
    const { id } = await store.submitReview(avis);
    expect(id).toBe("AV-00122");
    expect(await store.listReviews()).toHaveLength(before.length);

    await signIn();
    await store.decideReview(id, { kind: "publish" });
    const after = await store.listReviews();
    expect(after[0]).toMatchObject({ id, company: "Société Test", rating: 3 });
    expect(after[0]).not.toHaveProperty("email");
  });

  it("réserve la file des avis aux modérateurs et exige un motif de rejet", async () => {
    await expect(store.listReviewQueue()).rejects.toThrow("Connexion requise.");
    await signIn();
    const { id } = await store.submitReview(avis);
    await expect(store.decideReview(id, { kind: "reject", note: " " })).rejects.toThrow("Indiquez le motif du rejet.");
    await store.decideReview(id, { kind: "reject", note: "Propos non factuels." });
    expect((await store.listReviewQueue()).find((r) => r.id === id)).toMatchObject({ status: "REJECTED", decisionNote: "Propos non factuels." });
  });

  it("refuse une note hors limites", async () => {
    await expect(store.submitReview({ ...avis, rating: 6 })).rejects.toThrow("note");
  });

  it("complète un état enregistré avant l'ajout des avis", async () => {
    await store.submitReport(submission);
    const raw = JSON.parse(storage.getItem("lensup-demo-v2") ?? "{}") as Record<string, unknown>;
    delete raw.reviews;
    delete raw.reviewSeq;
    storage.setItem("lensup-demo-v2", JSON.stringify(raw));
    expect((await createDemoStore(storage).listReviews()).length).toBeGreaterThan(0);
  });
});
