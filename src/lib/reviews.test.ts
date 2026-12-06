import { describe, expect, it } from "vitest";

import { filterReviews, parseSalary, summarizeByCompany, validateReview, type Review, type ReviewDraft } from "./reviews";

const draft: ReviewDraft = {
  company: "Kerlis Digital",
  title: "Développeur",
  contract: "CDI",
  city: "Nantes",
  appliedMonth: "2026-10",
  interviews: "2",
  duration: "1_2W",
  outcome: "OFFER",
  salaryAnnounced: "40 000 €",
  salaryOffered: "42k",
  rating: "4",
  tags: ["FEEDBACK"],
  comment: "Deux entretiens bien organisés, réponse sous dix jours comme annoncé.",
  advice: "",
  email: "",
  accepted: true,
};

const fields = (d: ReviewDraft) => validateReview(d, "2026-12").map((e) => e.field);

describe("salaire saisi", () => {
  it("accepte espaces, euro et « k »", () => {
    expect(parseSalary("40 000 €")).toBe(40000);
    expect(parseSalary("42k")).toBe(42000);
    expect(parseSalary("38,5k")).toBe(38500);
    expect(parseSalary("")).toBeNull();
    expect(parseSalary("beaucoup")).toBeNaN();
  });
});

describe("validation d'un avis", () => {
  it("accepte un avis complet", () => {
    expect(fields(draft)).toEqual([]);
  });

  it("signale les champs obligatoires manquants", () => {
    expect(fields({ ...draft, company: " ", outcome: "", rating: "", comment: "Trop court", accepted: false })).toEqual([
      "company",
      "outcome",
      "rating",
      "comment",
      "accepted",
    ]);
  });

  it("refuse un mois futur et un salaire hors limites", () => {
    expect(fields({ ...draft, appliedMonth: "2027-01", salaryOffered: "120", salaryAnnounced: "abc" })).toEqual([
      "appliedMonth",
      "salaryAnnounced",
      "salaryOffered",
    ]);
  });
});

const review = (r: Partial<Review>): Review => ({
  id: "AV-1",
  company: "Altamira Conseil",
  title: "Analyste",
  contractType: "CDI",
  city: "Lyon",
  appliedMonth: null,
  interviews: 0,
  duration: null,
  outcome: "NO_REPLY",
  salaryAnnounced: null,
  salaryOffered: null,
  rating: 1,
  tags: [],
  comment: "",
  advice: "",
  publishedAt: "2026-11-01T00:00:00Z",
  ...r,
});

describe("synthèse par entreprise", () => {
  const list = [
    review({ id: "1", outcome: "NO_REPLY", rating: 1 }),
    review({ id: "2", company: "altamira conseil", outcome: "REJECTED", rating: 4, interviews: 3, salaryOffered: 36000 }),
    review({ id: "3", outcome: "ONGOING", rating: 3, salaryOffered: 40000 }),
    review({ id: "4", company: "Kerlis Digital", city: "Nantes", outcome: "OFFER", rating: 5 }),
  ];

  it("regroupe sans tenir compte de la casse et calcule les indicateurs", () => {
    const [altamira, kerlis] = summarizeByCompany(list);
    expect(altamira).toMatchObject({ company: "Altamira Conseil", count: 3, rating: 2.7, replyRate: 50, medianOffered: 38000, interviews: 1 });
    expect(kerlis).toMatchObject({ count: 1, replyRate: 100, medianOffered: null });
  });

  it("filtre par texte (sans accents) et par issue", () => {
    expect(filterReviews(list, "nantes").map((r) => r.id)).toEqual(["4"]);
    expect(filterReviews(list, "ALTAMIRA", "REJECTED").map((r) => r.id)).toEqual(["2"]);
  });
});
