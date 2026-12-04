# LensUp Work

*See beyond the job.* Voyez au-delà des offres d'emploi.

Prototype de LensUp Work, plateforme collaborative permettant de signaler, documenter et consulter les offres d'emploi suspectes (jobs fantômes, annonces régulièrement republiées, offres trompeuses ou frauduleuses), zone de lancement France. Les entreprises et signalements sont fictifs ; rien n'est enregistré.

## Pile technique

- **Next.js 15** (App Router) en **TypeScript** strict, exporté en site statique (`output: "export"`)
- **Tailwind CSS 4** et composants **shadcn/ui** (Radix UI) dans `src/components/ui`
- **Vitest** pour la logique métier, **Playwright** pour les tests navigateur, **ESLint** (configuration Next.js)
- Déploiement sur **GitHub Pages** par GitHub Actions ; polices auto-hébergées par `next/font`

## Démarrer

```sh
npm install
npm run dev        # http://localhost:3000
npm test           # tests unitaires
npm run lint
npm run build      # export statique dans out/
```

Tests navigateur (Playwright), sur l'export statique servi sous `/Jghost` :

```sh
GITHUB_PAGES=true npm run build
npm install --no-save @playwright/test && npx playwright install chromium
npx playwright test
```

Ils vérifient les filtres (cumul, adresse, états vides) et l'absence de débordement et d'erreur JavaScript sur 5 pages à 6 largeurs (320 à 1920 px). La CI les exécute à chaque PR.

Pour reproduire le build de production (servi sous `/Jghost`) : `GITHUB_PAGES=true npm run build`.

## Structure

```
src/app/(site)/            pages publiques (en-tête et pied de page communs)
  page.tsx                 accueil
  explorer/                recherche, filtres, tri (?q=…&motif=…)
  signalements/[id]/       une page statique par signalement publié
  signaler/                formulaire en 3 étapes
src/app/moderation/        file de modération (démonstration)
src/components/            composants de l'application
src/components/ui/         composants shadcn/ui
src/lib/data.ts            données de démonstration et types
src/lib/reports.ts         recherche, filtres, tri (testés)
src/lib/validation.ts      validation du formulaire (testée)
public/*.html              redirections des anciennes adresses (.html)
```

## Adresses

| Ancienne adresse | Nouvelle adresse |
|---|---|
| `explorer.html` | `/explorer/` |
| `signalement.html?id=GJ-…` | `/signalements/GJ-…/` |
| `signaler.html` | `/signaler/` |
| `moderation.html` | `/moderation/` |

## Suite prévue

Back-end Supabase (authentification, base PostgreSQL, stockage privé des justificatifs), protection de la modération côté serveur, hébergement compatible rendu serveur (Vercel) quand des fonctions dynamiques seront nécessaires.
