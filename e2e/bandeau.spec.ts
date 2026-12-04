import { expect, test } from "@playwright/test";

const MESSAGE = "LensUp Work, prototype 2026. Les entreprises et signalements présentés sont fictifs.";

test.describe("Bande défilante d'avertissement", () => {
  for (const path of ["./", "signaler/", "mentions-legales/", "moderation/"]) {
    test(`présente en haut de ${path}`, async ({ page }) => {
      await page.goto(path);
      const banner = page.getByRole("region", { name: "Avertissement" });
      await expect(banner).toBeVisible();
      await expect(banner).toContainText(MESSAGE);
      // La bande est au-dessus de l'en-tête.
      const bannerBox = await banner.boundingBox();
      const headerBox = await page.locator("header").first().boundingBox();
      expect(bannerBox!.y).toBeLessThan(headerBox!.y);
    });
  }

  test("défile et peut être mise en pause puis relancée", async ({ page }) => {
    await page.goto("./");
    const track = page.locator("[aria-label='Avertissement'] .animate-marquee");
    await expect(track).toHaveCSS("animation-play-state", "running");

    const pause = page.getByRole("button", { name: "Mettre en pause le défilement" });
    await pause.click();
    await expect(track).toHaveCSS("animation-play-state", "paused");
    const resume = page.getByRole("button", { name: "Reprendre le défilement" });
    await expect(resume).toHaveAttribute("aria-pressed", "true");
    await resume.click();
    await expect(track).toHaveCSS("animation-play-state", "running");
  });

  test("ne défile pas si l'utilisateur a réduit les animations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    const track = page.locator("[aria-label='Avertissement'] .animate-marquee");
    await expect(track).toHaveCSS("animation-name", "none");
    await expect(page.getByRole("button", { name: /défilement/ })).toBeHidden();
    await expect(page.getByRole("region", { name: "Avertissement" })).toContainText(MESSAGE);
  });

  test("le message n'est lu qu'une fois par les lecteurs d'écran", async ({ page }) => {
    await page.goto("./");
    const accessible = await page.getByRole("region", { name: "Avertissement" }).ariaSnapshot();
    expect(accessible.split(MESSAGE).length - 1).toBe(1);
  });

  test("le pied de page ne répète plus le message", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator("footer")).not.toContainText("sont fictifs");
  });
});
