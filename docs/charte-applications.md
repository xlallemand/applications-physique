# Charte des applications : style, présentation, navigation, pédagogie

Référence : l'application **Cinématique** (`cinematique/`). Toute nouvelle application, et toute mise à jour d'une application existante, suit ce document. En cas de doute sur un détail, lis le code de `cinematique/` (c'est la source de vérité) puis suis-le.

À lire en entier avant de créer ou de modifier une application.

Ne change ni le contenu scientifique ni les fonctionnalités propres à une application existante sans demande explicite : la charte règle la présentation, la navigation et la structure pédagogique.

---

## 1. Contraintes techniques

- Fichiers HTML, CSS et JavaScript ouverts **directement dans un navigateur** (`file://`), sans serveur ni outil de build ni dépendance npm.
- Scripts classiques (`<script src="…">`), jamais `type="module"`, jamais `fetch()` d'un fichier local (bloqués en `file://`). Chemins relatifs uniquement.
- Pas de bibliothèque externe. Seule ressource en ligne : la police Google Fonts déjà importée par `assets/theme.css` (repli sur une police sans empattement du système si hors ligne).
- Moteur en JavaScript pur, dans une IIFE `'use strict'`, exposé sur un espace de noms global propre à l'application (`CIN`, `VEC`, `FIG`).
- Tout fonctionne à la souris **et** sur n'importe quel écran tactile (voir §8).
- Police **sans empattement** partout (celle du thème). Jamais de police à empattement.
- Code commenté **en français** : bloc d'en-tête de chaque fichier (rôle, API), un commentaire par fonction ou section non triviale. Noms de variables et de fonctions en français quand le sens l'exige (`valider`, `partie`, `reussi`).
- Les textes s'adressent à l'élève en **tutoiement**, ton direct (« Choisis… », « Compte les carreaux… »).

## 2. Organisation des fichiers

```
<application>/                    dossier au nom court, minuscules, tirets (ex. cinematique, equilibrer-reactions)
  index.html                      accueil de l'application
  modules/
    <pref>.css                    styles propres à l'application (pref = 2 à 3 lettres : cin, tab, er, av, co)
    <pref>.js                     moteur : questions, cours par étapes, navigation, accueil
    module_N_cours.html           cours du module N
    module_N_questions.html       série de questions du module N
    module_Na_cours.html …        cours trop long découpé en sous-modules de cours : a, b, c… (voir §4, « Longueur d'un cours »)
    fiche_N.html                  fiche récapitulative du module N
    module_6.html                 page d'exercices (liste puis un exercice à la fois)
    exercices.js                  données des exercices
    flashcards.js                 flashcards de l'application (si elle en a, voir §13)
    flashcards.html               page Flashcards de l'application (gabarit commun, §13)
    images/                       images (jpg, svg)
```

- Feuilles de style chargées dans cet ordre dans **toutes** les pages : `../../assets/theme.css`, `../../equilibrer-reactions/modules/er.css` (cartes, boutons, écrans de fin communs), `<pref>.css`, puis `../../assets/sommaire.css` (sommaire, accueil, fiches). Pages de cours : `../../assets/cours.css` en dernier.
- Scripts : `../../assets/sommaire.js` (navigation commune, voir §5) **avant** `<pref>.js`, qui déclare le `PLAN` et appelle `SOM.init`. Pages de cours : `../../assets/cours.js` (moteur de cours commun, voir §4) après `<pref>.js`. Sur l'accueil, `../assets/hero.js` puis `../assets/sommaire.js` puis `modules/<pref>.js`.
- Balise `<html lang="fr" data-matiere="…">` : `maths`, `chimie`, `physique` ou `college`. C'est ce qui fixe la couleur d'accent (voir §3).
- `<title>` d'une page de module : `Module 1 : référentiel — Cinématique` ; accueil : le nom de l'application.
- Corps de page : `<div id="app-nav"></div>` puis `<div class="er-page">…</div>`. La navigation s'y construit (voir §5).
- Pour une nouvelle application : partir de `cinematique/modules/cin.js` (moteur de questions) et `cin.css`, renommer l'espace de noms et le préfixe de classes, remplacer les textes ; **la navigation et les cours ne se recopient pas** : déclarer le `PLAN` et utiliser le module commun `assets/sommaire.js` (§5), écrire les cours avec le moteur commun `assets/cours.js` (§4).
- Déclarer l'application dans la liste `APPS` de `index.html` à la racine (portail) : `{ titre, dom, niv, dossier, desc, mots }`, à la suite des applications du même domaine.
  - `dom` : `'physique'`, `'chimie'` ou `'maths'` (outils mathématiques, collège compris) ;
  - `niv` : liste parmi `'col'` (collège), `'2de'`, `'1re'` (1re spécialité, étiquette « 1re spé »), `'1sti'` (1re STI2D), `'spe'` (terminale spécialité), `'sti'` (terminale STI2D) ; `LYCEE` pour les cinq niveaux du lycée ;
  - `desc` : une phrase courte (une ligne sur ordinateur, masquée sur téléphone) ;
  - `mots` : mots-clés de la recherche du portail, ceux qu'un élève peut taper et qui ne sont pas déjà dans le titre ou la description : notions, synonymes, unités, formules, sigles (`['demi-vie', 'becquerel', 'alpha']`). Les titres et descriptions des modules et des pages n'ont pas à y être : ils sont déjà dans l'index.
- **Index de recherche du portail** : après l'ajout d'une application, et **à chaque changement d'un `PLAN`** (titre, description, parties, noms des pages), relancer `python3 docs/outils/index-recherche.py`, qui régénère `assets/recherche-index.js` (ne jamais modifier ce fichier à la main). Le type de chaque page y est fixé (pastilles « Manipuler » et « Fiches », voir §4 « Portail ») : une page `simulation` nommée « Simulateur… », « Animation : … » ou « Atelier : … » est rangée dans « Manipuler », une « Activité : … » (activité documentaire) ne l'est pas ; les autres écarts se déclarent dans `EXCEPTIONS` en tête du script.
- Déclarer aussi ses pages dans `AVANCEMENT` de `assets/avancement.js` (avancement x/y du portail) : `'<dossier>': { pages: [...], ex }`, toutes les pages comptées du `PLAN` dans l'ordre et la somme des `nbEx`. Une page externe ↗ (§5) s'y écrit `'↗<app>/<page>'` (`'↗double-periodicite/index'`) et compte avec l'état de l'autre application. **À mettre à jour à chaque changement du `PLAN`** : le total doit être la somme des compteurs `n/m` des modules de l'accueil de l'application.
- **Application d'un chapitre** (Tle spé, Tle STI2D…) : la rattacher à son chapitre dans `PROGRESSIONS` de `index.html` (portail), en renseignant `app: '<dossier>'` dans ce chapitre (il cesse d'être « à venir » et l'on retire son `dom`). Un chapitre a la forme `{ titre, app, dom, sims, hors }` : `titre` du chapitre (affiché dans le tableau, numéroté dans l'ordre de la liste), `dom` seulement pour un chapitre sans application, `sims` les simulateurs d'autres applications liés au chapitre (ids de `SIMULATEURS`, à compléter si besoin : `{ nom, lien }`), `hors: true` pour une ligne hors numérotation (« Rappels »). Un nouveau niveau (1re STI2D…) s'ajoute comme une entrée de `PROGRESSIONS` `{ id, nom, court, chapitres }` : son onglet de classe apparaît alors tout seul sur le portail (§4), dans l'ordre de `PROGRESSIONS` (libellé `court`). Ne pas l'ajouter tant qu'aucun chapitre n'est prêt. Les **outils mathématiques** du niveau (applications de `APPS` de domaine `maths` qui portent ce niveau dans `niv`) s'ajoutent tout seuls à la fin du tableau, sous l'intertitre « Outils mathématiques », sans numéro : rien à écrire dans `PROGRESSIONS`.
- Un nouveau dessin d'en-tête s'ajoute dans `assets/hero.js` (objet `dessins` + liste commentée en tête de fichier).

## 3. Style visuel (design « Chambre à bulles »)

Tout vient de `assets/theme.css`. N'écris **aucune couleur en dur** dans les CSS : utilise les variables. Seules exceptions : les attributs de présentation des SVG (constantes `VEC.C`) et les confettis.

### Couleurs

| Rôle | Variable | Valeur |
|---|---|---|
| Fond de page, blocs de cours | `--paper` | `#f3f1ec` |
| Papier plus foncé (survol) | `--paper-2` | `#ebe8e1` |
| Filets, séparateurs en pointillés | `--paper-3` | `#dfdbd2` |
| Feuille (cartes, fond du corps) | `--sheet` | `#ffffff` |
| Texte, boutons principaux | `--ink` | `#16181d` |
| Texte secondaire | `--ink-2` | `#55585f` |
| Texte discret | `--ink-3` | `#8d8f94` |
| Fine bordure de carte | `--line` | `#ebe8e2` |

**Une seule couleur d'accent par matière**, posée par `data-matiere` : `--accent` (titres de section, sélection), `--accent-ink` (texte accentué foncé), `--cle-bg` (fond des parties importantes), `--cle-line`.

| Matière | `--accent` | `--accent-ink` | `--cle-bg` |
|---|---|---|---|
| maths | `#2952c8` | `#1c3782` | `#e6ecf9` |
| chimie | `#0a7d57` | `#075c40` | `#e2f1ea` |
| physique | `#5a3fc4` | `#3f2a93` | `#ebe7f8` |
| college | `#c2570c` | `#8f3f08` | `#f8e9dc` |

**Vert et rouge sont réservés au juste / faux** : `--success` `#16a34a`, `--success-bg`, `--success-text` ; `--danger` `#dc2626`, `--danger-bg`, `--danger-text`. Ne jamais les utiliser en décoration. Pas d'autre couleur vive (pas de bleu, violet, orange hors accent de la matière).

