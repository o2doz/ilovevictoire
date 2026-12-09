# Club Victoire

[Carnet de révision du code de la route](https://o2doz.github.io/ilovevictoire/), réalisé en Svelte, TypeScript et Vite. Trois formats (5, 10 ou 20 questions) tirés de 30 situations illustrées de DrivingVQA, avec correction des réponses multiples et bilan détaillé. Voir [DATA.md](DATA.md) pour les sources et la reconstruction des données.

## Développer

Node.js 24 et npm :

```sh
npm ci
npm test
npm run check
npm run dev
```

Pour tester le build de production : `npm run build && npm run preview`. La base Vite est `/ilovevictoire/` pour GitHub Pages.

## Sauvegarde

Une série en cours par format. Chaque choix et validation est enregistré dans `localStorage` sous `club-victoire:carnet:v1`, ainsi que les séries terminées, leurs dates et leurs réponses. Retourner au carnet ne perd pas la progression. Pas de compte, de serveur de données ni de synchronisation entre appareils. Effacer les données du site efface aussi le carnet. Si le stockage est bloqué ou plein, la session continue en mémoire avec un avertissement.

## Déploiement

Chaque push sur `main` déclenche `.github/workflows/pages.yml` : tests unitaires avec `node:test`, vérification TypeScript/Svelte, build et déploiement de `dist/` sur GitHub Pages.
