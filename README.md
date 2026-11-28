# GhostJob

Observatoire indépendant des offres d'emploi suspectes (« jobs fantômes »), zone de lancement France. Ce dépôt contient le **prototype** de l'interface : site statique HTML, CSS et JavaScript (modules ES), sans dépendance ni étape de build au déploiement.

Les signalements et les entreprises sont **fictifs** ; aucune donnée n'est envoyée ni enregistrée. Ce qui nécessite un serveur (envoi d'un signalement, réponse d'une entreprise, comptes, suivi, décisions de modération) est présenté comme indisponible plutôt que simulé.

## Pages

| Adresse | Rôle |
|---|---|
| `index.html` | Proposition de valeur, recherche, registre des derniers signalements, répartition par motif, légende des statuts, méthode |
| `explorer.html` | Registre complet : recherche, filtres (motif, statut, plateforme, période, documentation), tri ; état synchronisé dans l'URL (`?q=…&motif=GHOST,REPOST&statut=…&plateforme=…&periode=30&tri=obs`) |
| `signalement.html?id=GJ-…` | Fiche publique : constats classés par nature, historique de l'annonce, réponse de l'entreprise, droit de réponse ; état « introuvable » |
| `signaler.html` | Formulaire en 4 étapes (annonce, constats, justificatifs, vérification) ; `?ref=GJ-…` pour une observation complémentaire |
| `methodologie.html` | Principes, motifs, circuit de modération, statuts, règles de publication, droit de réponse, limites |
| `moderation.html` | Outil de modération : file, contestations, dossier, justificatifs, décisions motivées, journal d'audit |

## Structure

```
pages/*.body.html      contenu des pages publiques (sources)
tools/build_pages.py   assemble <head>, en-tête et pied de page communs
assets/css/style.css   système de design (jetons, composants, mises en page)
assets/js/data.js      données de démonstration, statuts, motifs, décisions
assets/js/ui.js        aides DOM partagées (registre, statuts, dates)
assets/js/*.js         un script par page
```

### Modifier une page publique

Éditer `pages/<page>.body.html` (ou l'en-tête et le pied de page dans `tools/build_pages.py`), puis régénérer :

```sh
python3 tools/build_pages.py
```

Les fichiers `*.html` à la racine sont générés : ne pas les modifier directement, à l'exception de `moderation.html` et `404.html`, qui ont leur propre structure.

## Lancer en local

```sh
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Déploiement

`.github/workflows/pages.yml` publie le site sur GitHub Pages à chaque push sur `main`.

## Avant toute utilisation réelle

- **Modération** : l'espace n'est pas protégé. Il doit être placé derrière une authentification (Supabase Auth) et des autorisations vérifiées côté serveur (rôle modérateur, politiques RLS), avec un journal d'audit non modifiable.
- **Données** : remplacer `data.js` par l'API ; stocker les justificatifs dans un espace privé.
- **Juridique** : mentions légales, CGU, politique de confidentialité et de modération, procédure de retrait, validés par un juriste (presse, numérique, données personnelles).
