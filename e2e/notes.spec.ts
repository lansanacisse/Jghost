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
