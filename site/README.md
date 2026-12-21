# Prototype du site HYPHENS

Site vitrine exploratoire consacré au project management immobilier, de la coordination des études à la réception des travaux. La mise en page de novembre 2026 utilise les couleurs, la police Apfel Grotezk et les signes de la charte fournis dans `brand/`. Identité, textes et périmètre des missions sont soumis à validation humaine par HYPHENS.

## Aperçu local

Depuis la racine du dépôt, lancer un serveur HTTP local, par exemple :

```powershell
python -m http.server 8130 --bind 127.0.0.1
```

Ouvrir ensuite [le prototype](http://127.0.0.1:8130/site/). Le site est statique et ne nécessite aucune chaîne de compilation. Les polices sont servies localement avec les ressources de marque. La page [Aperçu de la marque](../brand/playground.html) permet de consulter les composants.

## État du 14 décembre 2026

Les notes datées de novembre ci-dessous sont historiques. La démo publique contrôlée porte la version du 1er décembre. Les derniers correctifs restent locaux. Jacques confirme les quatre missions, dont la coordination des études, ainsi que les trois cartes Références pour la démo. Ne jamais déposer de données privées dans le JSON public.

## Pages et usages

- Accueil : présentation, quatre liens directs vers les missions, approche et accès à Équipe et Références.
- [Missions](missions.html) : détail des missions proposées, dont les périmètres restent à valider.
- [Équipe](equipe.html) : trois fiches avec portrait et une carte sans fiche.
- [Références](references.html) : cartes d’opérations à renseigner et fiches associées. Comparer la [grille](references.html), la [liste](references.html?variante=liste) et la [mosaïque](references.html?variante=mosaique). Le champ facultatif `attribution` dans `assets/references.json` affiche « Référence de … » avec un nom validé.
- [Contact](contact.html) : formulaire avec prévisualisation, copie et téléchargement d’un brouillon local. Les données saisies restent dans la page et aucun envoi n’est effectué.
- Les visuels d’ambiance reprennent ceux de la démo du 18 novembre. Les photos de banque utilisées sont recensées dans `../docs/assets/image-manifest.json`.

Les anciens paramètres `palette` et `variant` sont retirés de l’adresse lors de la visite ; le réglage historique `hyphens-prototype` est supprimé du stockage local. Le contenu demeure disponible sans JavaScript, à l’exception des fonctions interactives du formulaire et des fiches. La préférence de réduction des mouvements est respectée. Les pages restent en `noindex, nofollow`.

## Structure

Les cinq pages consomment les tokens et composants de `brand/`. `styles.css` contient le socle commun, les feuilles propres à chaque page traitent leurs sections, et `refonte-2026.css` contient la direction visuelle commune de la charte de novembre. `app.js` gère les interactions. Les couleurs du site utilisent les variables de marque.

## Accueil et mouvement

L'accueil utilise `home-motion.css` et `home-motion.js`, limités à `body.home-motion`. L'en-tête et le hero occupent ensemble la hauteur visible ; sur mobile, le texte se superpose à la photographie recadrée. Les très petites hauteurs conservent un défilement pour préserver la lisibilité.

« Notre rôle » montre une grande photographie bord à bord sur toute la hauteur de la partie droite. Sur mobile, la photo occupe toute la largeur sous le texte. Les quatre missions utilisent des cartes beige contrastées, avec résumé et lien Voir plus vers le chapitre correspondant. Les actions principales ouvrent les détails correspondants sur la page Missions. L'approche est un parcours de trois étapes avec image fixe sur ordinateur, progression au défilement et repère de l'étape courante. Le scroll reste natif. La réduction des mouvements désactive les déplacements et transitions ; le texte reste présent sans JavaScript.

Brief : `../docs/plans/2026-11-16-accueil-motion.md`. Contrôles et captures : `../docs/qa/home-motion/`.

## Découvrir HYPHENS

La section `#decouvrir` fusionne l’ancien bandeau « La qualité » et les accès Équipe et Références. `discovery-motion.css` et `discovery-motion.js` isolent sa composition et son mouvement. Les liens restent natifs et le contenu est visible sans JavaScript. Le panneau Références utilise une photographie d’architecture à titre d’illustration. Cette proposition visuelle reste soumise à validation humaine.

## Logos clients

La section `#clients`, entre Missions et Notre approche, utilise `clients-carousel.css` et `clients-carousel.js`. Le bandeau est une démonstration avec emplacements provisoires, explicitement signalés. Aucun client ou logo de tiers n'est ajouté sans validation de Jacques.

Pour intégrer les actifs validés, remplacer les contenus des `li` de `.clients-list` par des images locales SVG ou PNG avec `alt` au nom du client. Conserver les proportions du logo ; la feuille limite la hauteur sans déformation. Retirer la mention provisoire seulement après validation de tous les logos affichés. Mettre à jour les libellés accessibles des commandes si nécessaire.

Les boutons précédent et suivant parcourent la liste. Le défilement est continu à 32 pixels par seconde et boucle grâce à deux copies décoratives masquées aux technologies d’assistance. Il se suspend au focus de la liste, pendant une interaction tactile, hors écran, lorsque l’onglet est masqué et avec la préférence de réduction des mouvements. Le survol ne bloque pas le mouvement. Une pause manuelle est disponible. Sans JavaScript, la liste reste défilable et les commandes non fonctionnelles sont masquées.

Références de composition : [Headspace](https://mobbin.com/sites/sections/1abcbbef-2b95-454e-a798-96eee37e6601) et [Zipline](https://mobbin.com/sites/sections/e2652d09-6e80-4d0e-a410-205f11d3cd09), examinées via Mobbin. Leurs marques ne sont pas utilisées comme clients HYPHENS.

## Système UI, pilote de l'accueil

Le référentiel est dans `docs/design-system-ux-ui.md`. Les valeurs UI sont centralisées dans `brand/tokens/hyphens-ui.css` (source CSS directement éditable). `home-ui.css` applique le socle partagé uniquement à l'accueil pendant validation : navigation, actions, contact, dialogues et footer. Les trois feuilles de composants consomment les mêmes tokens pour les titres, cartes, images, rythme et transitions. Les couleurs restent dans la génération de marque existante. Les pages secondaires seront migrées après appréciation du pilote par Jacques.

Les cartes et photos suivent des rayons distincts. Le détail des contrôles et de leurs limites est consigné dans `docs/plans/2026-11-17-systeme-ui-accueil.md`. Toute appréciation et diffusion restent soumises à validation humaine.

## Avant publication

Actualisation du 17 novembre : Jacques a demandé le retrait des annotations visibles de prototype et des légendes d'illustration. Les images restent des visuels générés, sans attribution à des réalisations HYPHENS. Les modules clients, profils et références non renseignés sont masqués. La page Contact dédiée (`contact.html`, `contact.css`, `contact.js`) prépare une demande locale, sans envoi ; aucun email ni téléphone fourni à ce stade. Le raccordement à un destinataire/service reste nécessaire pour recevoir les demandes. Le style contact/footer est isolé dans `home-contact.css`. Site toujours local et noindex, sans publication.

Confirmer les activités, textes, coordonnées, personnes et références, ainsi que les droits de publication des images définitives. Établir les mentions légales et informations de confidentialité, puis connecter un canal de contact réel. La mise en page et les contenus sont à valider par HYPHENS. Les résultats de la revue fonctionnelle et visuelle sont documentés séparément dans `docs/qa/`.


Les URL de `home-motion.css` et `home-motion.js` dans l'accueil portent une version pour invalider les anciennes copies du navigateur. Lors d'une évolution de ces fichiers, actualiser ce suffixe ensemble. Un mélange de HTML récent et de CSS ancien a été constaté et corrigé dans le Chrome de Jacques.