**Exception : marquage des molécules** (moteur `ORGA`, comme les constantes SVG `VEC.C`). Une partie de la molécule et la partie du nom qui lui correspond ont la même couleur : `--orga-chaine` `#2952c8` (chaîne principale et ses numéros), `--orga-ram-1` à `--orga-ram-4` `#c2570c` (orange), `#8a6a00` (ocre, bien distinct du bleu de la chaîne), `#0e7490` (bleu pétrole), `#5a3fc4` (violet) (une couleur par type de ramification, dans l'ordre du nom), `--orga-groupe` `#b0177f` (groupe caractéristique et halogènes). En développée, les H prennent la couleur de l'atome qui les porte. Le groupe est entouré d'un rectangle arrondi qui n'épouse pas sa forme, même autour d'un seul atome écrit (jamais d'ellipse), comme à la main. Jamais de vert ni de rouge ; l'information est aussi écrite (numéros, noms).

**Exception : oscilloscope** (moteur `MONTAGE`). Les voies ont leur couleur, comme sur l'appareil : `--osc-ch1` `#e8b400` (jaune) pour CH1, `--osc-ch2` `#2f6fe0` (bleu) pour CH2 (écran, boutons, pastilles). Le nom de la voie est toujours écrit.

**Exception : titrage conductimétrique** (moteur `TC`, `titrage-conductimetrique/`). Une couleur par ion, la même dans tous les titrages (pastilles de l'animation, tableau, loi de Kohlrausch, équation de la réaction) : `--ion-na` bleu, `--ion-ho` fuchsia, `--ion-h3o` orange, `--ion-cl` bleu pétrole, `--ion-no3` ocre, `--ion-ag` gris argent, `--ion-ac` brun (CH₃COO⁻), `--ion-nh4` violet (NH₄⁺). La molécule prend la couleur de l'ion qu'elle donne (pastille blanche cerclée). La formule est toujours écrite.

**Exception : médailles des succès** (moteur commun `SUC`, `assets/succes.js`). Une couleur par niveau : `--med-bronze` `#b4703f`, `--med-argent` `#9ea6b0`, `--med-or` `#d9a21b`, `--med-platine` `#4fb6c9` (médailles, étiquettes de niveau, échelle des niveaux, encadré « Nouveaux succès »). Le nom du niveau est toujours écrit.

**Exception : avancement d'un chapitre** (tableau Progression du portail). Pas commencé : gris `--ink-3` ; commencé : orange `--encours` `#c2570c` (`--encours-bg`, `--encours-text`) ; terminé : `--success` (avec ✓). Le nombre x/y est toujours écrit.

### Forme et typographie

- Police : `var(--font-sans)` (Hanken Grotesk, poids 400 à 800). Titres : `letter-spacing: -.02em`. Les nombres des tableaux et calculs : `font-variant-numeric: tabular-nums`.
- **Pas d'ombres portées** (sauf fantôme du glisser-déposer) : une bordure fine `1px solid var(--line)` ou un fond papier.
- Arrondis : cartes 22 px (18 px sur téléphone), parties importantes `.cle` 20 px, blocs de cours 16 px, exemples 12 px, boutons et pastilles **en pilule** (`999px`), boutons de choix 16 px, champs de saisie 12 px.
- Boutons (classes de `theme.css`) :
  - `btn-primary` : pilule encre, texte blanc : l'action principale (Valider, Continuer, Question suivante, Commencer) ;
  - `btn-secondary` : pilule blanche cerclée de gris (`inset 1.5px var(--paper-3)`), cercle encre au survol : actions secondaires et boutons de choix ;
  - `btn-small` : même style en plus petit : actions discrètes (Afficher la réponse, Afficher tout le cours).
  - Jamais de bouton coloré. Bouton principal désactivé : opacité .4.
- Encarts : `callout` (papier), `callout-accent` (`--cle-bg`), `callout-success`, `callout-danger`.
- Parties importantes d'un cours : `<div class="cle">` avec un début en `<b class="cle-titre">Définition.</b>`.
- Pastille de numéro / badge : `er-badge` (texte en capitales, `--cle-bg`).
- Quadrillage et courbes des graphiques : classes `ph-*` / `cin-*` du CSS de l'application (grille en pointillés `--paper-3`, axes `--ink`, courbe `--accent`).
- Mouvement : transitions courtes (.15 s). Toute animation en boucle est coupée par `@media (prefers-reduced-motion: reduce)`.

## 4. Anatomie des pages

### Accueil de l'application (`index.html`)

1. Bandeau supérieur fixe avec le lien vers le portail (voir §5).
2. **En-tête illustré** : `<header class="app-hero" data-dessin="…" style="margin-top:-24px">` avec `canvas`, `.app-hero-in` (kicker « Physique · Terminale », `h1`, `app-hero-lead`) et `.app-hero-edge`. Dessin animé par `assets/hero.js` (parallaxe).
3. Liste des modules en **lignes dépliables** (voir §5), carte « Reprendre ».

### Portail (`index.html` à la racine)

1. En-tête illustré « Physique Chimie » réduit (cliché de chambre à bulles en parallaxe), puis une feuille blanche qui le recouvre au défilement. En haut de la feuille, deux phrases expliquent les deux usages de la page : **choisir sa classe** (les chapitres dans l'ordre du cours, avec son avancement : le moyen le plus simple d'accéder aux cours) et **Toutes les applications** (recherche et tri parmi toutes les applications, toutes classes confondues).
2. **Barre collée en haut de l'écran** :
   - **Onglets de classe** (au-dessus de la recherche), façon trieur : posés sur un trait foncé, coins arrondis en haut seulement ; l'onglet choisi, plus haut et de la couleur du trait, fait corps avec lui. Un onglet par entrée de `PROGRESSIONS` (Tle STI2D, Tle spé, 1re spé, 2de ; libellé `court`, puis le nombre de chapitres disponibles et l'avancement global des chapitres en %), puis **Toutes les applications**. Sur téléphone, les onglets se partagent la largeur. Il est gardé dans le navigateur (`localStorage` `portail-classe`, pas dans le fichier de progression) ; première visite : **Toutes les applications**. Une classe sans chapitre prêt (1re STI2D) n'a pas d'onglet tant qu'elle n'est pas dans `PROGRESSIONS`.
   - **Recherche** (au-dessus des pastilles) : cherche dans les applications (titre, description, `mots`), leurs modules et leurs pages (index `assets/recherche-index.js`, §2), sans tenir compte des accents ni des indices (`h3o+` trouve H₃O⁺) ; un mot d'une ou deux lettres doit être un mot entier (`ph` ne trouve pas « physique »). Champ vide : **idées de recherche** (pastilles). Pendant la frappe : **suggestions** (les 7 meilleurs résultats : application, module ou page, au clavier avec ↑ ↓ Entrée Échap), et la liste en dessous suit la recherche. Entrée sans suggestion choisie referme les suggestions (et le clavier du téléphone) pour montrer la liste.
   - **Pastilles** **Domaine** (Tous, Physique, Chimie, Outils maths), **Niveau** (Tous, Collège, 2de, 1re spé, 1re STI2D, Tle spé, Tle STI2D) et **Type** (Tous, ▸ Manipuler : simulateurs, animations et ateliers ; ≡ Fiches : fiches récapitulatives), compteur des résultats et « Tout afficher » (qui vide aussi la recherche) quand un tri est en cours. Par défaut, « Tous » : tout est affiché. Choisir une pastille ne garde que ce qui la porte, en choisir d'autres les ajoute ; domaine, niveau, type et recherche se combinent. Choisir Manipuler et Fiches ne revient pas à « Tous ». Le tri n'est pas mémorisé.
   - **Onglet d'une classe** (données `PROGRESSIONS`, voir §2) : la liste devient le **tableau des chapitres** du niveau, dans l'ordre : numéro (ligne « Rappels » hors numérotation), titre du chapitre et description de son application, domaine, avancement x/y en couleur (§3), liens vers les simulateurs d'autres applications (nouvelle fenêtre), flèche ; la ligne entière ouvre l'application. Un chapitre sans application est grisé, « à venir », sans lien. Puis les outils mathématiques du niveau (§2). Seules les pastilles de **domaine** restent (niveau et type appartiennent à « Toutes les applications ») et trient les lignes du tableau. La **recherche porte sur l'onglet choisi** : dans une classe, elle trie les chapitres ; dans « Toutes les applications », toutes les applications. Le texte du champ le dit (« Cherche dans les chapitres de Tle spé… »). Changer d'onglet garde le domaine et la recherche, pour comparer ; une recherche sans chapitre propose « Chercher dans toutes les applications ». « Tout afficher » vide le domaine et la recherche sans changer d'onglet. Sur téléphone : une carte par chapitre.
   - Sur téléphone, les onglets et les pastilles se cachent quand on descend dans la liste et reviennent dès qu'on remonte ; la recherche reste visible.
3. **Liste compacte** regroupée par domaine (couleur du domaine). Sans type ni recherche : une ligne par application avec titre, étiquettes de niveau (« Lycée » quand les quatre niveaux du lycée sont concernés ; celles du tri en cours sont mises en valeur), description sur une ligne, avancement `x/y` (même décompte que l'accueil de l'application, `assets/avancement.js` ; rien pour une simulation sans plan) et flèche. Avec un type ou une recherche, les résultats sont **repliés** : une application dont toutes les pages répondent garde sa ligne (étiquette « Application entière » avec un type) ; sinon une carte de l'application liste ses **modules entiers** (toutes leurs pages répondent : le lien ouvre l'accueil de l'application, module déplié, `index.html#module-N`) et ses **pages** une à une (type et module indiqués). Les fiches ne comptent qu'avec la pastille Fiches ou une recherche qui les nomme (« fiche pile »). Deux colonnes sur ordinateur, une sur téléphone (description masquée sous 640 px, pastilles sur une ligne qui défile de côté).
4. Pas de sommaire sur le portail.

### Page de module (cours, questions, fiche, exercices)

Pas d'en-tête illustré. Première carte :

```html
<div class="er-card">
  <span class="er-badge">MODULE 1 · COURS</span>          (… · QUESTIONS, … · FICHE RÉCAPITULATIVE, … · EXERCICE 3)
  <h2 class="er-titre">Référentiel et trajectoire</h2>
  <p class="er-contexte">Une ou deux phrases : ce qu'on va faire, avec les mots-clés en <b>gras</b>.</p>
</div>
```

Contenu dans `.er-page` (largeur max 60 rem, centré, marges réduites sur téléphone). Une idée = une `.er-card`.

### Page de manipulation (simulateur, animation, manipulation guidée)

