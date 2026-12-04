import { expect, test } from "@playwright/test";

// Seule la bande défilante parle du prototype ; aucun numéro de département dans les lieux.
for (const path of ["./", "signalements/GJ-01842/", "signaler/", "moderation/", "mentions-legales/", "cgu/", "confidentialite/"]) {
  test(`${path} : aucune note de prototype hors de la bande`, async ({ page }) => {
    await page.goto(path);
    const text = await page.locator("body").evaluate((body) => {
      const clone = body.cloneNode(true) as HTMLElement;
      clone.querySelector("[aria-label='Avertissement']")?.remove();
      return clone.innerText;
    });
    expect(text).not.toMatch(/prototype|démo|provisoire|fictif/i);
    if (path.startsWith("signalements/")) expect(text).not.toMatch(/\(\d{2}\)/);
  });
}

test("accueil et fiche n'affichent ni statut ni mention de modération", async ({ page }) => {
  for (const path of ["./", "signalements/GJ-01830/"]) {
    await page.goto(path);
    await expect(page.locator("main")).not.toContainText(/Publié(?!e)|Contesté(?!e)|Seuls les signalements relus/);
  }
});

test("les cartes ne changent pas d'aspect au survol", async ({ page }) => {
  await page.goto("./");
  const card = page.getByRole("list", { name: "Offres signalées" }).locator("> li").first();
  const before = await card.evaluate((el) => getComputedStyle(el).backgroundColor + getComputedStyle(el).borderColor);
  await card.hover();
  await page.waitForTimeout(300);
  const after = await card.evaluate((el) => getComputedStyle(el).backgroundColor + getComputedStyle(el).borderColor);
  expect(after).toBe(before);
});
