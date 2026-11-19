# Frontend CASAK AUTO

Application Angular standalone avec SSR et prérendu de l'accueil.

## Prérequis

- Node.js 24.13+ et npm 11+

Angular 21 est employé : c'est la dernière branche compatible avec Node 24.13 présent dans l'environnement. Angular 22 nécessitera Node 24.15+.

## Commandes

Depuis ce dossier :

```powershell
npm.cmd install
npm.cmd start
```

Ouvrez ensuite `http://localhost:4200`.

Validation de production et tests :

```powershell
npm.cmd run build
npm.cmd run test -- --watch=false
```

Le build SSR/prérendu se trouve dans `dist/casak-auto-frontend/`. Pour le servir localement :

```powershell
npm.cmd run serve:ssr:casak-auto-frontend
```

Puis ouvrez `http://localhost:4000`.
