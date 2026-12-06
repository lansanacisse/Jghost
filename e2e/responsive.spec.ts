import { expect, test } from "@playwright/test";

// Petits et grands mobiles, tablettes portrait et paysage, portables et grands écrans.
const WIDTHS = [320, 360, 390, 430, 768, 820, 1024, 1280, 1366, 1440, 1920];
const PAGES = [
  "./",
  "signalements/GJ-01842/",
  "signaler/",
  "avis/",
  "laisser-un-avis/",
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

    test("accueil : champs de recherche utilisables au doigt", async ({ page }) => {
      await page.goto("./");
      for (const label of ["Offre, entreprise ou plateforme", "Ville ou région", "Trier par"]) {
        const box = await page.getByLabel(label).boundingBox();
        expect(box?.height ?? 0, label).toBeGreaterThanOrEqual(40);
        expect((box?.x ?? 0) + (box?.width ?? 0), `${label} dans l'écran`).toBeLessThanOrEqual(width);
      }
    });

    test("accueil : photo masquée sur mobile, affichée à partir de la tablette", async ({ page }) => {
      await page.goto("./");
      const photo = page.getByRole("img", { name: "Deux collègues se tapent dans la main devant un ordinateur portable" });
      if (width < 768) await expect(photo).toBeHidden();
      else await expect(photo).toBeVisible();
    });

    test("accueil : textes d'aide de la recherche lisibles en entier", async ({ page }) => {
      await page.goto("./");
      for (const label of ["Offre, entreprise ou plateforme", "Ville ou région"]) {
        const field = page.getByLabel(label);
        const cut = await field.evaluate((el: HTMLInputElement) => {
          const c = document.createElement("canvas").getContext("2d")!;
          const st = getComputedStyle(el);
          c.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
          const room = el.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
          return c.measureText(el.placeholder).width > room;
        });
        expect(cut, `${label} : texte d'aide coupé`).toBe(false);
      }
    });
  });
}
