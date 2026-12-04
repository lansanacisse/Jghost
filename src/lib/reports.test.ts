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
  sizeOptions,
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

  it("filtre par motif et par statut", () => {
    expect(selectReports(REPORTS, { ...base, cats: ["GHOST"] }).every((r) => r.cat === "GHOST")).toBe(true);
    expect(ids({ statuses: ["CONTESTED"] })).toEqual(["GJ-01830"]);
  });

  it("cumule les critères au lieu de les remplacer", () => {
    expect(ids({ doc: true, multi: true })).toEqual(["GJ-01842", "GJ-01827", "GJ-01809"]);
    expect(ids({ doc: true, repub: true })).toEqual(["GJ-01842"]);
    expect(ids({ doc: true, repub: true, cats: ["FRAUD"] })).toEqual([]);
  });

  it("mesure la période à partir du signalement le plus récent", () => {
    expect(ids({ period: "10" })).toContain("GJ-01815"); // 19/11, 5 jours avant le 24/11
    expect(ids({ period: "10" })).not.toContain("GJ-01744"); // 02/11
    expect(ids({ period: "30" })).toContain("GJ-01744");
  });

  it("filtre par lieu, secteur, taille et type de contrat", () => {
    expect(ids({ cities: ["Paris"] })).toEqual(["GJ-01815", "GJ-01790"]);
    expect(ids({ sectors: ["Transport et logistique"] })).toEqual(["GJ-01830", "GJ-01744"]);
    expect(ids({ sizes: ["TPE"] })).toEqual(["GJ-01815", "GJ-01809"]);
    expect(ids({ contracts: ["CDD"] })).toEqual(["GJ-01744"]);
    expect(ids({ cities: ["Paris"], sizes: ["PME"] })).toEqual(["GJ-01790"]);
  });

  it("additionne les valeurs cochées dans une même rubrique", () => {
    expect(ids({ cities: ["Paris", "Lyon"] })).toEqual(["GJ-01842", "GJ-01815", "GJ-01790"]);
    expect(ids({ contracts: ["CDD", "Non précisé"] })).toEqual(["GJ-01809", "GJ-01744"]);
  });

  it("cherche un lieu dans la ville ou la région", () => {
    expect(ids({ where: "orleans" })).toEqual(["GJ-01830"]);
    expect(ids({ where: "69" })).toEqual(["GJ-01842"]);
    expect(ids({ query: "data", where: "paris" })).toEqual([]);
  });

  it("compte les offres de chaque option à critères constants", () => {
    expect(facetCount(REPORTS, base, { cities: ["Paris"] })).toBe(2);
    expect(facetCount(REPORTS, { ...base, sizes: ["PME"] }, { cities: ["Paris"] })).toBe(1);
  });

  it("ne propose que les options présentes dans les données", () => {
    expect(cityOptions(REPORTS)).toEqual(["À distance", "Lyon", "Nantes", "Orléans", "Paris", "Tours"]);
    expect(sectorOptions(REPORTS)).toContain("Numérique");
    expect(sizeOptions(REPORTS)).toEqual(["TPE", "PME", "ETI"]);
    expect(contractOptions(REPORTS)).toEqual(["CDD", "CDI", "Non précisé"]);
  });

  it("compte les filtres actifs sans la recherche ni le tri", () => {
    expect(activeFilterCount(base)).toBe(0);
    expect(activeFilterCount({ ...base, query: "lyon", where: "paris", sort: "obs" })).toBe(0);
    expect(activeFilterCount({ ...base, cats: ["GHOST"], doc: true, period: "10" })).toBe(3);
    expect(activeFilterCount({ ...base, cities: ["Lyon", "Paris"], sectors: ["Numérique"], sizes: ["PME"], contracts: ["CDI"] })).toBe(5);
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
