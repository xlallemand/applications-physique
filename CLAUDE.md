# Applications de Physique-Chimie (lycée)

Applications pédagogiques en HTML / CSS / JavaScript, ouvertes directement dans un navigateur (pas de serveur). Portail : `index.html` à la racine ; une application par dossier.

## Charte à respecter

**Avant de créer une nouvelle application, ou de modifier la présentation, la navigation ou la structure pédagogique d'une application existante, lis en entier [docs/charte-applications.md](docs/charte-applications.md).**

Elle décrit le style, la présentation des pages, la navigation (sommaire de toute l'application : toujours ouvert à gauche sur ordinateur, déroulé depuis un bandeau « où suis-je » sur téléphone ; accueil en lignes dépliables), la pédagogie (notion → exemple → « À toi », « Afficher tout le cours », séries notées sur 20, fiches, exercices) et la liste des vérifications avant livraison. L'application de référence est `cinematique/`.

**Application mobile** (installable sur téléphone, séances guidées par les compétences, comme `fractions-college/`, `equations-college/` et `equations-physique-mobile/`) : lis aussi en entier [docs/applications-mobiles.md](docs/applications-mobiles.md).

**Audit des applications** (branche `TSpe`) : si le message parle de l'audit (« continue l'audit », choix collés « Audit DOSSIER : mes choix »…), suis [docs/audit/METHODE.md](docs/audit/METHODE.md) ; l'avancement est dans `docs/audit/suivi.js`.

## Règles permanentes

- Réponses et textes de l'interface en français, tutoiement, ton direct.
- Espace insécable (U+00A0) avant les ponctuations doubles ( : ; ? ! ) et à l'intérieur des guillemets « », y compris dans les textes produits par JavaScript ; avant de livrer, `python3 docs/outils/typo.py --corriger DOSSIER` puis contrôle des pages rendues avec `docs/outils/verif-typo.js` (charte §7 et §10).
- Espace insécable (U+00A0) aussi de part et d'autre des signes `=` et `/` dans les textes affichés (y compris produits par JavaScript) : jamais de retour à la ligne autour d'eux (charte §7).
- Exemples, démonstrations et corrections : retours à la ligne pour que ce soit lisible d'un coup d'œil, un calcul ou une étape par ligne, jamais une suite d'égalités ou de justifications sur une seule ligne (charte §7, « Démonstrations »).
- Police sans empattement, couleurs uniquement via les variables de `assets/theme.css`.
- Code commenté en français.
- Fonctionnement à la souris et sur tout écran tactile.
- Flèches dessinées (SVG, canvas) : la pointe est toujours alignée avec le trait, symétrique de part et d'autre de la direction de la fin visible du trait (pour une courbe : de l'extrémité vers le point de la courbe situé à une longueur de pointe en arrière, pas la seule tangente au bout), jamais tracée à un angle fixe ; un trait ondulé s'amortit sur sa fin pour arriver dans l'axe de la pointe (charte §7).
- Icône calculatrice (`calc-icone`, charte §7) à côté de tout champ dont la valeur se calcule à la calculatrice.
- Après une validation, jamais besoin de remonter dans la page pour répondre à la question suivante (défilement automatique, charte §8).
- Fiches récapitulatives : elles s'impriment proprement en A4 (ni bandeau, ni sommaire, ni boutons, rien de coupé) ; imprimer en PDF et regarder chaque fiche nouvelle ou modifiée (charte §4 et §10).
- Portail : après l'ajout d'une application ou tout changement d'un `PLAN`, relancer `python3 docs/outils/index-recherche.py` (index de recherche `assets/recherche-index.js`, jamais modifié à la main) ; une nouvelle application reçoit aussi ses mots-clés `mots` dans `APPS` (charte §2 et §4).
- Progression du portail : une nouvelle application qui correspond à un chapitre (Tle spé, Tle STI2D…) est rattachée à son chapitre dans `PROGRESSIONS` de `index.html` (`app: '<dossier>'`, charte §2 et §4).
- **Audit à la fin de chaque développement** : quand tout est codé, auditer en profondeur toutes les pages créées ou modifiées et faire directement toutes les corrections, sans validation et sans les noter dans un fichier (charte §10, « Audit de fin de développement »).
- Ne modifier que ce qui est demandé.
