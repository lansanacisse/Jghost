import { expect, test, type Page } from "@playwright/test";

const count = (page: Page) => page.locator("p[aria-live]").first();

test.describe("Explorateur : filtres", () => {
  test("affiche une barre de filtres libellée, sans pastilles", async ({ page }) => {
    await page.goto("explorer/");
    await expect(page.getByLabel("Motif")).toBeVisible();
    await expect(page.getByLabel("Statut")).toBeVisible();
    await expect(page.getByLabel("Signalé depuis")).toBeVisible();
    await expect(page.getByLabel("Trier par")).toBeVisible();
    await expect(page.locator("main button[aria-pressed]")).toHaveCount(0);
    await expect(count(page)).toContainText("7 offres signalées au total");
  });

  test("cumule les critères et les conserve dans l'adresse", async ({ page }) => {
    await page.goto("explorer/");
    await page.getByLabel("Avec justificatifs publiés").click();
    await page.getByLabel("5 observations ou plus").click();
    await expect(count(page)).toContainText("3 offres sur 7");
    await expect(page).toHaveURL(/justificatifs=1/);
    await expect(page).toHaveURL(/observations=5/);

    await page.reload();
    await expect(page.getByLabel("Avec justificatifs publiés")).toHaveAttribute("data-state", "checked");
    await expect(count(page)).toContainText("3 offres sur 7");

    await page.getByRole("button", { name: "Effacer les filtres (2)" }).click();
    await expect(count(page)).toContainText("7 offres signalées au total");
    await expect(page).not.toHaveURL(/justificatifs/);
  });

  test("filtre par statut, motif et période", async ({ page }) => {
    await page.goto("explorer/");
    await page.getByLabel("Statut").selectOption("CONTESTED");
    await expect(count(page)).toContainText("1 offre sur 7");
    await page.getByLabel("Statut").selectOption("");

    await page.getByLabel("Signalé depuis").selectOption("10");
    await expect(page.getByRole("link", { name: /Comptable fournisseurs/ })).toHaveCount(0);
    await page.getByLabel("Signalé depuis").selectOption("30");
    await expect(page.getByRole("link", { name: /Comptable fournisseurs/ })).toHaveCount(1);
  });

  test("filtre par lieu, secteur, type de contrat et taille d'entreprise", async ({ page }) => {
    await page.goto("explorer/");
    await page.getByLabel("Lieu").selectOption("Paris");
    await expect(count(page)).toContainText("2 offres sur 7");
    await page.getByLabel("Taille de l'entreprise").selectOption("PME");
    await expect(count(page)).toContainText("1 offre sur 7");
    await expect(page.locator("main ul li")).toContainText("Ingénieur·e IA");
    await expect(page).toHaveURL(/lieu=Paris/);
    await expect(page).toHaveURL(/taille=PME/);
    await page.getByRole("button", { name: "Effacer les filtres (2)" }).click();

    await page.getByLabel("Secteur").selectOption("Transport et logistique");
    await page.getByLabel("Type de contrat").selectOption("CDD");
    await expect(count(page)).toContainText("1 offre sur 7");
    await expect(page.locator("main ul li")).toContainText("Comptable fournisseurs");

    await page.reload();
    await expect(page.getByLabel("Secteur")).toHaveValue("Transport et logistique");
    await expect(page.getByLabel("Type de contrat")).toHaveValue("CDD");
  });

  test("lit les filtres depuis l'adresse et ignore les valeurs inconnues", async ({ page }) => {
    await page.goto("explorer/?motif=GHOST&statut=INCONNU&lieu=Marseille&taille=XXL");
    await expect(page.getByLabel("Motif")).toHaveValue("GHOST");
    await expect(page.getByLabel("Statut")).toHaveValue("");
    await expect(page.getByLabel("Lieu")).toHaveValue("");
    await expect(page.getByLabel("Taille de l'entreprise")).toHaveValue("");
    await expect(count(page)).toContainText("3 offres sur 7");
  });

  test("trie par nombre d'observations", async ({ page }) => {
    await page.goto("explorer/");
    await page.getByLabel("Trier par").selectOption("obs");
    await expect(page.locator("main ul li").first()).toContainText("Data Analyst confirmé");
    await expect(page).toHaveURL(/tri=obs/);
  });

  test("propose d'élargir les filtres quand rien ne correspond", async ({ page }) => {
    await page.goto("explorer/?motif=FRAUD&justificatifs=1&republication=1");
    await expect(page.getByText("Aucun signalement ne correspond à ces critères.")).toBeVisible();
    await page.getByRole("button", { name: "Effacer les filtres", exact: true }).click();
    await expect(count(page)).toContainText("7 offres signalées au total");
  });
});

test.describe("Accueil : filtres", () => {
  test("affiche le total des offres, sans numérotation ni synthèse", async ({ page }) => {
    await page.goto("./");
    await expect(page.getByText("7 offres signalées au total. Les 5 plus récentes :")).toBeVisible();
    const list = page.locator("main ul").filter({ has: page.locator("a[href*='signalements/']") });
    await expect(list.locator("li")).toHaveCount(5);
    for (const item of await list.locator("li").allInnerTexts()) expect(item.trim()).not.toMatch(/^\d/);
    await expect(page.locator("main")).not.toContainText("dont 1 contesté");
  });

  test("filtre les 5 derniers par motif et transmet la recherche", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator("main button[aria-pressed]")).toHaveCount(0);
    await page.getByLabel("Motif").selectOption("FRAUD");
    await expect(page.getByText("1 offre parmi les 5 dernières, sur 7 au total")).toBeVisible();
    await expect(page.getByRole("link", { name: "Tous les signalements" })).toHaveAttribute("href", /motif=FRAUD/);

    await page.getByLabel("Rechercher").fill("zzz");
    await page.getByRole("link", { name: "Chercher dans tous les signalements" }).click();
    await expect(page).toHaveURL(/explorer\/\?q=zzz&motif=FRAUD/);
    await expect(page.getByLabel("Motif")).toHaveValue("FRAUD");
  });
});
