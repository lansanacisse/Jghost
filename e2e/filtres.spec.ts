import { expect, test, type Page } from "@playwright/test";

const count = (page: Page) => page.locator("#resultats");
const results = (page: Page) => page.getByRole("list", { name: "Offres signalées" }).locator("> li");
const box = (page: Page, name: string | RegExp) => page.getByRole("checkbox", { name });
/** Les rubriques du panneau « Affiner la recherche » sont repliées au chargement. */
const open = async (page: Page, ...titles: string[]) => {
  for (const title of titles) await page.locator("summary", { hasText: title }).click();
};

test.describe("Accueil : recherche", () => {
  test("présente l'introduction, la barre de recherche et tous les signalements", async ({ page }) => {
    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ne postulez pas dans le vide.");
    await expect(page.getByLabel("Offre, entreprise ou plateforme")).toHaveAttribute(
      "placeholder",
      "Poste ou entreprise",
    );
    await expect(page.locator("main")).toContainText("Consultez les observations de candidats, repérez les annonces qui interrogent");
    await expect(page).toHaveTitle("LensUp Work : voyez au-delà des offres d'emploi");
    await expect(page.getByLabel("Ville ou région")).toBeVisible();
    await expect(page.getByRole("button", { name: "Rechercher" })).toBeVisible();
    await expect(count(page)).toContainText("7 offres signalées au total");
    await expect(results(page)).toHaveCount(7);
    for (const item of await results(page).allInnerTexts()) expect(item.trim()).not.toMatch(/^\d/);
  });

  test("applique la recherche à l'envoi, par poste et par lieu", async ({ page }) => {
    await page.goto("./");
    await page.getByLabel("Offre, entreprise ou plateforme").fill("altamira");
    await expect(count(page)).toContainText("7 offres");
    await page.getByLabel("Ville ou région").fill("paris");
    await page.getByRole("button", { name: "Rechercher" }).click();
    await expect(count(page)).toContainText("1 offre sur 7 au total pour « altamira, paris »");
    await expect(results(page)).toContainText("Ingénieur·e IA");
    await expect(page).toHaveURL(/q=altamira&ou=paris/);

    await page.getByLabel("Ville ou région").fill("");
    await page.getByLabel("Ville ou région").press("Enter");
    await expect(count(page)).toContainText("2 offres sur 7");
  });

  test("ouvre la fiche en cliquant sur une carte", async ({ page }) => {
    await page.goto("./");
    await results(page).first().getByRole("link").click();
    await expect(page).toHaveURL(/signalements\/GJ-01842\/$/);
  });
});

