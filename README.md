# The Game Changer Dashboard — GitHub + Cloudflare

Ce dépôt est volontairement **100 % statique** :

- aucune dépendance ;
- aucun `package.json` ;
- aucune installation `npm` ;
- aucune compilation ;
- aucun secret dans le navigateur.

## Mise en ligne la plus simple

1. Créez un **nouveau dépôt GitHub vide**.
2. Déposez à la racine du dépôt le dossier `public` et ce fichier `README.md`.
3. Dans Cloudflare, ouvrez **Workers & Pages**, puis créez un projet **Pages** connecté à GitHub.
4. Choisissez votre dépôt et utilisez exactement ces réglages :

| Réglage Cloudflare | Valeur |
|---|---|
| Branche de production | `main` |
| Framework preset | `None` |
| Build command | `exit 0` |
| Build output directory | `public` |
| Root directory | laisser vide |

Cloudflare publiera directement les fichiers du dossier `public`.

> Important : n'ajoutez pas les anciens fichiers `package.json`, `package-lock.json`,
> `app`, `dist`, `node_modules`, `vite.config.ts` ou `next.config.ts`. Leur présence
> peut faire repartir Cloudflare dans une installation ou une compilation inutile.

## Domaine

Dans votre projet Pages : **Custom domains** → **Set up a custom domain** →
`dashboard.jonasdiop.com`.

Si `jonasdiop.com` est déjà géré par le même compte Cloudflare, l'enregistrement DNS
est normalement créé automatiquement.

## Mise à jour des données

Le tableau de bord lit uniquement :

`public/data/dashboard.json`

Une automatisation peut donc mettre à jour ce fichier dans GitHub chaque matin, sans
modifier le design du site. Le prochain déploiement Cloudflare est alors déclenché
automatiquement par le commit GitHub.

