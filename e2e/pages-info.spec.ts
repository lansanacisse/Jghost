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


test("le formulaire de signalement demande le type de contrat", async ({ page }) => {
  await page.goto("signaler/");
  await page.getByLabel("URL de l'annonce").fill("https://exemple.fr/offre/42");
  await page.getByRole("button", { name: "Continuer" }).click();
  const contract = page.getByLabel("Type de contrat");
  await expect(contract).toHaveValue("");
  await expect(contract.locator("option")).toHaveText(["Choisir…", "CDI", "CDD", "Intérim", "Alternance", "Stage", "Freelance"]);
  const errors = page.getByRole("alert").filter({ hasText: "À compléter avant l'envoi" });
  await page.getByRole("button", { name: "Envoyer à la modération" }).click();
  await expect(errors).toContainText("Choisissez le type de contrat.");
  await contract.selectOption("Intérim");
  await page.getByRole("button", { name: "Envoyer à la modération" }).click();
  await expect(errors).not.toContainText("Choisissez le type de contrat.");
});
