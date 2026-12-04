import { expect, test, type Page } from "@playwright/test";

const count = (page: Page) => page.locator("#resultats");
const results = (page: Page) => page.getByRole("list", { name: "Offres signalées" }).locator("> li");
const box = (page: Page, name: string | RegExp) => page.getByRole("checkbox", { name });

test.describe("Accueil : recherche", () => {
  test("présente l'introduction, la barre de recherche et tous les signalements", async ({ page }) => {
    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Signalez les offres d'emploi suspectes. Consultez ce que d'autres candidats ont observé.",
    );
    await expect(page.getByLabel("Poste, entreprise ou plateforme")).toBeVisible();
    await expect(page.getByLabel("Ville ou région")).toBeVisible();
    await expect(page.getByRole("button", { name: "Rechercher" })).toBeVisible();
    await expect(count(page)).toContainText("7 offres signalées au total");
    await expect(results(page)).toHaveCount(7);
    for (const item of await results(page).allInnerTexts()) expect(item.trim()).not.toMatch(/^\d/);
  });

  test("applique la recherche à l'envoi, par poste et par lieu", async ({ page }) => {
    await page.goto("./");
    await page.getByLabel("Poste, entreprise ou plateforme").fill("altamira");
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
    for (const title of ["Motif", "Lieu", "Type de contrat", "Secteur", "Taille de l'entreprise", "Statut", "Signalé depuis", "Autres critères"]) {
      await expect(panel.locator("summary", { hasText: title })).toBeVisible();
    }
    await expect(box(page, "Paris (2)")).toBeVisible();
    await expect(box(page, "Job fantôme (3)")).toBeVisible();
    await expect(page.locator("main button[aria-pressed]")).toHaveCount(0);
  });

  test("additionne les valeurs d'une rubrique et croise les rubriques", async ({ page }) => {
    await page.goto("./");
    await box(page, /^Paris/).click();
    await box(page, /^Lyon/).click();
    await expect(count(page)).toContainText("3 offres sur 7");
    await expect(page).toHaveURL(/lieu=Lyon&lieu=Paris|lieu=Paris&lieu=Lyon/);

    // Les compteurs des autres rubriques tiennent compte des lieux cochés.
    await page.locator("summary", { hasText: "Taille de l'entreprise" }).click();
    await expect(box(page, /^PME/)).toHaveAccessibleName(/\(2\)/);
    await box(page, /^PME/).click();
    await expect(count(page)).toContainText("2 offres sur 7");
    await expect(page).toHaveURL(/taille=PME/);

    await page.reload();
    await expect(box(page, /^Paris/)).toHaveAttribute("data-state", "checked");
    await expect(box(page, /^PME/)).toBeVisible();
    await expect(count(page)).toContainText("2 offres sur 7");

    await page.getByRole("button", { name: "Effacer (3)" }).click();
    await expect(count(page)).toContainText("7 offres signalées au total");
    await expect(page).not.toHaveURL(/lieu=/);
  });

  test("filtre par motif, contrat, statut, période et autres critères", async ({ page }) => {
    await page.goto("./");
    await box(page, /^CDD/).click();
    await expect(results(page)).toHaveCount(1);
    await expect(results(page)).toContainText("Comptable fournisseurs");
    await box(page, /^CDD/).click();

    await page.locator("summary", { hasText: "Statut" }).click();
    await box(page, /^Contestés/).click();
    await expect(count(page)).toContainText("1 offre sur 7");
    await box(page, /^Contestés/).click();

    await page.locator("summary", { hasText: "Signalé depuis" }).click();
    await page.getByRole("radio", { name: "10 derniers jours" }).check();
    await expect(page.getByRole("link", { name: /Comptable fournisseurs/ })).toHaveCount(0);
    await page.getByRole("radio", { name: "Toute période" }).check();
    await expect(page.getByRole("link", { name: /Comptable fournisseurs/ })).toHaveCount(1);

    await page.locator("summary", { hasText: "Autres critères" }).click();
    await box(page, /^Avec justificatifs publiés/).click();
    await box(page, /^5 observations ou plus/).click();
    await expect(count(page)).toContainText("3 offres sur 7");
    await expect(page).toHaveURL(/justificatifs=1/);
    await expect(page).toHaveURL(/observations=5/);
  });

  test("lit les critères depuis l'adresse et ignore les valeurs inconnues", async ({ page }) => {
    await page.goto("./?motif=GHOST&motif=XXX&statut=INCONNU&lieu=Marseille&taille=XXL");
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
    await page.goto("./?motif=FRAUD&justificatifs=1&republication=1");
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
    await box(page, /^Paris/).click();
    await expect(count(page)).toContainText("2 offres sur 7");
    await expect(page.getByRole("button", { name: "Affiner la recherche (1)" })).toBeVisible();
  });
});
