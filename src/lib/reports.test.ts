import { describe, expect, it } from "vitest";

import { REPORTS, findReport } from "./data";
import { frDate, matches, normalize, selectReports, summarize } from "./reports";

const base = { query: "", cat: null, filter: null, sort: "date" as const };

describe("recherche", () => {
  it("ignore les accents et la casse", () => {
    expect(normalize("Télétravail À Distance")).toBe("teletravail a distance");
  });

  it("exige tous les mots de la requête", () => {
    const r = findReport("GJ-01842")!;
    expect(matches(r, "data lyon")).toBe(true);
    expect(matches(r, "data paris")).toBe(false);
    expect(matches(r, "   ")).toBe(true);
  });
});

describe("sélection des signalements", () => {
  it("trie par date décroissante par défaut", () => {
    const dates = selectReports(REPORTS, base).map((r) => r.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("filtre par motif et par critère", () => {
    expect(selectReports(REPORTS, { ...base, cat: "GHOST" }).every((r) => r.cat === "GHOST")).toBe(true);
    expect(selectReports(REPORTS, { ...base, filter: "cont" }).map((r) => r.id)).toEqual(["GJ-01830"]);
    expect(selectReports(REPORTS, { ...base, filter: "multi" }).every((r) => r.obs >= 5)).toBe(true);
  });

  it("mesure « moins de 10 jours » à partir du signalement le plus récent", () => {
    const ids = selectReports(REPORTS, { ...base, filter: "recent" }).map((r) => r.id);
    expect(ids).toContain("GJ-01815"); // 19/11, 5 jours avant le 24/11
    expect(ids).not.toContain("GJ-01744"); // 02/11
  });

  it("trie par nombre d'observations", () => {
    const obs = selectReports(REPORTS, { ...base, sort: "obs" }).map((r) => r.obs);
    expect(obs).toEqual([...obs].sort((a, b) => b - a));
  });

  it("résume la sélection", () => {
    expect(summarize(REPORTS.slice(0, 2))).toBe("2 signalement(s) · 23 observations · 1 contesté(s)");
  });
});

describe("dates", () => {
  it("formate une date ISO en date française", () => {
    expect(frDate("2026-11-24")).toBe("24/11/2026");
  });
});
