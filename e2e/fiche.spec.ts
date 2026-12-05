import { expect, test } from "@playwright/test";

test.describe("Fiche d'une offre", () => {
  test("présente l'essentiel en tête puis observations et historique", async ({ page }) => {
    await page.goto("signalements/GJ-01830/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Chargé·e de recrutement");
    await expect(page.locator("header dl dt")).toHaveText(["Motif", "Observations", "Première observation", "Secteur", "Taille", "Diffusée sur"]);
    await expect(page.getByRole("button", { name: "Suivre cette annonce" })).toBeVisible();
    const headings = await page.locator("article h2").allTextContents();
    expect(headings).toEqual(["Observations", "Historique", "Réponse de l'entreprise", "Vous avez vu cette annonce ?"]);
    await expect(page.locator("main")).not.toContainText("GJ-01830");
  });

  test("sans réponse de l'entreprise, la rubrique n'apparaît pas", async ({ page }) => {
    await page.goto("signalements/GJ-01815/");
    await expect(page.getByRole("heading", { name: "Réponse de l'entreprise" })).toHaveCount(0);
  });

  test("le formulaire de réponse s'ouvre et se valide", async ({ page }) => {
    await page.goto("signalements/GJ-01842/");
    await page.getByRole("button", { name: "Vous représentez cette entreprise ? Répondre" }).click();
    await page.getByLabel("E-mail de contact").fill("contact@exemple.fr");
    await page.getByLabel(/^Message/).fill("Le poste a été pourvu en octobre, l'annonce sera retirée.");
    await page.getByRole("button", { name: "Envoyer" }).click();
    await expect(page.getByRole("status")).toContainText("Demande envoyée");
  });
});
