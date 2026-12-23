# Site Bio Clean Technologie Algérie

Site statique de BCTA : accueil, à propos, 4 secteurs, 29 fiches produit, contact. Il s'héberge tel quel sur GitHub Pages, sans serveur ni base de données.

## Mettre le site en ligne

1. Fusionner le site dans la branche `main`.
2. Dans le dépôt : **Settings → Pages → Build and deployment → Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
3. Le site s'ouvre à l'adresse `https://drissibahia10-del.github.io/bioclean-technologie/`.

Pour utiliser `bioclean-technologie.dz`, renseigner le domaine dans **Settings → Pages → Custom domain**, modifier les DNS chez le registraire, remplacer `url` dans `outils/config.json` par `https://bioclean-technologie.dz/`, puis régénérer les pages.

## Avant de couper l'ancien site

Les 33 PDF (fiches techniques et catalogues) et 26 photos haute définition sont encore chargés depuis `bioclean-technologie.dz`. Cette commande les copie dans le dépôt et met les liens à jour (Node.js 20.11 ou plus récent) :

```
node outils/recuperer-originaux.mjs
```

Il faut la lancer **avant** de couper l'ancien site ou de changer les DNS. Sans elle, les photos s'affichent en petite taille et les liens PDF ne fonctionnent plus.

## Modifier le contenu

| Quoi | Où |
| --- | --- |
| Téléphones, e-mail, adresses, adresse du site | `outils/config.json` |
| Produits | `outils/produits.json` |
| Textes des secteurs | `outils/secteurs.json` |
| Textes de l'accueil, d'À propos et du contact | `outils/construire.mjs` |
| Couleurs et mise en page | `assets/css/site.css` |
| Logo | `assets/img/site/logo-bcta.svg` et `logo-bcta-blanc.svg` |

Après une modification dans `outils/`, régénérer les pages :

```
node outils/construire.mjs
```

Ne pas modifier les fichiers `index.html` à la main : ils sont réécrits à chaque génération.

## Formulaire de contact

GitHub Pages n'envoie pas d'e-mails. Le formulaire prépare donc la demande dans la messagerie du visiteur ou dans WhatsApp, et le visiteur l'envoie lui-même.

## Licences

Police Commissioner (SIL OFL 1.1), icônes Lucide (ISC) et Simple Icons (CC0).
