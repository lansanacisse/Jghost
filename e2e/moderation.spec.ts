import { expect, test, type Page } from "@playwright/test";

// Parcours complet en mode démo (base non configurée) : envoi, modération, publication, demande d'entreprise.

const MOD = { email: "moderation@lensup.demo", password: "demo-moderation" };
const TITLE = "Technicien·ne support informatique";
const COMPANY = "Société Exemple";
const CONTEST =
  "Le poste a été pourvu en interne en octobre ; l'annonce a été retirée de notre site carrière le 15 octobre.";

async function submitReport(page: Page): Promise<string> {
  await page.goto("signaler/");
  await page.getByLabel("URL de l'annonce").fill("https://exemple.fr/offres/99");
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByLabel("Intitulé du poste").fill(TITLE);
  await page.getByLabel("Entreprise").fill(COMPANY);
  await page.getByLabel("Type de contrat").selectOption("Stage");
  await page.getByLabel(/^Localisation/).fill("Rennes");
  await page.getByLabel("Job fantôme").check();
  await page.getByLabel("Faits observés").fill("Annonce toujours en ligne depuis août, aucune réponse aux trois candidatures envoyées.");
  await page.getByLabel(/^Votre expérience/).fill("Candidature le 02/09, relance le 20/09.");
  await page.getByLabel(/^E-mail pour vous recontacter/).fill("candidat@exemple.fr");
  await page.getByLabel(/J'atteste/).check();
  await page.getByRole("button", { name: "Envoyer à la modération" }).click();
  await expect(page.getByRole("heading", { name: "Signalement reçu" })).toBeVisible();
  const ref = await page.locator("main .font-mono").first().innerText();
  expect(ref).toMatch(/^GJ-\d{5}$/);
  return ref;
}

async function signIn(page: Page) {
  await page.goto("moderation/");
  await page.getByLabel("E-mail").fill(MOD.email);
  await page.getByLabel("Mot de passe").fill(MOD.password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByText(`Connecté : ${MOD.email}`)).toBeVisible();
}

test("aucune page publique ne renvoie vers l'espace modération", async ({ page }) => {
  for (const path of ["./", "signaler/", "methodologie/", "signalements/GJ-01842/", "mentions-legales/"]) {
    await page.goto(path);
    await expect(page.locator('a[href$="/moderation/"]')).toHaveCount(0);
  }
});

test("l'espace modération demande une connexion", async ({ page }) => {
  await page.goto("moderation/");
  await expect(page.getByRole("heading", { name: "Connexion modérateur" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Filtrer la file" })).toHaveCount(0);
  await page.getByLabel("E-mail").fill(MOD.email);
  await page.getByLabel("Mot de passe").fill("mauvais");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveText("E-mail ou mot de passe incorrect.");
});

test("parcours complet : envoi, modération, publication, réponse de l'entreprise", async ({ page }) => {
  const ref = await submitReport(page);

  // Non publié tant que la modération n'a pas décidé.
  await page.goto("./");
  await expect(page.getByRole("list", { name: "Offres signalées" })).not.toContainText(TITLE);

  // Modération : le dossier est dans « À traiter », avec les données privées.
  await signIn(page);
  await page.getByRole("button", { name: new RegExp(ref) }).click();
  const panel = page.getByRole("region", { name: TITLE });
  await expect(panel).toContainText("candidat@exemple.fr");
  await expect(panel).toContainText("Candidature le 02/09");

  // Un rejet sans motif est refusé.
  await panel.getByRole("button", { name: "Rejeter" }).click();
  await expect(panel.getByText("Un rejet doit être motivé : indiquez la raison.")).toBeVisible();

  // Changement de motif puis publication avec les informations sur l'entreprise.
  await panel.getByLabel("Motif").selectOption("REPOST");
  await panel.getByRole("button", { name: "Changer le motif" }).click();
  await expect(panel.getByRole("status")).toHaveText("Motif modifié.");
  await panel.getByLabel("Secteur").fill("Numérique");
  await panel.getByLabel("Taille").selectOption("PME");
  await panel.getByRole("button", { name: "Publier" }).click();
  await expect(page.getByRole("button", { name: /Publiés \(\d+\)/ })).toBeVisible();
  await expect(page.getByRole("button", { name: new RegExp(ref) })).toHaveCount(0); // sorti de « À traiter »

  // Côté public : la carte apparaît, sans e-mail ni expérience privée.
  await page.goto("./");
  const card = page.getByRole("list", { name: "Offres signalées" }).locator("li", { hasText: TITLE });
  await expect(card).toContainText("Republication");
  await card.getByRole("link", { name: TITLE }).click();
  await expect(page).toHaveURL(new RegExp(`signalement/\\?id=${ref}`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(TITLE);
  await expect(page.locator("main")).toContainText("Numérique");
  await expect(page.locator("main")).not.toContainText("candidat@exemple.fr");
  await expect(page.locator("main")).not.toContainText("Candidature le 02/09");

  // L'entreprise demande une rectification depuis la fiche.
  await page.getByRole("button", { name: "Demander une rectification" }).click();
  await page.getByLabel("E-mail de contact").fill("rh@societe-exemple.fr");
  await page.getByLabel(/^Message/).fill(CONTEST);
  await page.getByRole("button", { name: "Envoyer", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Demande envoyée");

  // Modération : la demande est dans « Entreprises » ; on l'accepte.
  await page.goto("moderation/");
  await page.getByRole("button", { name: /^Entreprises \(\d+\)$/ }).click();
  await page.getByRole("button", { name: new RegExp(`${ref}.*Demande de rectification`) }).click();
  const req = page.getByRole("region", { name: "Demande de rectification" });
  await expect(req).toContainText(CONTEST);
  await req.getByRole("button", { name: "Accepter et publier la réponse" }).click();
  await expect(req.getByRole("status")).toContainText("Demande acceptée");
  await expect(req).toContainText("Demande d'entreprise acceptée"); // historique

  // La réponse figure sur la fiche publique.
  await page.goto(`signalement/?id=${ref}`);
  await expect(page.getByRole("heading", { name: "Réponse de l'entreprise" })).toBeVisible();
  await expect(page.locator("main")).toContainText(CONTEST);

  // Déconnexion.
  await page.goto("moderation/");
  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page.getByRole("heading", { name: "Connexion modérateur" })).toBeVisible();
});

test("demander des justificatifs puis rejeter, avec un historique daté", async ({ page }) => {
  const ref = await submitReport(page);
  await signIn(page);
  await page.getByRole("button", { name: new RegExp(ref) }).click();
  const panel = page.getByRole("region", { name: TITLE });
  await panel.getByLabel("Note de décision").fill("Merci de joindre une capture datée de l'annonce.");
  await panel.getByRole("button", { name: "Demander des justificatifs" }).click();
  await expect(panel.getByRole("status")).toHaveText("Justificatifs demandés.");
  await expect(panel).toContainText("Infos demandées");
  await panel.getByLabel("Note de décision").fill("Aucun justificatif reçu sous 15 jours.");
  await panel.getByRole("button", { name: "Rejeter" }).click();
  await page.getByRole("button", { name: /^Rejetés \(\d+\)$/ }).click();
  await page.getByRole("button", { name: new RegExp(ref) }).click();
  const rejected = page.getByRole("region", { name: TITLE });
  await expect(rejected).toContainText("Aucun justificatif reçu sous 15 jours.");
  await expect(rejected.locator("ol li")).toHaveText([/Signalement reçu/, /Justificatifs demandés/, /Rejeté/]);
  await page.goto(`signalement/?id=${ref}`);
  await expect(page.getByRole("heading", { name: "Signalement introuvable" })).toBeVisible();
});
