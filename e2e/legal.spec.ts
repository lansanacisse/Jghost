import { expect, test } from "@playwright/test";

const PAGES = [
  { path: "mentions-legales/", link: "Mentions légales", h1: "Mentions légales" },
  { path: "cgu/", link: "Conditions d'utilisation", h1: "Conditions générales d'utilisation" },
  { path: "confidentialite/", link: "Confidentialité", h1: "Politique de confidentialité" },
  { path: "politique-de-moderation/", link: "Politique de modération", h1: "Politique de modération" },
];

test("le pied de page mène à chaque document légal", async ({ page }) => {
  await page.goto("./");
  const legal = page.getByRole("navigation", { name: "Informations légales" });
  for (const p of PAGES) {
    await legal.getByRole("link", { name: p.link, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.h1);
    await page.goBack();
  }
  await expect(page.getByText("en préparation avant l'ouverture publique")).toHaveCount(0);
});

for (const p of PAGES) {
  test(`${p.path} : titre, avertissement provisoire et liens internes valides`, async ({ page, request }) => {
    await page.goto(p.path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.h1);
    await expect(page.getByRole("note")).toContainText("Document provisoire");
    await expect(page.getByRole("navigation", { name: "Documents légaux" }).locator("[aria-current=page]")).toHaveCount(1);

    // Aucun lien interne cassé, ancres comprises.
    const hrefs = await page.locator("main a[href^='/Jghost/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    for (const href of new Set(hrefs)) {
      const [path, hash] = href.split("#");
      const res = await request.get(path!);
      expect(res.status(), href).toBe(200);
      if (hash) expect(await res.text(), `ancre #${hash}`).toContain(`id="${hash}"`);
    }
  });
}

test("aucun séparateur « · » ni mention « observatoire » dans l'en-tête", async ({ page }) => {
  await page.goto("explorer/");
  await expect(page.locator("header")).not.toContainText("observatoire");
  // Point médian entouré d'espaces (séparateur), à distinguer de l'écriture inclusive « Chargé·e ».
  expect(await page.locator("main ul").last().innerText()).not.toMatch(/\s·\s/);
});