Toute page de simulation ou de manipulation (et toute nouvelle page de ce type) a **le bouton plein écran commun** `assets/plein-ecran.js` (objet `PLEIN`, styles `assets/plein-ecran.css`, modèle `double-periodicite/`) : icône quatre coins et « Plein écran » (icône seule sur téléphone), devenant « Quitter le plein écran ». Page de module : un `<span data-plein></span>` dans la première carte, à droite du titre, remplacé par `PLEIN.bouton()` appelé après `SOM.menu(...)` ; page unique sans sommaire : `PLEIN.bouton()` l'ajoute au bandeau du haut ; ailleurs `PLEIN.bouton({ ou: element })`. Pendant le plein écran, le sommaire est caché et la page prend toute la largeur ; sans plein écran du navigateur (iPhone), le bouton cache seulement le sommaire. Ne plus écrire de bouton plein écran propre à une application.

### Cours

Cours **par étapes**, écrit avec le **moteur de cours commun** `assets/cours.js` (objet `COURS`, styles `assets/cours.css`, classes préfixées `crs-`) ; seules `cinematique/` (moteur `CIN`), `transport-electricite/` (`TE`) et `puissance-active/` (`PH`, copie du moteur de l'ancienne application « pH » dans `puissance-active/modules/pa-moteur.js`) gardent leur propre moteur, de même présentation.

```js
const cours = new COURS.Cours(zone, [etape1, etape2, aRetenir], { cle });   // cle : clé du PLAN (application en une seule page)
function etape1(c) {
  const carte = c.carte('1. Passer de la masse à la quantité de matière');
  c.ajouter(carte, `<div class="cours-bloc">… <div class="cle">n = m / M</div></div>
                    ${COURS.exemple('<p class="crs-calc">n = 64 / 16 = <span class="c">4 mol</span></p>')}`);
  c.aToi(carte, [ { titre, enonce, parties: [p, …] }, … ]);   // « Continuer → » quand c'est réussi
  return carte;
}
```

Chaque étape = une carte `.er-card.er-etape` :

- `h3.cours-titre` numéroté : « 1. Qu'est-ce qu'un référentiel ? » ;
- `.cours-bloc` (fond papier) contenant le texte, puis `.cle` pour la définition / la formule / la règle ;
- `.cours-exemple` (fond blanc) avec `.cours-exemple-t` (« Exemple ») : un exemple traité (`COURS.exemple(html)`) ;
- formules : `.crs-formule` (centrées, grandes) ; calculs : `.crs-calc` (résultat en `.c`) pour une seule égalité courte ; démonstrations et résolutions d'équations : une étape par ligne (voir §7, « Démonstrations ») ;
- avertissement : `.crs-attention` ou `callout-danger` avec `cle-titre` ;
- tableaux : `.crs-tab` dans un `.crs-defile` (tableau de proportionnalité : voir « Tableau de proportionnalité » plus bas) ; figures : SVG ou image de l'application ;
- puis le bloc **« À toi »** (`c.aToi(carte, items)`, voir §6), puis le bouton « Continuer → » (`btn-primary`, aligné à droite) qui n'apparaît qu'une fois le « À toi » réussi. Une étape sans « À toi » appelle `c.continuer(carte)`.

Parties de question du moteur (`p.type`) : `'choix'` (QCM, `indices` par mauvais choix), `'nombre'` (champ ±, `tol` ou `rel`, `diag(v)`), `'champs'` (plusieurs nombres validés ensemble, cases fausses en rouge), `'sci'` (a × 10<sup>n</sup>), `'texte'` (formule, mot), `'perso'` (outil propre à l'application : `monter(zone, api)` appelle `api.reussi()` / `api.erreur(diagnostic)` et renvoie `{ montrer() }`). Toutes ont `q`, `solution`, et `aide: true` quand aucune erreur ne peut être validée (réaction réglée en direct) : « Afficher la réponse » est alors proposé tout de suite. Un outil `perso` doit pouvoir exister en **plusieurs exemplaires** dans la page (pas d'`id` fixe ni d'état global) : avec « Afficher tout le cours », tous les « À toi » sont affichés en même temps.

Le cours est marqué fait (sommaire, accueil) à l'affichage de la dernière étape.

#### Longueur d'un cours : sous-modules

- Chaque cours, et chaque sous-module de cours, reste **court** : il ne dépasse pas la longueur du cours du module 1 « Référentiel et nature du mouvement » de l'application « Chapitre 6 : Principe fondamental de la dynamique » (`principe-dynamique/modules/module_1_cours.html`), soit **trois étapes** notion → exemple → « À toi », plus « À retenir ».
- Un cours plus long est **découpé en plusieurs sous-modules de cours**, une page par notion (`module_2a_cours.html`, `module_2b_cours.html`…), nommés **« Cours : nom de la notion »** dans le sommaire et sur l'accueil (badge `MODULE 2 · COURS 1 / 6`, titre de la page : le nom de la notion).
- Après les sous-modules : l'atelier ou la simulation s'il y en a, **une seule série de questions** pour tout le module, puis **une seule fiche récapitulative** pour l'ensemble des sous-modules, **placée après les questions** (une section par sous-module, avec son ancre).
- « À retenir » d'un sous-module : bouton principal vers le sous-module suivant (le dernier : vers l'atelier ou les questions), bouton secondaire vers la fiche, à l'ancre du sous-module.
- Dans le `PLAN` : `sousModules: true`, une partie par sous-module (§5). Exemple : module 2 de `principe-dynamique/`.

Dernière étape : carte **« À retenir »** (une `.cle` par notion), puis `.er-actions` : bouton principal vers les questions du module, boutons secondaires vers le cours suivant et vers la fiche récapitulative.

Pas de lien « Fiche récapitulative » en haut du cours (la fiche est dans le sommaire).

### Série de questions (`CIN.serie`)

- Carte d'introduction : badge, titre, intro, encadré `.cle` « Barème », bouton « Commencer → ».
- Carte d'en-tête de question : badge, titre, « Question n/10 · Score : x pts », `progress-bar`.
- Carte de la question (`.ph-question`) : thème (`er-q-nom`), consigne (`er-consigne`), énoncé, figure, **parties successives** (a, b, c… chacune n'apparaît qu'après la réussite de la précédente), bilan, bouton « Question suivante → » (désactivé 450 ms pour éviter le double appui) ; dernier : « Voir mon score → ».
- Écran de fin (`er-fin`) : note sur 20 (arrondie au demi-point) en grand, pourcentage, message selon le résultat (100 % / ≥ 70 % / ≥ 50 % / moins), grille récapitulative Q1…Q10 (vert / neutre / rouge), boutons « ↺ Recommencer avec d'autres questions » (secondaire), « Revoir le cours » (secondaire), « suite » (principal), confettis si sans-faute.
- 10 questions tirées au hasard dans des groupes thématiques ; chaque question est une **fabrique** qui renvoie une question différente (nouvelles valeurs, nouveaux distracteurs) à chaque appel.

### Exercices (module de fin)

- Liste groupée par thème (`ph-ex-groupe` + `ph-ex-carte` avec pastille numérotée qui devient ✓ et « Meilleur score : x / y »). **Même numérotation que le support papier du cours.**
- Un exercice : carte d'en-tête (badge « MODULE 6 · EXERCICE k » + « ← Liste des exercices »), carte contexte (`ph-contexte`, fond `--cle-bg`) avec énoncé et figure, carte des questions. **Correction détaillée toujours disponible** (« Voir la correction », 0 point pour la partie). Fin : « Exercice terminé : x / y points », boutons Refaire / Exercice suivant / Liste.
- Le sommaire est présent comme sur les autres pages (page « Exercices 1 à 16 » encadrée).

### Fiche récapitulative (une par module)

- Page `fiche_N.html`, classe `som-fiche` (`cin-fiche` dans Cinématique), badge « MODULE N · FICHE RÉCAPITULATIVE ». Classes communes de `assets/sommaire.css` : `som-formule` (formule centrée), `som-tab` dans `som-defile` (tableau défilant), `som-fiche-figs` (figures), `som-fiche-liens` (liens du bas), `som-fr` (fraction).
- Une carte par notion : `cours-titre`, `.cle` (définitions, formules), figures importantes (`cin-fiche-figs`, 2 ou 3 colonnes, 1 colonne sous 640 px), tableaux. **Que du contenu à retenir : aucune question.**
- Une ancre `id="<slug>"` sur la première section de chaque partie du module, pour que le lien Fiche du sommaire ouvre la fiche à la bonne partie.
- Bas de page : `.er-actions.som-fiche-liens` avec « Revoir le cours » et « Questions sur… ».
- En fin de cours, un lien vers la fiche du module.
- **Impression** (A4) : toute fiche s'imprime proprement, sans rien de plus à écrire dans la page, grâce aux règles `@media print` de `assets/theme.css` (seul fichier chargé par toutes les fiches). Ni bandeau, ni sommaire, ni boutons, ni lien vers une autre application (`.ph-lien-app`, `.som-fiche-liens`) ; une figure, une formule, un tableau ou un encadré n'est jamais coupé entre deux pages ; un titre reste avec ce qui le suit ; rien n'est caché derrière un défilement ; les aplats de couleur sont conservés. Pour en profiter, la fiche utilise les classes communes (`som-fiche`, `er-card`, `cle`, `som-formule`, `som-tab` dans `som-defile`, `som-fiche-figs`, `som-fiche-liens`). Une nouvelle application ajoute dans `<pref>.css` un bloc `@media print` seulement pour ce qui lui est propre : conteneur qui défile (`overflow: visible`), commande ou bouton à masquer, figure trop grande à réduire (une page presque vide vient souvent de là).

### Tableau de proportionnalité

Dans toutes les applications et sur toutes les pages (cours, exemples, « À toi », fiches, séries, exercices, corrections), un tableau de proportionnalité a **toujours la même forme** :

| d (m) | t (s) |
|:---:|:---:|
| 25 × 10³ | 3 600 |
| 52 | ? |

- **Une colonne par grandeur**, deux colonnes côte à côte. Jamais une ligne par grandeur (unités en tête de ligne), jamais de colonne de titres de lignes à gauche (« Échelle », « Période »…), jamais de tableau « en croix » sans en-tête.
- **Ligne d'en-tête** (`<thead>`, cases `<th>`) : le **symbole de la grandeur puis son unité entre parenthèses** : `d (m)`, `t (s)`, `P (bar)`, `V (L)`, `E (Wh)`, `m (kg)`, `N (noyaux)`. Si aucun symbole simple ne convient, le nom court : `Distance (cm)`, `angle (rad)`. L'unité est toujours dans l'en-tête.
- **Une ligne par couple de valeurs qui se correspondent** : la première ligne porte les deux valeurs connues qui vont ensemble (25 × 10³ m sont parcourus en 3 600 s) ; la seconde, la troisième valeur connue, dans la colonne de sa grandeur, et, dans la case de la valeur cherchée, **« ? »** ou le **symbole de la grandeur cherchée** quand le calcul qui suit l'utilise (`V`, `P<sub>reçue</sub>`, `3T`, `φ`, `N`), éventuellement mis en valeur (gras, `--accent-ink`) ; jamais une case vide. Un tableau de valeurs (pour reconnaître une proportionnalité) a autant de lignes que de couples de valeurs.
- **Dans les cases** : les nombres seuls, dans l'unité de l'en-tête (`25 × 10<sup>3</sup>`, `3 600`, `0,020`), écrits comme au §7 (virgule, espace des milliers, `× 10<sup>n</sup>`). Quand l'exemple montre une conversion, la case peut l'écrire avec ses unités (`25 km = 25 × 10<sup>3</sup> m`, `1 h = 3 600 s`).
- **Calcul juste en dessous** (`.crs-calc` dans un cours, texte ou `.som-formule` sur une fiche) : produit en croix `? = (c × b) / a` en proportionnalité directe, `? = (a × b) / c` en proportionnalité inverse (le produit d'une ligne est constant). Exemple : `? = (3 600 × 52) / 25 000 ≈ 7,49 s` (ou `V = …` avec le symbole écrit dans la case).
- **Présentation** : sobre, comme un tableau du cours. En-tête sur fond `--paper`, texte `--ink` en gras ; cases sur le fond de la carte, texte normal ; filets fins `--paper-3` sur toutes les cases ; tout est centré, sans retour à la ligne (`white-space: nowrap`), chiffres `tabular-nums`. **Pas d'en-tête coloré** (ni accent ni texte blanc), pas de trait épais, pas d'arrondi, pas d'ombre. Le tableau est centré dans un cours, une série ou un exercice, aligné à gauche sur une fiche (`.som-tab`).
- **Classes à utiliser** (déjà définies, ne pas en créer d'autres pour un tableau écrit) :
  - cours : `<div class="crs-defile"><table class="crs-tab">` (`assets/cours.css`) ;
  - fiche : `<div class="som-defile"><table class="som-tab">` (`assets/sommaire.css`) ;
  - série de questions, exercice, correction (pages sans `cours.css`) : `<div class="ph-defile"><table class="ph-tableau">`, le bloc `.ph-tableau` / `.ph-defile` de `cinematique/modules/cin.css` recopié dans le CSS de l'application.
- **Tableau à compléter** (étiquettes à glisser, champs de saisie, unités à placer dans l'en-tête) : la même forme et la même présentation. Les étiquettes ou les champs vont dans les cases (au moins 96 px de large) ; la case de la valeur cherchée (« ? » ou son symbole) est mise en valeur : gras 800, `1.15rem`, `--accent-ink`. Le texte d'attente d'un champ peut dire ce qu'on y écrit (`T`, `Δt`, `échelle`, `mesure`). Les diagnostics parlent de **colonnes** pour les grandeurs et les unités, de **lignes** pour les couples de valeurs (« 50 Wh correspondent à 1 kg : même ligne que le 1 »).

Code d'un tableau dans un cours (sur une fiche : `som-defile` et `som-tab` ; dans une série ou un exercice : `ph-defile` et `ph-tableau`) :

```html
<div class="crs-defile"><table class="crs-tab">
  <thead><tr><th>d (m)</th><th>t (s)</th></tr></thead>
  <tbody><tr><td>25 × 10<sup>3</sup></td><td>3 600</td></tr>
         <tr><td>52</td><td>?</td></tr></tbody>
</table></div>
<p class="crs-calc">? = <span class="som-fr"><span>3 600 × 52</span><span>25 000</span></span> ≈ <span class="c">7,49 s</span></p>
```

## 5. Navigation

Un **sommaire de toute l'application**, comme la table des matières d'un cahier : modules → parties → pages (**Cours**, **Questions**, **Fiche**, icônes `C`, `Q`, `≡`). Jamais de menu burger anonyme.

### Module commun `assets/sommaire.js` (objet `SOM`)

Toutes les applications utilisent ce module (+ `assets/sommaire.css`, classes préfixées `som-`) ; seules `cinematique/` et `transport-electricite/` gardent leur propre copie dans leur moteur (`CIN.menu`, même présentation). L'application déclare seulement son plan :

```js
const PLAN = [
  { n: 1, titre: 'La fonction logarithme décimal', desc: 'Une phrase courte', fiche: 'fiche_1',   // fiche : seulement s'il y a un cours
    parties: [{ nom: 'La fonction log', slug: 'log',                            // slug : ancre de la fiche (module en plusieurs parties)
                cours: 'module_1_cours', questions: 'module_1_questions',
                noms: { questions: 'Vérification' } }] },                      // libellés propres (facultatif)
  { n: 2, titre: 'Faire un bilan des forces', desc: '…', fiche: 'fiche_2', sousModules: true,      // cours découpé en sous-modules (§4)
    parties: [{ nom: 'Poids', slug: 'poids', cours: 'module_2a_cours', noms: { cours: 'Cours : poids' } },
              { nom: 'Réaction du support', slug: 'reaction', cours: 'module_2b_cours', noms: { cours: 'Cours : réaction du support' } },
              { nom: 'Bilan des forces', questions: 'module_2_questions' }] },              // la série, après tous les cours
  { n: 3, titre: 'Exercices d\'entraînement', exercices: 'module_3', exNom: 'Exercices', nbEx: 20 },
];
SOM.init({ nom: 'Transformations acide-base', id: 'transformations-acide-base', cleEx: 'transformations-acide-base-exercices', plan: PLAN });
```

- Types de pages d'une partie, dans cet ordre : `simulation`, `cours`, `exemple`, `questions`, `entrainement` (icônes `▸`, `C`, `Ex`, `Q`, `E`) ; fiche `≡`, exercices `#`. Chaque type vaut la clé de la page (nom du fichier sans `.html`).
- **Page externe ↗** (type `externe`) : un module **à faire** qui se trouve dans une autre application, placé à son rang dans le parcours. Une partie `{ nom: 'Double périodicité', externe: { app: 'double-periodicite', page: 'index', nom: 'Simulateur : double périodicité', appNom: "Double périodicité d'une onde" } }` : `app` est le dossier de l'autre application, `page` la clé de la page dans **son** `PLAN` (ou `'index'` pour une application sans plan), `nom` le libellé, `appNom` (facultatif) le nom de l'autre application écrit en petit. Sommaire et accueil : icône ↗, lien `../../<app>/modules/<page>.html` (ou `../../<app>/index.html`) dans une **nouvelle fenêtre**, texte « ouvre l'application … dans une nouvelle fenêtre » pour les lecteurs d'écran. État lu dans `<app>-progression` (✓ ou note ; `'index'` : fait dès que l'application a été ouverte, ce que `SOM.menu('accueil')` enregistre pour une application sans plan), relu au retour sur la fenêtre. Elle compte dans `n/m`, dans le ✓ du module et dans `AVANCEMENT` ; jamais dans « Reprendre » ; pas indexée dans la recherche du portail pour l'application qui la cite (elle l'est dans la sienne). **Résumé très rapide de ce qu'il faut savoir faire** : le `desc` du module qui contient la page ↗ commence par « À savoir faire : » et dit en une phrase ce que l'élève doit savoir faire en sortant de l'autre application (modèle : module 2 de `principe-dynamique/`, « À savoir faire : le diagramme objet-interaction…, puis chaque force sur le schéma…, enfin : les forces se compensent-elles ? »). Un simple rappel facultatif reste un lien `ph-lien-app` dans le cours (ci-dessous).
- `SOM.menu(cle)` dans chaque page : `'accueil'` → bandeau avec le lien vers le portail ; sinon le sommaire, page `cle` encadrée.
- `SOM.accueil(zone)` sur l'accueil : lignes dépliables, carte « Reprendre ».
- `SOM.marquer({ fait: true })` en fin de cours, `SOM.marquer({ note })` en fin de série (note sur 20, la meilleure est gardée).
- `SOM.init` remet la configuration à zéro : un moteur partagé entre applications (ex. `bilan-forces/modules/bf.js` chargé par Lois de Newton) est donc suivi du moteur de l'application, qui rappelle `SOM.init` avec son propre plan.
- **Application en une seule page** (`spa: true`) : les clés du plan sont des ancres (`#cours-1`, `#fiche-1`…). L'application appelle `SOM.menu(cle)` à chaque changement d'écran, met l'adresse à jour (`history.pushState`) et ouvre l'écran demandé au chargement et sur `hashchange` : le retour arrière du navigateur reste correct. `SOM.marquer(info, cle)` y prend la clé explicitement.
- Application d'un seul écran sans cours (simulation) : `SOM.init({ nom, id, plan: [] }); SOM.menu('accueil');` (bandeau vers le portail seul).

- **On voit toujours où on est**, sans changer de page : le module et la partie de la page en cours sont dépliés et la page en cours est encadrée (`aria-current="page"`).
- **On va dans n'importe quel module sans repasser par l'accueil** : un clic sur un module ou une partie le **déplie sur place** (la page ne change pas) ; un clic sur une page y va. Plusieurs modules peuvent être dépliés en même temps.
- Chaque ligne de module : pastille (numéro, ✓ si tout est fait), titre, compteur `n/m`, chevron. Les pages affichent leur état : Cours ✓, Questions avec la meilleure note `16/20`.
- Module à une seule partie : ses trois pages directement sous le module. Module d'exercices : une page « Exercices 1 à 16 ».
- Module découpé en sous-modules de cours (`sousModules: true`) : une seule liste de pages sous le module, dans l'ordre (« Cours : … » de chaque sous-module, atelier, Questions), puis la Fiche ; sur l'accueil, une seule carte avec ces pages en liste.
- Les pages sont de simples liens `<a>` (retour arrière du navigateur correct). La Fiche d'une partie ouvre `fiche_N.html#<slug-de-la-partie>` ; sur la fiche, le sommaire suit l'ancre (`hashchange`).
- **Lien vers une autre application** (rappel de méthode, cours d'un autre chapitre, dans un encadré `ph-lien-app` ou dans le texte) : il s'ouvre dans une **nouvelle fenêtre**, avec `target="_blank" rel="noopener"`, pour que l'élève garde sa page en cours. Les liens à l'intérieur de l'application et le lien vers le portail restent dans la même fenêtre.
- Tout est accessible à tout moment : aucun verrouillage entre modules ou parties.
- Seuil téléphone / ordinateur : **900 px** de large.

### Ordinateur (≥ 900 px) : le sommaire toujours ouvert à gauche

- Colonne fixe de **264 px**, sur toute la hauteur, fond blanc, bordure fine à droite. **Pas de bandeau en haut** sur les pages de module : toute la navigation est à gauche.
- En tête de colonne : le nom de l'application (lien vers son accueil) et la pilule « ⌂ Accueil » ; puis l'étiquette « Sommaire » et l'arbre.
- Le module en cours a un fond `--cle-bg`, sa pastille est pleine (accent) ; les parties sont reliées par un filet vertical `--cle-line`.
- Le corps de page reçoit `padding-left: 264px`. Si le sommaire dépasse la hauteur de l'écran, il défile seul, la page en cours y est ramenée au centre.

### Téléphone (< 900 px) : un bandeau « où suis-je », le sommaire à la demande

- **Une seule barre fixe en haut, 54 px** : un grand bouton pilule (`--cle-bg`) avec la pastille du module, le titre du module (petit, accent) et la page en gras (« Vitesse · Cours », « Questions », « Fiche récapitulative »), puis un chevron ▾. Pas de pastilles, pas de barre du bas.
- Un appui **déroule le même sommaire** sous le bandeau (feuille blanche aux coins bas arrondis, voile sombre derrière), ouvert à la page en cours. Il se referme par le bandeau, le voile, la touche Échap ou un lien.
- La page réserve la place du bandeau (`scroll-padding-top`) : un défilement vers une ancre ne finit jamais sous le bandeau. Utiliser `scroll-padding`, pas `scroll-margin` (les deux s'additionneraient).

### Accueil de l'application

- Bandeau `app-topbar` avec la pilule « ← Toutes les applications » (« ← Applications » sous 520 px) qui renvoie au **portail** (`../index.html`, racine du dépôt). Pas de sommaire sur l'accueil : la liste des modules en tient lieu.
- Adresse `index.html#module-N` (résultat « module » de la recherche du portail) : le module N est déplié et amené à l'écran (`SOM.accueil`, et `CIN` / `TE`).

### Accueil : une ligne dépliable par module

- Carte noire **« Reprendre »** (dernière page ouverte) en tête.
- Une ligne par module : pastille (numéro, ✓ si tout est fait), titre + description (description masquée sous 640 px), compteur `n/m`, chevron. **Un seul module déplié à la fois** ; par défaut celui de la dernière page, sinon le premier non terminé.
- Contenu d'un module déplié : une carte par partie avec les boutons « Cours ✓ » et « Questions 14/20 » (✓ et note quand c'est fait ; la page en cours en accent), puis « Fiche récapitulative ». Module d'exercices : un bouton noir « Exercices 1 à 16 → ».
- Lien vers le portail des applications **toujours présent** sur l'accueil, ordinateur et téléphone.

### Progression (gardée dans le navigateur)

- `localStorage` : `<app>-progression` = `{ derniere, pages: { <page>: { fait, note } } }` et `<app>-exercices` = `{ <id>: { pts, max } }`.
- Cours terminé = dernière étape atteinte (`fait`). Série terminée = note sur 20 ; **on garde la meilleure**.
- Toujours dans un `try/catch` : l'application fonctionne si le stockage est indisponible.
- La progression **informe** (✓, `n/m`, notes) et n'interdit rien.
- **Toute nouvelle clé `localStorage` d'une application commence par `<dossier>-`** (`dossier` : sa valeur dans `APPS` du portail, qui est aussi l'`id` de `SOM.init`) : sinon elle n'est pas enregistrée dans le fichier de progression. La valeur est du JSON.

### Enregistrer et reprendre la progression (portail)

Code : `assets/progression.js` et `assets/progression.css`, chargés **par le portail seulement** (aucun bouton dans les applications). Sans compte, sans serveur, sans service extérieur.

- **Enregistrer** : le bouton « Enregistrer ma progression » du bandeau du portail ouvre une fenêtre (ce qui va se passer, ce qui sera enregistré, « Où vas-tu reprendre ton travail ? »), puis télécharge `progression-physique-chimie-AAAA-MM-JJ.html` et affiche la marche à suivre adaptée à l'appareil actuel et à l'appareil choisi.
- **Le fichier** : page HTML autonome (styles en ligne, aucune ressource extérieure) avec les données dans `<script type="application/json" id="progression">`, un vrai lien « Reprendre ma progression » et un script qui l'ouvre aussitôt : `…/index.html#reprise=<données>` (`{ v: 1, date, donnees }` en JSON, UTF-8, base64url). Le passage par l'adresse est obligatoire : un fichier ouvert depuis l'ordinateur n'a pas accès au stockage du site.
- **Reprendre** : au chargement (ou sur `hashchange`), le portail lit `#reprise=`, vérifie tout (taille, version, clés autorisées, forme de chaque valeur), **ajoute** la progression à celle du navigateur, retire l'ancre de l'adresse et affiche le résultat. Tout ou rien : en cas d'erreur, rien n'est modifié. Reprise de secours : « Reprendre depuis un fichier » (choix du fichier `.html`).
- **Clés enregistrées** : celles qui commencent par `<dossier>-` pour un dossier de `APPS` (préfixe le plus long : `equations-en-physique-avec-aide-…` n'appartient pas à `equations-en-physique`), plus `equamath_v2` (Équations du 1er degré) et `revisions-reglages` (réglage des flashcards, rattaché à aucune application : il n'apparaît pas dans la liste des applications de la fenêtre). Les autres clés de l'origine (autres dépôts) ne sont ni enregistrées ni reprises.
- **Fusion : on garde toujours le meilleur**, ouvrir un vieux fichier n'écrase jamais une progression plus récente, rouvrir le même fichier ne change plus rien :

| Donnée | Règle |
|---|---|
| `pages[<page>].fait` | vrai si vrai d'un côté ou de l'autre |
| `pages[<page>].note` | la plus haute |
| `derniere` | celle du navigateur si elle existe, sinon celle du fichier |
| `<dossier>-exercices[<id>]` | le meilleur résultat (`pts / max` le plus haut) |
| `combustions-exercices-faits`, `principe-dynamique-atelier`, `bilan-forces-atelier` | réunion, sans doublon |
| `equamath_v2` | `results` : l'entrée au meilleur `bestScore`, `attempts` le plus grand ; `xp` le plus grand ; `showKb` du navigateur |
| `<dossier>-flashcards` | `ajouts` : réunion (date la plus ancienne) ; chaque carte : l'état **revu le plus récemment** (`v` le plus grand ; à égalité, `n` le plus grand ; une carte jamais revue perd contre une carte revue) ; une carte présente d'un seul côté est copiée |
| `fractions-college-suivi`, `equations-college-suivi`, `equations-physique-mobile-suivi`, `calcul-numerique-suivi` (suivi des compétences) | réunion des questions de chaque compétence et des notes, sans doublon (même date) ; les 30 dernières questions par compétence, les 100 dernières notes |
| `<dossier>-succes` (succès, `assets/succes.js`) | compteurs : le plus grand ; jours et ensembles : réunion ; niveaux obtenus : d'un côté ou de l'autre (date la plus ancienne) |
| `revisions-reglages` | celui du navigateur (copié s'il est absent) |
| autre clé `<dossier>-…` | copiée si absente du navigateur, sinon celle du navigateur est gardée |

- Une nouvelle forme de donnée (autre que `-progression`, `-exercices`, `-flashcards` et `-succes`) est donc copiée telle quelle seulement si le navigateur ne l'a pas encore : pour la fusionner finement, ajoute son type dans `nettoyer`, `significatif` et `fusionner` de `assets/progression.js`.

## 6. Pédagogie

### Déroulé d'un cours

**Notion → exemple → l'élève fait des exemples semblables → notion suivante.**

1. Une notion courte, la règle dans un encadré `.cle`.
2. Un exemple traité (`.cours-exemple`).
3. Un bloc **« À toi »** (`c.aToi` du moteur commun, `CIN.aToi` dans Cinématique) : une suite de petites questions du **même type que l'exemple**, de difficulté progressive, sans points. Il faut les réussir (ou afficher la réponse) pour que « Continuer → » apparaisse.
4. Étape suivante. Le cours se termine par « À retenir ».

Variantes de l'exemple trouvé par l'élève : quand l'exemple est donné sous forme de questions à résoudre, la réponse affichée est suivie de **« Bilan : … »** (ce qu'il doit recopier dans son cahier).

### Bouton « Afficher tout le cours »

- Dans l'en-tête du **premier « À toi »**, près de la première question de chaque cours.
- Affiche d'un coup toutes les étapes **sans avoir à répondre**. La position dans la page ne bouge pas (le bouton reste à sa place à l'écran).
- Les réponses ne sont pas affichées mais l'élève peut répondre (« Valider ») ou afficher directement la réponse (« Afficher la réponse » est disponible tout de suite).
- Le bouton devient « Tout le cours est affiché » (désactivé). L'état reste vrai : les étapes suivantes s'affichent dépliées. Toute question ou « À toi » d'un cours s'enregistre pour être dépliable.
- Le moteur commun place ce bouton tout seul dans le premier « À toi » du cours.

### Questions et retours à l'élève

- Une question est découpée en **parties successives** ; une partie réussie fait apparaître la suivante.
- **Points** : 2 si tout est juste du premier coup, 1 si juste après au moins une erreur, 0 si la réponse a été affichée. Série : 10 questions, note sur 20.
- **Retour d'erreur** : encadré `callout-danger` « **Ce n'est pas ça.** » suivi d'un **diagnostic ciblé** de l'erreur typique (coordonnées inversées, mauvais signe, constante non dérivée…), jamais un simple « Faux ». Fournir `indice` / `indices[choix]` / `diag(valeur)` pour chaque partie. Après 2 erreurs : « Corrige ta réponse, ou affiche la réponse (0 point pour cette question). »
- **Retour de réussite** : « Juste ! » (premier coup) ou « C'est juste. » (après erreur), encadré `callout-success`, avec la `solution` expliquée. Réponse affichée : encadré `callout` « Réponse » (« Correction » dans les exercices).
- **Sortie toujours possible** : bouton « Afficher la réponse » (`btn-small`) dans les séries ; dans les cours il n'apparaît qu'après une erreur (ou si tout le cours est affiché) ; dans les exercices « Voir la correction » est toujours là.
- Les **mauvais choix** d'un QCM sont des erreurs classiques d'élève, pas des réponses absurdes.
- **Aléatoire** : refaire une série donne d'autres valeurs. Les énoncés sont choisis pour que la réponse se lise ou se calcule proprement.
- Message d'erreur de format (« Écris un nombre (avec une virgule si besoin). ») sans compter d'erreur.
- Écran de fin et bilans d'exercice : encourageants et factuels, jamais culpabilisants.

### Manipulation directe (tracés dans un repère)

- Mode **mixte** : on glisse la pointe du vecteur depuis son point de départ, et des **boutons fléchés** (↑ ← ↓ →) l'ajustent d'un carreau (indispensable au doigt).
- **Pas de loupe** sur tactile.
- La **valeur représentée** par le vecteur en cours de tracé s'affiche en direct (`valeur: { k, unite, dec }`).
- Les vecteurs tracés s'arrêtent sur une **graduation** de la grille, jamais sur un point de la trajectoire ; un vecteur ne relie jamais deux points de la trajectoire.
- Les données sont choisies pour tomber sur des valeurs lisibles sur le quadrillage.

### Fiches et exercices

- Chaque cours a sa **fiche** : définitions, formules, graphiques importants (§4).
- Les exercices reprennent ceux du support papier, **avec la même numérotation**, en les guidant par parties.

## 7. Écriture scientifique et typographie

- Français partout. Nombres avec **virgule décimale**, espace insécable pour les milliers (`CIN.fmt`). Moins typographique `−` (U+2212), pas le tiret `-`. Lecture des saisies : accepter `,` ou `.`, `-` ou `−`, espaces (`CIN.lire`).
- **Espaces insécables** : espace insécable (U+00A0) avant `:` `;` `?` `!` et à l'intérieur des guillemets `« »`, dans tous les textes affichés, y compris ceux produits par JavaScript (messages d'erreur, corrections, `aria-label`, textes SVG). Espace insécable aussi **de part et d'autre de `=` et de `/`** (`v = d / t`, `CH₃COOH / CH₃COO⁻`) : jamais de retour à la ligne autour de ces signes ; seules les écritures compactes lues par l'éditeur d'équations (`EQ.lire`, jamais affichées telles quelles) gardent des espaces ordinaires. Dans une chaîne JavaScript, écrire le caractère U+00A0 lui-même (`&nbsp;` ne marche que dans du HTML). Règle valable dans toutes les applications, quel que soit le niveau. Outils : `python3 docs/outils/typo.py --corriger DOSSIER` corrige les sources (textes HTML et chaînes JS seulement, jamais le code : `a ? b : c` reste intact) ; `node docs/outils/verif-typo.js DOSSIER` contrôle les pages rendues, et sa constante `SURVEILLANCE` s'injecte dans les tests Playwright pour contrôler aussi les messages qui n'apparaissent qu'après une réponse.
- Écriture scientifique : `2,3 × 10<sup>5</sup>` (`CIN.sci`). Unités : `m·s<sup>−1</sup>`, `m·s<sup>−2</sup>`. Indices avec `<sub>`.
- **Vecteurs** : nom surmonté d'une flèche, jamais de gras seul : `VEC.nomHTML('v')` (`.vec-nom`), indice hors de la flèche (`u⃗ₜ`). **Coordonnées en colonne** entre parenthèses : `VEC.colHTML(a, b)` (`.vcol`). Écriture a i⃗ + b j⃗ : `VEC.ijHTML`.
- Fractions `CIN.fr`, dérivées `CIN.dd('v')` (`dv/dt`), racines `.racine`, systèmes avec accolade `CIN.sys(...)`.
- **Traits de fraction** : le trait a toujours la longueur du plus long des deux termes (numérateur ou dénominateur), jamais celle du seul numérateur. Fraction en colonne avec `align-items: stretch` et `text-align: center` (le trait est alors le bord bas du numérateur étiré, ou un élément de largeur 100 %) ; vérifier sur un dénominateur plus long que le numérateur (q E / 2m (v₀ cos α)²). Règle valable dans toutes les nouvelles applications.
- **Racines carrées** : toujours avec une fonction `rac(x)` qui dessine le signe √ en SVG étiré à la hauteur du contenu et **relié à la barre** posée sur le contenu, sans espace entre le signe et la barre (modèle : `EC.rac` de `energie-cinetique/modules/ec.js` et ses styles `.racine`, `.racine-signe`, `.racine-sous`, `.racine-lu` de `ec.css`). Jamais de « √(…) » écrit en texte, ni de caractère √ suivi d'un `border-top` (il laisse un espace entre le signe et la barre) ; dans un texte SVG, où `rac` n'est pas utilisable, éviter la formule. Règle valable dans toutes les nouvelles applications, quel que soit le niveau.
- **Démonstrations, exemples et résolutions d'équations : une étape par ligne.** Toute démonstration de cours (encadrés gris), tout exemple traité et toute correction s'écrit avec des retours à la ligne pour se lire d'un coup d'œil : un calcul, une étape ou une justification par ligne (décompte d'atomes et de charges, application numérique, conclusion), jamais un paragraphe qui enchaîne calculs et explications. Dès que l'on enchaîne des égalités ou que l'on isole une grandeur, on écrit ligne par ligne, jamais en une seule ligne avec des « ⟺ » à la suite : la relation de départ sur la première ligne ; chaque transformation sur sa propre ligne, commençant par « ⟺ » (ou « = » pour une suite de calcul, « ≈ » pour un arrondi), décalée vers la droite ; l'application numérique et le résultat (en `.c`) sur des lignes à part ; les remarques (« avec v<sub>A</sub> = 0 : », « donc ») sur une ligne de commentaire plus discrète (couleur `--ink-2`, plus petite). Caractères assez grands (≈ 1,1 rem), bon interligne, fond distinct du bloc qui l'entoure (`--sheet` dans un `.cours-bloc`, `--paper` dans un exemple ou une correction), filet à gauche ; une égalité ne se coupe pas (`white-space: nowrap`, le bloc défile horizontalement sur téléphone s'il le faut). Modèle : `ET.demo(lignes)` de `energie-travail/modules/et.js` et la classe `.et-demo` de `et.css`. Une seule égalité courte (formule = application numérique = résultat) peut rester sur une ligne `.crs-calc`. Règle valable dans toutes les nouvelles applications, quel que soit le niveau.
- Ne jamais insérer de `${…}` dans du HTML « statique » : seuls les gabarits JavaScript (backticks) les évaluent.
- Saisie d'un nombre : champ `.crs-champ` (moteur commun ; `.ph-champ` dans Cinématique et dans les séries de Transformations acide-base) + bouton **±** (le clavier numérique des téléphones n'a pas toujours de « − »), `inputmode="decimal"`, `autocomplete="off"`, `spellcheck="false"`. Tolérance relative par défaut 0,5 % (ou absolue `tol`). L'unité est dans l'étiquette du champ ; préciser le nombre de chiffres significatifs attendu.
- **Flèches dessinées** (SVG, canvas : flèche courbe d'un mécanisme, flèche d'une démonstration, flèche de la méthode 1, sens de rotation…) : la **pointe est alignée avec le trait**, c'est-à-dire avec sa fin **visible**. Elle est symétrique de part et d'autre de la direction prise entre l'extrémité et le point du trait situé à une longueur de pointe en arrière (corde de la fin de la courbe, trouvée en reculant le long de la courbe). La seule tangente au point d'arrivée ne suffit pas : quand la courbe tourne encore sur la longueur de la pointe (Bézier dont le dernier point de contrôle est proche, petit cercle), la pointe paraît alors de travers. On calcule la pointe à partir de cette direction (triangle plein ou deux branches de même longueur, à ±25° environ ; garder le style de pointe déjà utilisé dans l'application), jamais avec des coordonnées ou un angle fixes qui ne suivent pas la courbe, et jamais avec un `marker` SVG au bout d'une courbe serrée (il suit la tangente). Un trait ondulé (photon, rayonnement) s'amortit sur sa fin pour arriver dans l'axe de la pointe. Modèle : `TAB.flecheCourbe(points, o)` de `transformations-acide-base/modules/tab.js` (utilisée par `lewis.js` et `proton.js`). Règle valable dans toutes les applications, quel que soit le niveau.
- **Icône calculatrice** : à côté d'un champ dont la valeur se **calcule à la calculatrice** (résultat pas évident de tête : 1 / T, quotient ou produit de nombres décimaux, racine, logarithme…), placer après l'unité l'icône `<span class="calc-icone" role="img" aria-label="À calculer à la calculatrice" title="À calculer à la calculatrice"></span>` (classe de `assets/theme.css`, couleur `--ink-2`). Pas d'icône pour une valeur qui se lit, se recopie, se compte ou se calcule de tête (conversion par une puissance de 10, différence de deux graduations, 8 × 0,5…). Règle valable dans toutes les applications, quel que soit le niveau. Quand la valeur s'obtient avec les **fonctions statistiques** de la calculatrice (moyenne et écart-type d'une série à taper), l'icône est différente : `stat-icone` (calculatrice et petit histogramme, `inc.css`, option `stat: true` d'une partie `nombre` d'`inc.js`), et la première question de l'exercice ou de la série qui en a besoin l'écrit aussi en toutes lettres : « Utilise les fonctions statistiques de ta calculatrice. »

## 8. Tactile, smartphone, souris

- Largeur de référence de test : **390 px** (téléphone) et **1280 px** (ordinateur). Aucun défilement horizontal de la page : formules, tableaux et figures qui dépassent défilent dans leur propre conteneur (`overflow-x: auto`).
- `touch-action: manipulation` et `-webkit-tap-highlight-color: transparent` sur les boutons ; `touch-action: none` seulement sur les poignées à faire glisser ; `touch-action: pan-y` sur les graphiques pour ne pas bloquer le défilement.
- Cibles tactiles larges : boutons de choix 46 px de haut au moins, flèches de tracé 58 × 50 px, bouton ± 38 × 42 px (32 × 38 px dans les champs « petit » et les exposants, même sur téléphone), « ← Liste des exercices » 46 px de haut (`min-height: 46px; margin: -8px 0`).
- Taille de police des champs de saisie **≥ 16 px** (sinon iOS zoome à la mise au point).
- Après un appui sur ±, **ne pas donner le focus au champ sur téléphone** (le clavier masquerait la question) ; sur ordinateur oui (`matchMedia('(hover: hover)')`).
- Quand une saisie est faite avec des boutons à l'écran (écriture `a i⃗ + b j⃗`), pas de champ texte : le clavier du téléphone ne s'ouvre pas.
- Protection contre le **double appui** : après « Continuer » ou « Question suivante », `pointer-events: none` pendant ~350 ms sur la zone.
- Après une réponse, `scrollIntoView({ block: 'nearest', behavior: 'smooth' })` pour amener la partie suivante, sans sauter dans la page.
- **Jamais remonter pour répondre** : après une validation, la question (ou la partie) suivante doit être visible **sans avoir à faire défiler la page vers le haut**. Si elle se trouve plus haut dans la page (colonne voisine, panneau guidé au-dessus d'un long outil…), la page défile automatiquement pour l'amener à l'écran, sous le bandeau du sommaire. Règle valable dans toutes les applications, quel que soit le niveau.
- SVG des repères et des courbes : `max-width: 100%`, recalcul à la largeur disponible pour garder graduations lisibles ; sur téléphone le repère prend aussi la marge intérieure de la carte.

## 9. Accessibilité

- Liens et boutons réels (`<a>`, `<button type="button">`), `aria-label` sur les boutons-icônes et les champs, `aria-current="page"` sur la page en cours dans le sommaire, `aria-expanded` / `aria-controls` sur les lignes dépliables, `role="img"` + `aria-label` sur les figures SVG.
- Focus visible : `outline: 2px solid var(--accent); outline-offset: 2px` sur tous les éléments de navigation.
- Jamais d'information portée par la seule couleur : juste / faux accompagnés d'un texte (« Juste ! », « Ce n'est pas ça. ») et d'un symbole (✓).
- Contraste : texte inactif en `--ink-2` au minimum sur les fonds colorés (pas `--ink-3`).
- `prefers-reduced-motion` respecté.

## 10. Vérifications avant de livrer

Avec Playwright / Chromium (déjà installé, ne pas relancer `playwright install`), à **1280 px** et **390 px** (émulation tactile comprise) :

1. Parcourir **chaque cours** en répondant juste, puis en faisant des erreurs volontaires (diagnostics affichés, « Afficher la réponse » après erreur).
2. Parcourir **chaque série** (10 questions, note sur 20) et **chaque exercice**.
3. Mode « Afficher tout le cours » : tout se déplie, la position du bouton ne bouge pas, les réponses ne sont pas affichées.
4. Aucune erreur dans la console, aucun défilement horizontal de la page.
   Après chaque validation, la question suivante est visible sans remonter dans la page ; chaque champ dont la valeur se calcule à la calculatrice porte l'icône calculatrice (§7).
   Typographie : `python3 docs/outils/typo.py DOSSIER` ne signale rien, (ajouter `--egal`, aussi pour `verif-typo.js`, pour contrôler les espaces autour de `=` et `/`) et aucune espace insécable ne manque dans les textes affichés pendant les parcours (`SURVEILLANCE` de `docs/outils/verif-typo.js`, §7).
5. Navigation : la page en cours est encadrée dans le sommaire, déplier un autre module ne change pas de page, chaque lien du sommaire mène à la bonne page, ancres de fiche, sommaire du téléphone (ouverture, fermeture, voile), bouton Reprendre, ✓ et notes (profil persistant), lien vers le portail.
6. Tous les liens internes pointent vers des pages existantes. Les liens vers une autre application s'ouvrent dans une nouvelle fenêtre.
   Fiches imprimées : **chaque fiche nouvelle ou modifiée** est imprimée en PDF (`page.pdf({ preferCSSPageSize: true })`) et les pages sont **regardées** : pas de bandeau ni de bouton, rien de caché ni de coupé, pas de page presque vide (§4, « Fiche récapitulative »).
7. Tracés de vecteurs : glisser à la souris, au doigt (CDP), flèches ; valeur affichée en direct.
8. Longueur : aucun cours ne dépasse la longueur de référence (§4, « Longueur d'un cours ») ; sinon, des sous-modules.
9. Portail : `python3 docs/outils/index-recherche.py --verifier` dit l'index de recherche à jour (sinon relancer le script sans `--verifier`) ; sur le portail, une recherche sur le titre d'un module de l'application et la pastille Manipuler (si elle a des simulateurs, animations ou ateliers) le trouvent.

Limite connue : Safari iOS n'est pas testable dans cet environnement ; le dire explicitement dans le compte rendu.

### Audit de fin de développement (obligatoire)

À la fin de **chaque développement** (nouvelle application, module ajouté, modification d'une application), quand tout est codé, auditer en profondeur **toutes les pages créées ou modifiées**, une par une, sans attendre qu'on le demande :

- faire les vérifications 1 à 9 ci-dessus **et** les contrôles de l'étape « 1. Auditer » de [audit/METHODE.md](audit/METHODE.md) (exactitude scientifique, réponse fausse acceptée ou juste refusée, tolérances, diagnostics, chiffres significatifs, notions manquantes…) ;
- plusieurs tirages de chaque série (questions en double, valeurs aberrantes, noms qui se chevauchent sur les figures), largeurs de 320 à 1920 px et téléphone en paysage, stockage du navigateur refusé ;
- **regarder** des captures de chaque page, à 1280 px et 390 px ;
- code partagé modifié (`assets/`, moteur chargé par une autre application) : tester aussi les applications qui l'utilisent.

**Corriger directement** tout ce qui est trouvé, puis refaire les contrôles touchés par les corrections, jusqu'à ce qu'il ne reste rien. Pas de validation à demander, pas de rapport ni de liste des défauts dans un fichier, pas d'étape dans `docs/audit/suivi.js` : cette procédure-là est réservée aux audits demandés par l'enseignant (`docs/audit/METHODE.md`).

## 11. Mettre une application existante à la charte

À faire dans cet ordre, application par application, sans toucher au contenu scientifique ni perdre de fonctionnalité :

1. **Navigation** : retirer l'ancien menu burger ; charger `assets/sommaire.css` et `assets/sommaire.js`, déclarer le `PLAN`, appeler `SOM.menu(cle)` dans chaque page et `SOM.accueil(zone)` sur l'accueil (§5).
2. **Accueil** : en-tête illustré `app-hero` conservé, liste des modules en lignes dépliables, « Reprendre », compteurs et notes (§4, §5).
3. **Découpage** : chaque module → une page de cours, une série de questions notée sur 20, une fiche récapitulative ; un cours trop long est découpé en sous-modules de cours (§4, « Longueur d'un cours »).
4. **Cours** : réécrire avec le moteur commun `assets/cours.js` en étapes notion → exemple → « À toi », bouton « Afficher tout le cours » (§4, §6). Les outils interactifs existants deviennent l'exemple ou des items `perso` d'« À toi ». Un cours mélangé à une série (cours dans l'intro de la série) passe sur sa propre page `module_N_cours.html`.
5. **Style** : cartes `er-card`, boutons en pilule encre, encarts `.cle` / `callout-*`, badges ; supprimer les couleurs en dur et les classes de couleur Tailwind (le thème les neutralise, mais ne pas en ajouter).
6. **Saisies** : ± pour les nombres, ≥ 16 px, cibles tactiles larges, retours d'erreur diagnostiqués (§6, §7, §8).
7. **Progression** : `localStorage` en `try/catch`, meilleure note conservée.
8. Passer la liste de §10, puis mettre à jour la description et les étiquettes (`dom`, `niv`) de l'application dans `index.html` du portail si elles ont changé.

## 12. Fichiers de référence

| Sujet | Où regarder |
|---|---|
| Variables, boutons, encarts, bandeau, en-tête illustré | `assets/theme.css` |
| Cartes, écrans de fin, confettis | `equilibrer-reactions/modules/er.css` |
| Sommaire, accueil en lignes, progression, fiches (module commun `SOM`) | `assets/sommaire.js`, `assets/sommaire.css` |
| Enregistrer / reprendre la progression | `assets/progression.js` (+ `assets/progression.css`) |
| Exemple de `PLAN` (pages séparées / une seule page) | `transformations-acide-base/modules/tab.js` / `puissances-10/index.html` |
| Cours par étapes, « À toi », « Afficher tout le cours » (moteur commun `COURS`) | `assets/cours.js`, `assets/cours.css` |
| Exemple de cours avec le moteur commun (pages séparées / une seule page / outils `perso`) | `combustions/modules/module_3_cours.html` / `puissances-10/index.html` / `equilibrer-reactions/modules/module_2.html` |
| Questions, graphiques, exercices | `cinematique/modules/cin.css` |
| Moteur de questions, séries | `cinematique/modules/cin.js` |
| Page des exercices d'une feuille : liste, exercice découpé en parties, reprise à la question où l'élève s'est arrêté (moteur commun `FEUILLE`) | `assets/exercices-feuille.js` ; exemple : `champ-uniforme/modules/module_6.html` |
| Corrections : une étape de calcul par ligne, découpage automatique des suites d'égalités (`CALCUL_LIGNES`) | `assets/calcul-lignes.js`, à charger après `sommaire.js` ; exemple : `transformations-acide-base/modules/` |
| Repère et tracé de vecteurs, écritures vectorielles | `cinematique/modules/vecteurs.js` |
| Figures SVG | `cinematique/modules/figures.js` |
| Exercices (format des données) | `cinematique/modules/exercices.js`, `module_6.html` |
| Exemple de cours, de série, de fiche | `module_1_cours.html`, `module_1_questions.html`, `fiche_1.html` |
| Accueil de l'application | `cinematique/index.html` |
| Dessins d'en-tête | `assets/hero.js` |
| Molécules organiques (moteur partagé `ORGA`) : modèle, nomenclature, rendu des trois écritures, éditeur (glisser), conversion, outils (entourer, nommer avec aides, dessiner à partir du nom), bulles d'aide ⓘ | `assets/orga.js`, `assets/orga-dessin.js`, `assets/orga.css` ; maquettes `docs/orga/maquettes/` ; application de référence `nomenclature/` |
| Portail (liste des applications, tri par domaine, niveau et type, recherche) | `index.html` (racine) : `DOMAINES`, `NIVEAUX`, `APPS` (avec `mots`), `TYPES`, `IDEES` |
| Progressions du portail (chapitres de chaque niveau, simulateurs liés) | `index.html` (racine) : `PROGRESSIONS`, `SIMULATEURS` |
| Index de recherche du portail (modules et pages de toutes les applications, type de chaque page) | `assets/recherche-index.js`, généré par `docs/outils/index-recherche.py` (règles de type et `EXCEPTIONS`) |
| Maquette validée de la recherche et des pastilles de type | `docs/maquettes/recherche-et-types.html` |
| Avancement x/y de chaque application sur le portail | `assets/avancement.js` : `AVANCEMENT` |
| Application installable sur téléphone et hors ligne (PWA, quatre applications : Fractions, Équations du 1er degré, Équations en physique (smartphone) et Calcul numérique, sur le modèle du dépôt `orthographe`) ; copie de secours de la progression dans l'application | `fractions-college/manifest.webmanifest`, `fractions-college/sw.js` (cache d'abord, mise à jour pour le lancement suivant), `fractions-college/modules/sauvegarde.js`, `fractions-college/icones/` (de même dans `equations-college/`) ; options `coches`, `liensDirects` et `mobile` de `SOM.init` (`assets/sommaire.js`) ; tout le savoir-faire : `docs/applications-mobiles.md` |
| Succès (bronze, argent, or, platine) : moteur commun (objet `SUC`), carte « Mes succès », bloc « Nouveaux succès » ; exemple de déclaration | `assets/succes.js`, `assets/succes.css` ; `modules/mes-succes.js` de `equations-college/`, `fractions-college/`, `equations-physique-mobile/` et `calcul-numerique/` ; `docs/applications-mobiles.md` §12 |
| Flashcards : moteur, planning, séances, page Révisions, page Flashcards, intégrations (objet `REV`) | `assets/revisions.js`, `assets/revisions.css`, `revisions.html` |
| Flashcards d'une application (exemple) | `changements-etat/modules/flashcards.js`, `changements-etat/modules/flashcards.html` |
| Écrire les flashcards d'une application ; outil de relecture de l'enseignant | `docs/flashcards/prompt-generation.md` ; `docs/flashcards/relecture/` |
| Maquettes validées des flashcards | `docs/flashcards/maquettes/` |

## 13. Flashcards (révisions espacées)

### Principe

Une application peut proposer des **flashcards** : une question au recto, la réponse au verso. L'élève les range dans une **boîte de révision à 7 cases**, comme une boîte de fiches bristol : une carte sue avance d'une case et revient plus tard, une carte ratée recule d'une case et revient plus vite (révisions espacées). Le vocabulaire est celui de la boîte en papier (cases, intercalaires, « à revoir dans 4 j ») pour que l'élève puisse faire la même chose avec des cartes en papier ; « Imprimer les cartes » les donne au format bristol. Les flashcards ne comptent pas dans l'avancement (`n/m`, x/y).

- **Paquet** : les cartes d'un cours (le module, ou chaque sous-module de cours), avec ses **prérequis** `apres` (pages du `PLAN` à avoir faites). L'élève l'ajoute d'un clic : **première révision le lendemain**. Avant le cours : « Disponible après : Cours … » et un lien « Ajouter quand même » (rien n'est interdit).
- **Sens** : une carte à deux faces (définition, formule) est révisée une fois dans un sens, la fois suivante dans l'autre.
- **Séance** : les cartes dues ; **révision libre** (« Tout réviser », « Les réviser maintenant ») : mêmes écrans, la boîte ne change pas.

### Planning

| Règle | Détail |
|---|---|
| Cases | 1, 2, 4, 7, 14, 30 et 60 jours ; après la 7ᵉ case, la carte est **sue** (sortie du planning, encore visible et révisable en révision libre) |
| « Je savais » | case + 1 ; « Je ne savais pas » : case − 1 (jamais sous la case 1) |
| Délai | compté **du jour de la révision** : prochaine révision = aujourd'hui + délai de la nouvelle case |
| Carte ratée en séance | elle revient à la fin de la séance jusqu'à « Je savais » ; sa case ne change qu'à la **première** réponse |
| Dates | jours civils **locaux** `AAAA-MM-JJ` (jamais `toISOString()`, en UTC) |
| Choix des cartes | les cartes dues, par case croissante puis retard décroissant ; **20 par séance** par défaut (10, 20, 30 ou sans limite, réglable sur la page Révisions et pendant la séance) ; puis mélangées, sans deux cartes de la même application d'affilée quand c'est possible ; « Continuer » propose les suivantes |
| Durée affichée | 30 s par carte, arrondie à la minute supérieure |

Réponse : deux boutons « ✗ Je ne savais pas » / « ✓ Je savais », avec la conséquence écrite dessous. Ordinateur : Espace (voir la réponse), → (je savais), ← (je ne savais pas). Téléphone : toucher la carte la retourne, la glisser à droite = je savais, à gauche = je ne savais pas.

### Fichiers

| Fichier | Rôle |
|---|---|
| `assets/revisions.js`, `assets/revisions.css` | moteur commun (objet `REV`, classes `rev-`) : planning, état, séance, page Révisions, page Flashcards, impression, minuteur, intégrations |
| `assets/anki.js` | export vers Anki (objet `ANKI`), chargé au premier clic sur « Exporter les cartes sous Anki » : fichier `.apkg` (collection au schéma 11, lisible par toutes les versions d'Anki) avec toutes les cartes de l'application, une note par carte (une carte Anki par sens), paquet `Physique-Chimie::<titre de l'application>`, figures SVG en fichiers joints, cartes nouvelles ; l'`id` de la carte donne l'identifiant de la note (réimporter met à jour, sans doublon) |
| `revisions.html` (racine) | page Révisions ; écrans par ancre : `#reviser` (toutes applications), `#reviser-<dossier>`, `#libre-<dossier>`, `#libre-<dossier>-<paquet>` |
| `<dossier>/modules/flashcards.js` | les cartes : `REV.paquets(info, paquets)` (format en tête de `assets/revisions.js`), chargé par une balise `<script>` |
| `<dossier>/modules/flashcards.html` | page Flashcards de l'application : gabarit commun (`SOM.menu('flashcards')` puis `REV.pageApplication(zone)`) ; `#imprimer` : impression A4 recto verso, 8 cartes par feuille |
| `docs/flashcards/` | prompts (mise en œuvre, génération des cartes), maquettes validées, outil de relecture de l'enseignant |

Contenu d'une carte : HTML écrit selon §7 ; classes `rev-formule`, `rev-unites`, `rev-fig`, `rev-tab` ; texte de la question dans un `<p>` ; `outils: ['crayon', 'calculatrice']` (carte ou face) quand il faut écrire ou calculer pour répondre : leurs icônes seules au recto (écran, impression, Anki) ; figures en **SVG autonome** (attributs de présentation, aucune classe d'une application : la page Révisions ne charge pas les moteurs des applications). L'`id` d'une carte est unique dans le dépôt et ne change jamais (l'avancement de l'élève y est attaché).

### Clés `localStorage`

- `<dossier>-flashcards` = `{ ajouts: { <paquet>: date }, cartes: { <id>: { c, d, s, v, n, ok } } }` : `c` case (1 à 7, 8 : sue), `d` prochaine révision (absente si sue), `s` face de la prochaine révision, `v` dernière révision, `n` nombre de révisions, `ok` nombre de « Je savais ». Enregistrée avec la progression (§5).
- `revisions-reglages` = `{ parSeance: 10 | 20 | 30 | 0 }` : commun à toutes les applications.
- Toujours dans un `try/catch` : sans stockage, tout s'affiche et marche pour la page en cours, un message discret le signale.

### Points d'entrée

- **Portail** : pilule « Révisions » dans le bandeau (nombre de cartes dues) ; carte noire « N flashcards à réviser aujourd'hui » au-dessus de la barre de tri, seulement s'il y en a.
- **Accueil de l'application** : bloc « Flashcards du chapitre » sous « Reprendre », bouton « Flashcards » dans chaque module déplié (« + Ajouter les N flashcards » quand ses cours sont faits : l'ajout se fait sans changer de page), ligne « ⧉ Flashcards » en bas de la liste.
- **Sommaire** : entrée « ⧉ Flashcards » en bas de l'arbre, comme un module sans numéro.
- **Fin du cours** : dans la carte « À retenir », « Ajouter les N cartes à mes révisions », puis « Les réviser maintenant » (moteur commun : `assets/cours.js` ; moteur propre : appeler `REV.finCours(carte, cle)`).
- **Page Flashcards** : boîte du chapitre, « Réviser », « Tout réviser (sans changer mon planning) », « Imprimer les cartes », « Exporter les cartes sous Anki », les cartes cours par cours avec leur case et leur date, et à droite de leur titre « Ajouter toutes les cartes à mes révisions » (aligné à droite sur ordinateur).
- **Page Révisions** : aujourd'hui, réglage du nombre de cartes, boîte de toutes les applications, 7 prochains jours, applications, cartes prêtes à ajouter, méthodes (feuille blanche, révisions espacées, Pomodoro avec minuteur), boîte en papier (chaque case révisée à jours fixes : rien à écrire sur les cartes ; « Ma semaine de révision »).

### Règle pour une application avec des cartes

Elle déclare **`flashcards: true` dans `SOM.init`** et son dossier dans **`REV.APPLIS`** (`assets/revisions.js`, dans l'ordre du portail) ; `assets/sommaire.js` charge alors `assets/revisions.js` et les cartes sur l'accueil, la page Flashcards et les pages de module. Les cartes s'écrivent avec **`docs/flashcards/prompt-generation.md`** (deux validations par l'enseignant dans l'outil de relecture).
