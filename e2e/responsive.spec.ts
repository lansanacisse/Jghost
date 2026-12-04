import { expect, test } from "@playwright/test";

const WIDTHS = [320, 390, 768, 1024, 1440, 1920];
const PAGES = [
  "./",
  "explorer/",
  "signalements/GJ-01842/",
  "signaler/",
  "motifs/",
  "methodologie/",
  "moderation/",
  "mentions-legales/",
  "cgu/",
  "confidentialite/",
  "politique-de-moderation/",
];

for (const width of WIDTHS) {
  test.describe(`largeur ${width} px`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const path of PAGES) {
      test(`${path} : pas de débordement ni d'erreur`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

        await page.goto(path);
        await page.waitForLoadState("networkidle");
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, "débordement horizontal (px)").toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
      });
    }

    test("explorateur : contrôles de filtre utilisables au doigt", async ({ page }) => {
      await page.goto("explorer/");
      for (const label of ["Motif", "Lieu", "Secteur", "Type de contrat", "Taille de l'entreprise", "Statut", "Signalé depuis", "Trier par"]) {
        const box = await page.getByLabel(label).boundingBox();
        expect(box?.height ?? 0, label).toBeGreaterThanOrEqual(40);
        expect((box?.x ?? 0) + (box?.width ?? 0), `${label} dans l'écran`).toBeLessThanOrEqual(width);
      }
    });
  });
}
