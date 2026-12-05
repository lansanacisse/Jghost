import { describe, expect, it } from "vitest";

import { hostOf, isValidEmail, todayIso, validateDetails, type ReportDetails } from "./validation";

const valid: ReportDetails = {
  title: "Data Analyst",
  company: "Altamira Conseil",
  contract: "CDI",
  pub: "2026-11-01",
  last: "2026-11-20",
  motif: "REPOST",
  desc: "Annonce republiée trois fois depuis juillet sans changement.",
  accepted: true,
};
const TODAY = "2026-11-28";

describe("adresse de l'annonce", () => {
  it("extrait le nom d'hôte sans www", () => {
    expect(hostOf("https://www.linkedin.com/jobs/view/1")).toBe("linkedin.com");
  });
  it("refuse ce qui n'est pas une adresse http(s)", () => {
    expect(hostOf("pas une url")).toBe("");
    expect(hostOf("ftp://exemple.fr/offre")).toBe("");
  });
});

describe("e-mail", () => {
  it("valide une adresse simple", () => {
    expect(isValidEmail("rh@exemple.fr")).toBe(true);
    expect(isValidEmail("rh@exemple")).toBe(false);
  });
});

describe("étape Détails", () => {
  it("accepte un signalement complet", () => {
    expect(validateDetails(valid, TODAY)).toEqual([]);
  });

  it("liste les champs manquants", () => {
    const fields = validateDetails({ ...valid, title: " ", motif: "", desc: "court", accepted: false }, TODAY).map((e) => e.field);
    expect(fields).toEqual(["title", "motif", "desc", "accepted"]);
  });

  it("accepte un e-mail vide mais refuse un e-mail mal formé", () => {
    expect(validateDetails({ ...valid, email: "" }, TODAY)).toEqual([]);
    expect(validateDetails({ ...valid, email: "pas-un-mail" }, TODAY).map((e) => e.field)).toEqual(["email"]);
  });

  it("demande le type de contrat", () => {
    expect(validateDetails({ ...valid, contract: "" }, TODAY).map((e) => e.field)).toEqual(["contract"]);
  });

  it("refuse les dates futures ou inversées", () => {
    expect(validateDetails({ ...valid, pub: "2027-01-01", last: "" }, TODAY).map((e) => e.field)).toEqual(["pub"]);
    expect(validateDetails({ ...valid, last: "2026-10-01" }, TODAY).map((e) => e.field)).toEqual(["last"]);
  });
});

describe("date du jour", () => {
  it("produit le format AAAA-MM-JJ", () => {
    expect(todayIso(new Date(2026, 10, 3))).toBe("2026-11-03");
  });
});
