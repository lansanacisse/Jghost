import { describe, expect, it } from "vitest";

import { memoryStorage } from "./demo-store";
import { createSupabaseStore, type ReportRow } from "./supabase-store";

const URL = "https://projet.supabase.co";
const KEY = "cle-anon";

interface Call {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: unknown;
}

/** Faux serveur : chaque réponse est choisie selon l'adresse appelée. */
function fakeServer(routes: (call: Call) => { status?: number; body?: unknown }) {
  const calls: Call[] = [];
  const fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const call: Call = {
      url: String(input),
      method: init?.method ?? "GET",
      headers: (init?.headers ?? {}) as Record<string, string>,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    };
    calls.push(call);
    const { status = 200, body = null } = routes(call);
    return new Response(body === null ? "" : JSON.stringify(body), { status });
  }) as typeof globalThis.fetch;
  return { calls, fetch };
}

const row: ReportRow = {
  id: "GJ-02001", status: "PUBLISHED", cat: "GHOST", title: "Comptable", company: "Exemple", contract_type: "CDI", city: "Lyon",
  platform: "Indeed", url: "https://fr.indeed.com/x", pub_date: null, last_seen: null, description: "Faits", sector: "Commerce",
  size: "PME", submitted_at: "2026-12-01T10:00:00Z", published_at: "2026-12-02T10:00:00Z", reply_date: null, reply_text: null,
  observations: null, history: null,
};

const authOk = { access_token: "jeton", refresh_token: "renouv", expires_in: 3600, user: { email: "mod@exemple.fr" } };

describe("site public", () => {
  it("lit les signalements publiés dans la vue publique, avec la clé anon", async () => {
    const srv = fakeServer(() => ({ body: [row] }));
    const store = createSupabaseStore(URL, KEY, { fetch: srv.fetch, storage: null });
    const list = await store.listPublished();
    expect(list[0]).toMatchObject({ id: "GJ-02001", sector: "Commerce", size: "PME", date: "2026-12-02" });
    expect(srv.calls[0]?.url).toMatch(/^https:\/\/projet\.supabase\.co\/rest\/v1\/public_reports\?select=/);
    expect(srv.calls[0]?.headers).toMatchObject({ apikey: KEY });
    expect(srv.calls[0]?.headers).not.toHaveProperty("Authorization");
  });

  it("envoie un signalement par la fonction submit_report et renvoie sa référence", async () => {
    const srv = fakeServer(() => ({ body: "GJ-02002" }));
    const store = createSupabaseStore(URL, KEY, { fetch: srv.fetch, storage: null });
    const sub = {
      url: "", title: "T", company: "C", contract: "CDI" as const, city: "", platform: "", pub: "", last: "",
      motif: "GHOST" as const, desc: "d".repeat(30), exp: "", email: "",
    };
    expect(await store.submitReport(sub)).toEqual({ id: "GJ-02002" });
    expect(srv.calls[0]).toMatchObject({ method: "POST", url: `${URL}/rest/v1/rpc/submit_report`, body: { p: sub } });
  });

  it("affiche le message en français levé par la base, mais masque les erreurs techniques", async () => {
    const french = fakeServer(() => ({ status: 400, body: { message: "Signalement introuvable." } }));
    await expect(
      createSupabaseStore(URL, KEY, { fetch: french.fetch, storage: null }).submitCompanyRequest({
        reportId: "X", kind: "claim", email: "a@b.fr", message: "m",
      }),
    ).rejects.toThrow("Signalement introuvable.");
    const technical = fakeServer(() => ({ status: 500, body: { message: "connection refused on pg pool" } }));
    await expect(createSupabaseStore(URL, KEY, { fetch: technical.fetch, storage: null }).listPublished()).rejects.toThrow(
      "Impossible de charger les signalements.",
    );
  });
});

describe("modération", () => {
  it("connecte un modérateur et utilise son jeton pour la file", async () => {
    const srv = fakeServer((c) => {
      if (c.url.includes("grant_type=password")) return { body: authOk };
      if (c.url.endsWith("/rpc/is_moderator")) return { body: true };
      return { body: [{ ...row, email: "candidat@exemple.fr", experience: "privée" }] };
    });
    const store = createSupabaseStore(URL, KEY, { fetch: srv.fetch, storage: memoryStorage() });
    expect(await store.signIn("mod@exemple.fr", "secret")).toEqual({ ok: true });
    const queue = await store.listQueue();
    expect(queue[0]).toMatchObject({ email: "candidat@exemple.fr", experience: "privée" });
    expect(srv.calls.at(-1)?.headers.Authorization).toBe("Bearer jeton");
    expect(await store.getSession()).toEqual({ email: "mod@exemple.fr" });
  });

  it("refuse un compte qui n'est pas modérateur et le déconnecte", async () => {
    const srv = fakeServer((c) => (c.url.includes("grant_type=password") ? { body: authOk } : { body: false }));
    const store = createSupabaseStore(URL, KEY, { fetch: srv.fetch, storage: memoryStorage() });
    expect(await store.signIn("x@exemple.fr", "secret")).toEqual({ ok: false, error: "Ce compte n'a pas accès à la modération." });
    expect(srv.calls.some((c) => c.url.endsWith("/auth/v1/logout"))).toBe(true);
    await expect(store.listQueue()).rejects.toThrow("Connexion requise.");
  });

  it("signale un mauvais mot de passe", async () => {
    const srv = fakeServer(() => ({ status: 400, body: { error: "invalid_grant" } }));
    const store = createSupabaseStore(URL, KEY, { fetch: srv.fetch, storage: memoryStorage() });
    expect(await store.signIn("mod@exemple.fr", "faux")).toEqual({ ok: false, error: "E-mail ou mot de passe incorrect." });
  });

  it("renouvelle le jeton expiré avant d'appeler la base", async () => {
    let t = 0;
    const srv = fakeServer((c) => {
      if (c.url.includes("grant_type=password")) return { body: { ...authOk, expires_in: 120 } };
      if (c.url.includes("grant_type=refresh_token")) return { body: { ...authOk, access_token: "jeton-neuf" } };
      return { body: true };
    });
    const store = createSupabaseStore(URL, KEY, { fetch: srv.fetch, storage: memoryStorage(), now: () => t });
    await store.signIn("mod@exemple.fr", "secret");
    t = 90_000; // moins d'une minute avant expiration
    await store.decide("GJ-02001", { kind: "note", note: "ok" });
    const refresh = srv.calls.find((c) => c.url.includes("grant_type=refresh_token"));
    expect(refresh?.body).toEqual({ refresh_token: "renouv" });
    expect(srv.calls.at(-1)).toMatchObject({
      url: `${URL}/rest/v1/rpc/moderate_report`,
      body: { p_report_id: "GJ-02001", p_decision: { kind: "note", note: "ok" } },
      headers: { Authorization: "Bearer jeton-neuf" },
    });
  });

  it("traite une demande d'entreprise par resolve_company_request", async () => {
    const srv = fakeServer((c) => (c.url.includes("grant_type=password") ? { body: authOk } : { body: true }));
    const store = createSupabaseStore(URL, KEY, { fetch: srv.fetch, storage: memoryStorage() });
    await store.signIn("mod@exemple.fr", "secret");
    await store.resolveRequest("uuid-1", true, "Identité vérifiée");
    expect(srv.calls.at(-1)?.body).toEqual({ p_request_id: "uuid-1", p_accept: true, p_note: "Identité vérifiée" });
  });
});
