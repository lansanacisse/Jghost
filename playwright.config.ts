import { defineConfig, devices } from "@playwright/test";

// Les tests tournent sur l'export statique (out/), servi sous /Jghost comme sur GitHub Pages.
// Prérequis : GITHUB_PAGES=true npm run build
const PORT = 4173;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}/Jghost/`,
    locale: "fr-FR",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `rm -rf .e2e && mkdir -p .e2e && cp -r out .e2e/Jghost && python3 -m http.server ${PORT} --bind 127.0.0.1 -d .e2e`,
    url: `http://127.0.0.1:${PORT}/Jghost/`,
    reuseExistingServer: !process.env.CI,
  },
});
