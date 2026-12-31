# Site HYPHENS

Site de HYPHENS SAS : accueil, missions, équipe, références et contact.

- `site/` : les cinq pages, leurs styles, scripts et images.
- `brand/` : la marque utilisée par le site (couleurs, police, logo et icônes).

Le site est publié avec GitHub Pages et la racine redirige vers `site/`. Les pages portent une balise `noindex` : elles ne sont pas destinées aux moteurs de recherche pour le moment.

Les photos des opérations et leurs crédits figurent dans `site/assets/references.json`. Les autres photos sont des visuels d'ambiance et ne représentent pas des opérations de HYPHENS. Textes, références et droits de diffusion restent soumis à la validation de HYPHENS avant le lancement officiel.

Aperçu local, depuis la racine du dépôt :

```
python -m http.server 8130 --bind 127.0.0.1
```

puis `http://127.0.0.1:8130/site/`.
