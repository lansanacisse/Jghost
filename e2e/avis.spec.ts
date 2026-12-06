import { expect, test } from "@playwright/test";

// Avis sur les recrutements, en mode démo : consultation, envoi, modération puis publication.

const MOD = { email: "moderation@lensup.demo", password: "demo-moderation" };
const TITLE = "Gestionnaire de paie";
const COMPANY = "Société Avis Test";

test("les avis de démonstration et leur synthèse s'affichent, la recherche filtre", async ({ page }) => {
  await page.goto("avis/");
  await expect(page.getByRole("heading", { name: "Avis sur les recrutements" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "5 avis" })).toBeVisible();
  await page.getByLabel("Entreprise, poste ou ville").fill("ondine");
  await expect(page.getByRole("heading", { name: "1 avis" })).toBeVisible();
  await expect(page.getByText("4 000 € de moins que l'annonce")).toBeVisible();
  await page.getByLabel("Entreprise, poste ou ville").fill("introuvable");
  await expect(page.getByText("Aucun avis ne correspond à cette recherche.")).toBeVisible();
});

test("un avis envoyé est publié après modération", async ({ page }) => {
  await page.goto("laisser-un-avis/");
  await page.getByRole("button", { name: "Envoyer mon avis" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "À compléter" })).toContainText("Indiquez le nom de l'entreprise.");

  await page.getByLabel("Entreprise").fill(COMPANY);
  await page.getByLabel("Intitulé du poste").fill(TITLE);
  await page.getByLabel("Type de contrat").selectOption("CDI");
  await page.getByLabel("Entretiens passés").selectOption("2");
  await page.getByText("Refus reçu", { exact: true }).click();
  await page.getByLabel("Retour reçu après chaque étape").check();
  await page.getByLabel(/^Salaire indiqué dans l.annonce/).fill("34 000");
  await page.getByLabel(/^Salaire proposé en entretien/).fill("33k");
  await page.getByLabel("4 sur 5 : Bon").check({ force: true });
  await page.getByLabel("Votre expérience").fill("Deux entretiens en visio, refus motivé reçu une semaine après le dernier.");
  await page.getByLabel(/J'atteste/).check();
  await page.getByRole("button", { name: "Envoyer mon avis" }).click();
  await expect(page.getByRole("heading", { name: "Merci pour votre avis" })).toBeVisible();

  await page.goto("avis/");
  await expect(page.getByText(TITLE)).toHaveCount(0);

  await page.goto("moderation/");
  await page.getByLabel("E-mail").fill(MOD.email);
  await page.getByLabel("Mot de passe").fill(MOD.password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.getByRole("button", { name: /^Avis/ }).click();
  await page.getByRole("button", { name: new RegExp(TITLE) }).click();
  await page.getByRole("button", { name: "Publier" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Avis publié." })).toBeVisible();

  await page.goto("avis/");
  await expect(page.getByRole("heading", { name: TITLE })).toBeVisible();
  await expect(page.getByText("1 000 € de moins que l'annonce")).toBeVisible();
});
