# GhostJob

Prototype de la plateforme communautaire de signalement des offres d'emploi suspectes (« jobs fantômes »), zone de lancement France.

Site statique HTML, CSS et JavaScript (modules ES), sans dépendance ni étape de build. Les données sont fictives et rien n'est enregistré.

## Pages

| Fichier | Rôle |
|---|---|
| `index.html` | Accueil : présentation, derniers signalements filtrables, motifs, méthodologie |
| `explorer.html` | Recherche par texte, motif et critères ; tri ; filtres repris dans l'URL (`?q=…&motif=…`) |
| `signalement.html?id=GJ-…` | Fiche publique générée depuis les données : observations, historique, réponse de l'entreprise, confirmations, contestation ; état « introuvable » pour un identifiant inconnu |
| `signaler.html` | Formulaire de signalement en 3 étapes avec validation |
| `moderation.html` | File de modération : décisions, note obligatoire pour un rejet, journal |

## Structure

```
assets/css/style.css   jetons de design et composants
assets/js/data.js      données de démonstration (à remplacer par l'API)
assets/js/ui.js        aides DOM partagées
assets/js/*.js         un script par page
```

L'en-tête et le pied de page sont répétés dans chaque page HTML (site sans étape de build) : toute modification doit être reportée dans les cinq fichiers.

## Lancer en local

Les modules ES exigent un serveur HTTP :

```sh
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Déploiement

Le workflow `.github/workflows/pages.yml` publie le site sur GitHub Pages à chaque push sur `main`.

## Suite prévue

Voir le cahier des charges : back-end Supabase, comptes utilisateurs, extraction réelle des annonces, détection des doublons, documents juridiques avant ouverture publique.
