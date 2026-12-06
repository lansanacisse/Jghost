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
  signalements/[id]/       une page statique par signalement de démonstration
  signalement/             fiche des signalements publiés ensuite (?id=GJ-…)
  signaler/                formulaire en 3 étapes
  avis/                    avis sur les recrutements : synthèse par entreprise, recherche, liste
  laisser-un-avis/         formulaire d'avis (processus, issue, salaire annoncé et proposé, note)
src/app/moderation/        espace modération (connexion, file, décisions, demandes des entreprises)
src/components/            composants de l'application
src/components/ui/         composants shadcn/ui
src/lib/data.ts            données de démonstration et types
src/lib/reports.ts         recherche, filtres, tri (testés)
src/lib/validation.ts      validation du formulaire (testée)
src/lib/reviews.ts         avis : libellés, validation, synthèse par entreprise (testés)
src/lib/store/             couche de données : mode démo (navigateur) ou Supabase (testée)
supabase/schema.sql        tables, règles d'accès et fonctions de la base
supabase/seed.sql          données de démonstration (générées par scripts/generate-seed.ts)
public/*.html              redirections des anciennes adresses (.html)
docs/modele-economique.md  modèle économique : financeurs, licence des données, lignes rouges, risques
```

## Adresses

| Ancienne adresse | Nouvelle adresse |
|---|---|
| `explorer.html` | `/explorer/` |
| `signalement.html?id=GJ-…` | `/signalements/GJ-…/` |
| `signaler.html` | `/signaler/` |
| `moderation.html` | `/moderation/` |

## Modération et base de données

Le circuit complet fonctionne : un signalement envoyé arrive dans la file, la modération publie, rejette (avec motif),
demande des justificatifs ou change le motif, chaque action est datée dans l'historique, et les réponses ou demandes de
rectification des entreprises sont traitées depuis l'onglet « Entreprises ».

- **Sans configuration (mode démo)** : les données restent dans le navigateur du visiteur. Compte de modération
  d'essai : `moderation@lensup.demo` / `demo-moderation`. C'est ce mode que testent les tests navigateur.
- **Avec Supabase** : base partagée et vrais comptes modérateurs.

### Avis sur les recrutements

Les candidats peuvent laisser un avis sur un processus de recrutement : étapes, nombre d'entretiens, durée, issue
(offre, refus, pas de réponse…), salaire annoncé et salaire proposé, constats cochés, note de 1 à 5, témoignage et
conseil. Chaque avis arrive dans l'onglet « Avis » de la modération et n'est publié qu'après validation ; l'e-mail
n'est jamais publié. La page `/avis/` affiche par entreprise la note moyenne, le taux de réponse, le nombre
d'entretiens moyen et le salaire proposé médian.

Base Supabase déjà créée avant l'ajout des avis : exécutez seulement la section « Avis sur les processus de
recrutement » de `supabase/schema.sql`.

### Brancher Supabase

1. Créer un projet sur [supabase.com](https://supabase.com) (offre gratuite).
2. Dans *SQL Editor*, exécuter `supabase/schema.sql`, puis `supabase/seed.sql` pour les données de démonstration.
3. Créer chaque compte modérateur dans *Authentication > Users > Add user*, puis exécuter :
   `insert into moderators (user_id) select id from auth.users where email = 'vous@exemple.fr';`
4. Dans *Authentication > Sign In / Providers*, désactiver les inscriptions publiques (« Allow new users to sign up »).
5. Dans GitHub, *Settings > Secrets and variables > Actions > Variables*, créer `SUPABASE_URL` (*Project URL*) et
   `SUPABASE_ANON_KEY` (clé publique *anon*, conçue pour être exposée : la sécurité repose sur les règles de la base).
6. Relancer le déploiement : le site publié utilise alors Supabase.

Sécurité : les visiteurs ne lisent que la vue `public_reports` (sans e-mail, expérience ni note interne) et n'écrivent
que par `submit_report` et `submit_company_request`, qui forcent le statut « en attente ». Tout le reste est réservé
aux comptes de la table `moderators`, vérifiés par la base.

## Suite prévue

Pièces jointes (stockage privé Supabase), e-mails automatiques au déclarant et à l'entreprise, limitation du nombre
d'envois par visiteur.
