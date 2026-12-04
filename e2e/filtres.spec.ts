import { expect, test, type Page } from "@playwright/test";

const count = (page: Page) => page.locator("p[aria-live]").first();

test.describe("Explorateur : filtres", () => {
  test("affiche une barre de filtres libellée, sans pastilles", async ({ page }) => {
    await page.goto("explorer/");
    await expect(page.getByLabel("Motif")).toBeVisible();
    await expect(page.getByLabel("Statut")).toBeVisible();
    await expect(page.getByLabel("Signalé depuis")).toBeVisible();
    await expect(page.getByLabel("Trier par")).toBeVisible();
    await expect(page.locator("button[aria-pressed]")).toHaveCount(0);
    await expect(count(page)).toContainText("7 signalements");
  });

  test("cumule les critères et les conserve dans l'adresse", async ({ page }) => {
    await page.goto("explorer/");
    await page.getByLabel("Avec justificatifs publiés").click();
    await page.getByLabel("5 observations ou plus").click();
    await expect(count(page)).toContainText("3 signalements");
    await expect(page).toHaveURL(/justificatifs=1/);
    await expect(page).toHaveURL(/observations=5/);

    await page.reload();
    await expect(page.getByLabel("Avec justificatifs publiés")).toHaveAttribute("data-state", "checked");
    await expect(count(page)).toContainText("3 signalements");

    await page.getByRole("button", { name: "Effacer les filtres (2)" }).click();
    await expect(count(page)).toContainText("7 signalements");
    await expect(page).not.toHaveURL(/justificatifs/);
  });

  test("filtre par statut, motif et période", async ({ page }) => {
    await page.goto("explorer/");
    await page.getByLabel("Statut").selectOption("CONTESTED");
    await expect(count(page)).toContainText("1 signalement");
    await page.getByLabel("Statut").selectOption("");

    await page.getByLabel("Signalé depuis").selectOption("10");
    await expect(page.getByRole("link", { name: /Comptable fournisseurs/ })).toHaveCount(0);
    await page.getByLabel("Signalé depuis").selectOption("30");
    await expect(page.getByRole("link", { name: /Comptable fournisseurs/ })).toHaveCount(1);
  });

  test("lit les filtres depuis l'adresse et ignore les valeurs inconnues", async ({ page }) => {
    await page.goto("explorer/?motif=GHOST&statut=INCONNU");
    await expect(page.getByLabel("Motif")).toHaveValue("GHOST");
    await expect(page.getByLabel("Statut")).toHaveValue("");
    await expect(count(page)).toContainText("2 signalements");
  });

  test("trie par nombre d'observations", async ({ page }) => {
    await page.goto("explorer/");
    await page.getByLabel("Trier par").selectOption("obs");
    await expect(page.locator("ol li").first()).toContainText("Data Analyst confirmé");
    await expect(page).toHaveURL(/tri=obs/);
  });

  test("propose d'élargir les filtres quand rien ne correspond", async ({ page }) => {
    await page.goto("explorer/?motif=FRAUD&justificatifs=1&republication=1");
    await expect(page.getByText("Aucun signalement ne correspond à ces critères.")).toBeVisible();
    await page.getByRole("button", { name: "Effacer les filtres", exact: true }).click();
    await expect(count(page)).toContainText("7 signalements");
  });
});

test.describe("Accueil : filtres", () => {
  test("filtre les 5 derniers par motif et transmet la recherche", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator("button[aria-pressed]")).toHaveCount(0);
    await page.getByLabel("Motif").selectOption("FRAUD");
    await expect(page.getByText(/Parmi les 5 derniers : 1 signalement/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Tous les signalements" })).toHaveAttribute("href", /motif=FRAUD/);

    await page.getByLabel("Rechercher").fill("zzz");
    await page.getByRole("link", { name: "Chercher dans tous les signalements" }).click();
    await expect(page).toHaveURL(/explorer\/\?q=zzz&motif=FRAUD/);
    await expect(page.getByLabel("Motif")).toHaveValue("FRAUD");
  });
});