test.describe("Accueil : recherche avancée", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("affiche les rubriques avec le nombre d'offres de chaque option", async ({ page }) => {
    await page.goto("./");
    const panel = page.getByRole("complementary", { name: "Affiner la recherche" });
    await expect(panel).toBeVisible();
    for (const title of ["Motif", "Lieu", "Type de contrat", "Secteur"]) {
      await expect(panel.locator("summary", { hasText: title })).toBeVisible();
    }
    await expect(panel.locator("details[open]")).toHaveCount(0);
    await expect(box(page, "Paris (2)")).toBeHidden();
    await open(page, "Motif", "Lieu");
    await expect(box(page, "Paris (2)")).toBeVisible();
    await expect(box(page, "Job fantôme (3)")).toBeVisible();
    for (const removed of ["Taille de l'entreprise", "Statut", "Signalé depuis", "Autres critères"]) {
      await expect(panel.locator("summary", { hasText: removed })).toHaveCount(0);
    }
    await expect(page.locator("main button[aria-pressed]")).toHaveCount(0);
    // Chiffres clés retirés de l'accueil pour le moment (composant SiteStats conservé).
    await expect(page.getByRole("region", { name: "LensUp Work en chiffres" })).toHaveCount(0);
  });

  test("propose tous les types de contrat, dans l'ordre", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator("main")).not.toContainText("Non précisé");
    await open(page, "Type de contrat");
    const contracts = page.locator("details", { has: page.locator("summary", { hasText: "Type de contrat" }) }).getByRole("checkbox");
    await expect(contracts).toHaveCount(6);
    for (const [i, name] of ["CDI (5)", "CDD (1)", "Intérim (0)", "Alternance (0)", "Stage (0)", "Freelance (0)"].entries()) {
      await expect(contracts.nth(i)).toHaveAccessibleName(name);
    }
    await box(page, "Intérim (0)").click();
    await expect(count(page)).toContainText("0 offre sur 7");
    await expect(page).toHaveURL(/contrat=Int%C3%A9rim/);
  });

  test("additionne les valeurs d'une rubrique et croise les rubriques", async ({ page }) => {
    await page.goto("./");
    await open(page, "Lieu", "Type de contrat");
    await box(page, /^Paris/).click();
    await box(page, /^Lyon/).click();
    await expect(count(page)).toContainText("3 offres sur 7");
    await expect(page).toHaveURL(/lieu=Lyon&lieu=Paris|lieu=Paris&lieu=Lyon/);

    // Les compteurs des autres rubriques tiennent compte des lieux cochés.
    await expect(box(page, /^CDI/)).toHaveAccessibleName(/\(3\)/);
    await expect(box(page, /^CDD/)).toHaveAccessibleName(/\(0\)/);
    await box(page, /^CDI/).click();
    await expect(count(page)).toContainText("3 offres sur 7");
    await expect(page).toHaveURL(/contrat=CDI/);

    await page.reload();
    await expect(box(page, /^Paris/)).toHaveAttribute("data-state", "checked");
    await expect(box(page, /^CDI/)).toHaveAttribute("data-state", "checked");
    await expect(count(page)).toContainText("3 offres sur 7");

    await page.getByRole("button", { name: "Effacer (3)" }).click();
    await expect(count(page)).toContainText("7 offres signalées au total");
    await expect(page).not.toHaveURL(/lieu=/);
  });

  test("filtre par contrat et par secteur", async ({ page }) => {
    await page.goto("./");
    await open(page, "Type de contrat");
    await box(page, /^CDD/).click();
    await expect(results(page)).toHaveCount(1);
    await expect(results(page)).toContainText("Comptable fournisseurs");
    await box(page, /^CDD/).click();

    await open(page, "Secteur");
    await box(page, /^Transport et logistique/).click();
    await expect(count(page)).toContainText("2 offres sur 7");
  });

  test("lit les critères depuis l'adresse et ignore les valeurs inconnues", async ({ page }) => {
    await page.goto("./?motif=GHOST&motif=XXX&lieu=Marseille&taille=PME&statut=CONTESTED");
    await expect(box(page, /^Job fantôme/)).toHaveAttribute("data-state", "checked");
    await expect(page.getByRole("button", { name: "Effacer (1)" })).toBeVisible();
    await expect(count(page)).toContainText("3 offres sur 7");
  });

  test("trie par nombre d'observations", async ({ page }) => {
    await page.goto("./");
    await page.getByLabel("Trier par").selectOption("obs");
    await expect(results(page).first()).toContainText("Data Analyst confirmé");
    await expect(page).toHaveURL(/tri=obs/);
  });

  test("propose de tout effacer quand rien ne correspond", async ({ page }) => {
    await page.goto("./?motif=FRAUD&contrat=CDD");
    await expect(page.getByText("Aucun signalement ne correspond à ces critères.")).toBeVisible();
    await page.getByRole("button", { name: "Tout effacer" }).click();
    await expect(count(page)).toContainText("7 offres signalées au total");
  });

  test("l'ancienne adresse /explorer/ renvoie vers l'accueil avec ses critères", async ({ page }) => {
    await page.goto("explorer/?motif=FRAUD");
    await expect(page).toHaveURL(/\/Jghost\/\?motif=FRAUD$/);
    await expect(count(page)).toContainText("1 offre sur 7");
  });
});

test.describe("Accueil : petit écran", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("le panneau de recherche avancée s'ouvre avec un bouton", async ({ page }) => {
    await page.goto("./");
    const toggle = page.getByRole("button", { name: "Affiner la recherche" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("complementary", { name: "Affiner la recherche" })).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await open(page, "Lieu");
    await box(page, /^Paris/).click();
    await expect(count(page)).toContainText("2 offres sur 7");
    await expect(page.getByRole("button", { name: "Affiner la recherche (1)" })).toBeVisible();
  });
});
