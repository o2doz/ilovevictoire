# ilovevictoire

Projet vide avec Vite, Svelte et TypeScript. Le composant principal est `src/App.svelte`.

## Développement local

Avec Node.js 24 et npm :

```sh
npm ci
npm run dev
```

Ouvrir l’URL indiquée par Vite. La page est volontairement vide.

## GitHub Pages

Chaque push sur `main` déclenche `.github/workflows/pages.yml` : vérification TypeScript/Svelte, build et publication de `dist/` sur <https://o2doz.github.io/ilovevictoire/>.

Pour tester la version de production en local : `npm run check && npm run build && npm run preview`.
