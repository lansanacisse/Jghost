import { describe, expect, it } from "vitest";

import { REPORTS, findReport } from "./data";
import {
  EMPTY_QUERY,
  activeFilterCount,
  cityOptions,
  contractOptions,
  facetCount,
  frDate,
  matches,
  normalize,
  sectorOptions,
  selectReports,
  siteStats,
} from "./reports";

const base = EMPTY_QUERY;
const ids = (q: Partial<typeof base>) => selectReports(REPORTS, { ...base, ...q }).map((r) => r.id);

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

describe("filtres", () => {
  it("trie par date décroissante par défaut", () => {
    const dates = selectReports(REPORTS, base).map((r) => r.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("filtre par motif", () => {
    expect(selectReports(REPORTS, { ...base, cats: ["GHOST"] }).every((r) => r.cat === "GHOST")).toBe(true);
  });



  it("filtre par lieu, secteur et type de contrat", () => {
    expect(ids({ cities: ["Paris"] })).toEqual(["GJ-01815", "GJ-01790"]);
    expect(ids({ sectors: ["Transport et logistique"] })).toEqual(["GJ-01830", "GJ-01744"]);
    expect(ids({ contracts: ["CDD"] })).toEqual(["GJ-01744"]);
    expect(ids({ cities: ["Paris"], contracts: ["CDI"] })).toEqual(["GJ-01815", "GJ-01790"]);
  });

  it("additionne les valeurs cochées dans une même rubrique", () => {
    expect(ids({ cities: ["Paris", "Lyon"] })).toEqual(["GJ-01842", "GJ-01815", "GJ-01790"]);
    expect(ids({ contracts: ["CDD", "Non précisé"] })).toEqual(["GJ-01809", "GJ-01744"]);
  });

  it("cherche un lieu dans la ville", () => {
    expect(ids({ where: "orleans" })).toEqual(["GJ-01830"]);
    expect(ids({ query: "data", where: "paris" })).toEqual([]);
  });

  it("compte les offres de chaque option à critères constants", () => {
    expect(facetCount(REPORTS, base, { cities: ["Paris"] })).toBe(2);
    expect(facetCount(REPORTS, { ...base, contracts: ["CDD"] }, { cities: ["Paris"] })).toBe(0);
  });

  it("ne propose que les options présentes dans les données", () => {
    expect(cityOptions(REPORTS)).toEqual(["À distance", "Lyon", "Nantes", "Orléans", "Paris", "Tours"]);
    expect(sectorOptions(REPORTS)).toContain("Numérique");
    expect(contractOptions(REPORTS)).toEqual(["CDD", "CDI", "Non précisé"]);
  });

  it("compte les filtres actifs sans la recherche ni le tri", () => {
    expect(activeFilterCount(base)).toBe(0);
    expect(activeFilterCount({ ...base, query: "lyon", where: "paris", sort: "obs" })).toBe(0);
    expect(activeFilterCount({ ...base, cats: ["GHOST"], contracts: ["CDI"] })).toBe(2);
    expect(activeFilterCount({ ...base, cities: ["Lyon", "Paris"], sectors: ["Numérique"], contracts: ["CDI"] })).toBe(4);
  });

  it("trie par nombre d'observations", () => {
    const obs = selectReports(REPORTS, { ...base, sort: "obs" }).map((r) => r.obs);
    expect(obs).toEqual([...obs].sort((a, b) => b - a));
  });

});

describe("dates", () => {
  it("formate une date ISO en date française", () => {
    expect(frDate("2026-11-24")).toBe("24/11/2026");
  });
});

describe("chiffres clés", () => {
  it("compte offres, entreprises, faits vérifiés, offres anciennes et réponses", () => {
    expect(siteStats(REPORTS)).toEqual({ offers: 7, companies: 5, verified: 3, longRunning: 5, replies: 2 });
  });
  it("renvoie des zéros sans signalement", () => {
    expect(siteStats([])).toEqual({ offers: 0, companies: 0, verified: 0, longRunning: 0, replies: 0 });
  });
});
