import { expect, test } from "@playwright/test";

test("l'accueil ne contient plus les motifs ni la méthodologie", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "Ce que l'on peut signaler" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Méthodologie" })).toHaveCount(0);
});

test("le pied de page mène aux deux pages", async ({ page }) => {
  await page.goto("./");
  const footer = page.locator("footer");
  await footer.getByRole("link", { name: "Ce que l'on peut signaler" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Ce que l'on peut signaler" })).toBeVisible();
  await expect(page.locator("main dt")).toHaveText(["Job fantôme", "Republication", "Annonce trompeuse", "Arnaque"]);

  await page.locator("footer").getByRole("link", { name: "Méthodologie" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Méthodologie" })).toBeVisible();
  await expect(page.locator("main ol li h2")).toHaveText(["Le candidat signale", "Un modérateur relit", "L'entreprise peut répondre"]);
  await expect(page.locator("main")).toContainText("Un signalement n'est pas une preuve d'irrégularité.");
});

test("le bouton de l'accueil ouvre la méthodologie", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Lire la méthodologie" }).click();
  await expect(page).toHaveURL(/methodologie\/$/);
});
