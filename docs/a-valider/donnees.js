/* Fichier produit par docs/outils/audit/a-valider.py : ne pas le modifier à la main */
window.AVALIDER = {
 "date": "25/12/2026",
 "apps": [
  {
   "dossier": "commun",
   "titre": "Points communs à plusieurs applications",
   "groupe": "Points communs",
   "points": [
    {
     "id": "GE2-01",
     "t": "La bonne réponse en premier : les cas isolés",
     "type": "Pédagogie",
     "prio": "basse",
     "constat": "26 autres questions à trois choix ou plus commencent toujours par la bonne réponse, une à trois par application :<ul><li>cinematique : module_1_cours.html l. 99</li><li>cinetique-chimique : module_2b_cours.html l. 100</li><li>circuit-rc : module_1_cours.html l. 79</li><li>energie-cinetique : module_1_cours.html l. 144, 165 ; module_4a_cours.html l. 60</li><li>energie-nucleaire : module_1a_cours.html l. 58, 84</li><li>equilibre-piles : module_1_questions.html l. 92</li><li>incertitudes : etapes.js l. 106, 179 ; variantes.js l. 24</li><li>mecanique-fluides : module_3_questions.html l. 76, 81</li><li>mouvements-rotation : module_3a_cours.html l. 94, 148 ; module_4_cours.html l. 147</li><li>nomenclature-1re : module_2b_cours.html l. 69</li><li>nomenclature : module_2b_cours.html l. 77</li><li>oxydoreduction-spe : module_1_questions.html l. 130</li><li>principe-dynamique : module_3_questions.html l. 87</li><li>satellites-planetes : module_2a_cours.html l. 85</li><li>synthese-organique : module_1a_cours.html l. 111, 114 ; module_2_questions.html l. 46</li><li>transferts-thermiques : module_4_cours.html l. 142</li></ul>Les applications qui en ont quatre ou plus, et « Électrolyse », ont une proposition dans leur rapport.",
     "prop": "Même règle : mélange par défaut.",
     "fait": "Les 26 questions concernées sont mélangées : la bonne réponse n'est plus toujours en premier.",
     "ou": "Pages et lignes ci-dessus",
     "commit": "d2d41d6f",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "GE2-02",
     "t": "Boutons ± et « ← Liste des exercices » petits au doigt",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Sur un écran de 390 px, le bouton ± à côté des réponses mesure 28 × 38 px dans une trentaine de séries (26 × 34 px pour les exposants). La charte (§8) demande 38 × 42 px, ou 32 × 38 px dans les petits champs. « ← Liste des exercices » ne fait que 29 px de haut dans une quarantaine de pages.",
     "prop": "Remettre 32 px de large au bouton ±, et une zone tactile de 46 px de haut à « ← Liste des exercices » sans changer le texte. Les styles sont copiés dans chaque application : même modification partout.",
     "fait": "Bouton ± de 32 px de large et zone tactile de 46 px de haut pour « ← Liste des exercices », dans toutes les applications. Le texte ne change pas.",
     "ou": "Feuilles de style de chaque application (.ph-pm, .ph-retour-liste)",
     "commit": "859bcc5a",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "GE2-03",
     "t": "Figures : textes de moins de 7 px sur téléphone",
     "type": "Présentation",
     "prio": "basse",
     "constat": "À 390 px, des textes de figures sont trop petits pour être lus sans agrandir :<ul><li>règle graduée : chiffres de 3,5 à 4 px (« Lecture graphique », modules 1 à 3 et fiche 1), 4,1 px (« Période et fréquence », fiche 2), 5,3 px (« Puissance active », cours 3)</li><li>écran d'oscilloscope : 5,9 px (« Oscilloscope », « Période et fréquence » module 3)</li><li>banc optique : règle à 5,4 px (« Lentilles », simulation)</li><li>transformateur : 6,0 px (« Transport d'électricité », simulation)</li><li>tableau du module 8 de « Proportionnalité » : 6,1 px ; table de montage et schéma : 6,1 à 6,4 px (« Montage électrique »)</li><li>exercices : 6,6 px (« Changements d'état » circuit du dégivrage, « Cinématique » parachutiste), 6,8 px (« Lunette astronomique »)</li></ul>",
     "prop": "Commencer par la règle graduée : à cette taille, n'écrire qu'un chiffre sur deux ou sur cinq, en plus gros. Pour les autres, grossir le texte quand la figure est étroite.",
     "fait": "Règle graduée, écran d'oscilloscope, banc optique, transformateur, multimètre et graphiques : textes d'au moins 7 px sur téléphone.",
     "ou": "Figures citées ci-dessus",
     "commit": "811ab769",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat",
     "avant": "../audit2/commun/captures/03.jpg",
     "apres": "../audit2/commun/captures/03-apres.jpg"
    },
    {
     "id": "GE2-04",
     "t": "Espaces insécables oubliées autour de = et de :",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Contrôle des pages rendues sur les 85 applications : 79 sans défaut, 17 oublis dans les six autres.<ul><li>changements-etat : cours 5a, 5b, 5c et entraînement du module 5 (calculs, description du schéma des étapes)</li><li>refraction : module_1_manip et module_3b_manip (« n = 1,00 », « n = 1,33 » sur la figure)</li><li>spectre-signal : fiche_1 et module_1_simulation (« valeur moyenne = 1 V »)</li><li>oxydoreduction-STI2D : module_3b_cours ; titrage-ph : module_3c_titre ; equations-physique-mobile : découverte (« U ÷ U = 1 »)</li></ul>",
     "prop": "Ajouter les espaces insécables.",
     "fait": "Espaces insécables ajoutées dans les six applications.",
     "ou": "Pages citées ci-dessus",
     "commit": "bbcbb569 3037f986",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "GE2-08",
     "t": "Fiches imprimées : le haut des pages est caché",
     "type": "Présentation",
     "prio": "moyenne",
     "constat": "Aucune mise en page n'est prévue pour l'impression des fiches (seules les cartes de révision en ont une). Le bandeau du haut se répète sur chaque page A4 et cache ce qui se trouve dessous : fiche 3 de « Circuit RC », le haut du circuit a disparu. Les figures sont coupées entre deux pages et le bouton « Revoir le cours » s'imprime.",
     "prop": "Une feuille de style d'impression commune : pas de bandeau, de sommaire ni de boutons ; une figure ou une formule n'est jamais coupée.",
     "fait": "Ni bandeau, ni sommaire, ni boutons ; figures, formules et encadrés jamais coupés, dans toutes les applications (règles dans assets/theme.css). Retouche : la règle est écrite dans CLAUDE.md et dans la charte (§4 et §10), pour toute nouvelle application. Fiches de « Lunette astronomique » et d'« Images et couleurs » imprimées en PDF et regardées : boutons vers une autre application masqués, « |γ| < 1 » jamais coupé, figures réduites pour que la fiche 1 d'« Images et couleurs » tienne sur deux pages.",
     "ou": "assets/cours.css et assets/sommaire.css, pour les 228 fiches",
     "commit": "c576aefd dab72b2c",
     "choix": "modifier",
     "commentaire": "Ajouter la règle dans un fichier .md pour que ce soit fait dans chaque nouvelle application. Vérifier les applications lunette astronomique de TSpé qui a été modifiée depuis l'audit et celle de 1ère sur les lentilles qui a été développée après l'audit.",
     "serie": "audit2",
     "tour": "resultat",
     "avant": "../audit2/commun/captures/08.jpg",
     "apres": "../audit2/commun/captures/08-apres.jpg"
    },
    {
     "id": "GE2-10",
     "t": "Débordements à 360 px (petits téléphones Android)",
     "type": "Présentation",
     "prio": "basse",
     "constat": "La charte teste à 390 px, où tout tient avec la police du thème. À 360 px, largeur de nombreux Android, la page glisse de côté dans quatre pages :<ul><li>spectre-signal cours 3a et ondes-sonores cours 2 : « Nombre de périodes entre les curseurs » (13 px)</li><li>acides-bases cours 3b : bouton ⇄ de l'atelier (12 px)</li><li>titrage-ph module 4 : « Compatibilité de la mesure avec t<sub>ref</sub> », qui sort de son cadre (3 px)</li></ul>Sans connexion, la police de remplacement est plus large : les trois premières pages débordent dès 390 px (8 à 11 px) ; à 360 px, 28 à 41 px sur ces pages, et 7 à 18 px sur trois autres (accueils de « Lentilles » et « Réfraction », simulation 2 de « Titrages »).",
     "prop": "Laisser ces textes passer à la ligne.",
     "fait": "Plus aucun débordement à 360 px : les textes passent à la ligne.",
     "ou": "Pages ci-dessus",
     "commit": "2c01bf0a",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat",
     "avant": "../audit2/commun/captures/10.jpg",
     "apres": "../audit2/commun/captures/10-apres.jpg"
    },
    {
     "id": "GE2-11",
     "t": "Exercices « dans le même ordre » : pas toujours",
     "type": "Présentation",
     "prio": "basse",
     "constat": "L'introduction annonce le même ordre que la feuille, mais la page regroupe les exercices par thème : electrolyse module 5 (5 et 9 à la fin), lois-newton module 5 (12 avant 11), cinetique-chimique module 5 (8 et 9 après 3, 19 après 7).",
     "prop": "Écrire « avec la même numérotation » et retirer « dans le même ordre ».",
     "fait": "« avec la même numérotation » partout où la page regroupe les exercices par thème ; « dans le même ordre » est retiré.",
     "ou": "electrolyse, lois-newton et cinetique-chimique : module_5.html",
     "commit": "8fcbf9f2",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "GE2-12",
     "t": "Dernier chiffre différent entre la réponse et la correction",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Toutes ces réponses sont acceptées, mais les deux valeurs affichées ne concordent pas, ou l'égalité écrite est fausse au dernier chiffre :<ul><li>circuit-rc : cours 1, 1,35 affiché et « 1,3 W » corrigé (1,4 en arrondissant) ; module 4, 5,2 et 5</li><li>diffraction-interferences : 19,5 affiché, « 1,9 × 10<sup>−2</sup> m » dans le cours 1b et « 20 mm » dans la série 1</li><li>cinetique-chimique : cours 3b, 16,5 et 16 ; module 5, 5,3 et 5 ; 11,8 et 12</li><li>puissance-active module 4 : « 1 040 / 230 ≈ 4,50 A » (4,52) ; « 644 − 547 ≈ 96,6 » (97)</li><li>ondes-doppler série 2 : « 109,0 − 81,8 ≈ 27,3 dB » (27,2)</li></ul>",
     "prop": "Afficher la valeur de la correction, et garder un chiffre de plus dans les calculs intermédiaires. <b>Modifie des corrigés</b> : à reporter sur le papier.",
     "fait": "La case affiche la valeur de la correction, et les calculs intermédiaires ont un chiffre de plus. Contrôlé sur les cours, les séries et les feuilles d'exercices. Les corrections papier des chapitres 14 et 15 ne changent pas.",
     "ou": "Pages ci-dessus",
     "commit": "c23a3c95",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "GE2-13",
     "t": "Accueils : compteurs « 0/3 » peu contrastés",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Le compteur de chaque ligne du sommaire est écrit en gris clair (contraste de 2,9 pour 1 ; il faut 4,5 pour bien lire un petit texte). 58 accueils sont concernés, ainsi que quelques unités et titres de tableaux.",
     "prop": "Utiliser le gris plus foncé du thème pour ces textes.",
     "fait": "Compteurs, unités et titres de tableaux en gris plus foncé, dans toutes les applications concernées.",
     "ou": "assets : classe som-ligne-n (couleur --ink-3)",
     "commit": "9737b70c a585c9ff",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "GE2-14",
     "t": "Figures sans description pour un lecteur d'écran",
     "type": "Présentation",
     "prio": "basse",
     "constat": "La plupart des figures ont une description lue par les lecteurs d'écran. Elle manque dans spectres-etoiles (spectres dessinés), proportionnalite (modules 4, 7 et 9, fiche 3), lecture-graphique (modules 1 et 2, avec deux champs sans nom), puissance-active module 3, periode-frequence, ondes-doppler module 3 et banc-optique.",
     "prop": "Ajouter une courte description à chaque figure et un nom à chaque champ.",
     "fait": "Chaque figure signalée a une description et chaque champ a un nom, y compris dans les séries.",
     "ou": "Pages ci-dessus",
     "commit": "e113e1f8 3037f986",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "rappels-chimie",
   "titre": "Rappels de chimie",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "RC-05",
     "t": "Fiche 1 sur téléphone : la page déborde et la carte est illisible",
     "type": "Présentation",
     "prio": "haute",
     "constat": "À 390 px, le tableau « Toutes les formules » fait défiler toute la page de côté (779 px de large). Au-dessus, la carte est réduite à la largeur de l'écran : ses formules font 5,5 px et ses indices 3,7 px.",
     "prop": "Faire défiler le tableau dans son cadre. Sur téléphone, laisser la carte à une taille lisible dans un cadre qui défile, comme sur la page du module 1.",
     "fait": "Retouche : la carte est de nouveau entière à l'écran, comme avant l'audit. Le tableau des formules reste dans son cadre et défile dedans.",
     "ou": "fiche_1.html, rc.css",
     "page": "modules/fiche_1.html",
     "commit": "2e681034 bfc6ea6b",
     "choix": "modifier",
     "commentaire": "Annuler la modification pour la carte. Conserver celle pour le tableau.",
     "serie": "audit",
     "tour": "resultat",
     "avant": "../audit/rappels-chimie/captures/05.jpg",
     "apres": "../audit/rappels-chimie/captures/05-apres.jpg"
    },
    {
     "id": "RC2-01",
     "t": "« Masse de oxyde de fer formé »",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Série 6 : élision oubliée devant « oxyde de fer ».",
     "prop": "« Masse d'oxyde de fer formé ».",
     "fait": "« Masse d'oxyde de fer formé ».",
     "ou": "module_6_questions.html, ligne 93",
     "page": "modules/module_6_questions.html",
     "commit": "460b8577",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "pile",
   "titre": "Schéma d'une pile",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "PI-01",
     "t": "Erreurs du schéma listées sans explication",
     "type": "Pédagogie",
     "prio": "haute",
     "constat": "« Vérifier le schéma » affiche seulement la liste des cases fausses : « Sens des électrons », « Borne COM du voltmètre », « Migration des ions dans le pont salin ». Rien ne dit pourquoi. Une case vide et une case fausse donnent le même message.",
     "prop": "Une phrase par erreur, tirée du cours : « les électrons partent de l'anode, borne − », « les anions vont vers l'anode, dans le même sens que les électrons ». Distinguer « à compléter » et « à corriger ».",
     "fait": "Deux listes : « À corriger », avec une phrase du cours par erreur, et « À compléter » pour les cases vides. Retouche : la liste « À corriger » existait, mais la capture n'avait que des cases vides. Un défaut a été trouvé en vérifiant : une étiquette mal placée passait dans « À compléter » quand l'autre case de la paire était vide. Corrigé. Capture refaite avec des étiquettes fausses.",
     "ou": "pile.js (vérification du schéma)",
     "page": "modules/module_1_pile.html",
     "commit": "ba27ce48 16f77bd4",
     "choix": "modifier",
     "commentaire": "dans la capture d'écran \"après\", il n'y a pas la liste \"à corriger\". Vérifier qu'elle est bien générée.",
     "serie": "audit",
     "tour": "resultat",
     "avant": "../audit/pile/captures/01.jpg",
     "apres": "../audit/pile/captures/01-apres.jpg"
    }
   ]
  },
  {
   "dossier": "changements-etat",
   "titre": "Chapitre 11 : Changements d'état et transferts thermiques",
   "groupe": "Terminale STI2D",
   "points": [
    {
     "id": "CE-05",
     "t": "Condensation ou liquéfaction : prévenir l'élève",
     "type": "Pédagogie",
     "prio": "moyenne",
     "constat": "Le cours réserve « condensation » au passage gaz → solide. Dans la vie courante et dans des sujets d'examen, « condensation » désigne aussi gaz → liquide (buée, condenseur d'une pompe à chaleur). L'élève qui a appris la liste se trompera.",
     "prop": "Une remarque dans le cours 1 et la fiche 1 : « on dit aussi condensation pour gaz → liquide : regarde toujours l'état final ».",
     "fait": "Retouche : ton texte est dans le cours 1 et la fiche 1. « Condensation est aussi un terme courant pour gaz → liquide (buée, condenseur). Le terme juste scientifiquement est liquéfaction. On peut également l'appeler condensation liquide. »",
     "ou": "module_1_cours.html, fiche_1.html",
     "page": "modules/module_1_cours.html",
     "commit": "8a309002 7f7acdef",
     "choix": "modifier",
     "commentaire": "remplace \"c'est la liquéfaction\" par \". Le terme juste scientifiquement est liquéfaction. On peut également l'appeler condensation liquide.\"",
     "serie": "audit",
     "tour": "resultat",
     "avant": "../audit/changements-etat/captures/05.jpg",
     "apres": "../audit/changements-etat/captures/05-apres.jpg"
    },
    {
     "id": "CE2-02",
     "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
     "type": "Erreur",
     "prio": "basse",
     "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>série 5 : −3,44 × 10<sup>4</sup> − 4,67 × 10<sup>5</sup> − 4,78 × 10<sup>4</sup> ≈ −5,50 × 10<sup>5</sup> J (on trouve −5,49 × 10<sup>5</sup> J)</li></ul>",
     "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
     "fait": "La somme écrite redonne le total affiché (contrôlé sur 1 500 tirages).",
     "ou": "module_5_questions.html",
     "page": "modules/module_5_questions.html",
     "commit": "43f6592b",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "ondes-sonores",
   "titre": "Chapitre 18 : Ondes sonores",
   "groupe": "Terminale STI2D",
   "points": [
    {
     "id": "SN-06",
     "t": "Figure de la distance : A, 4A, 9A en petit",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Textes à 7,9 px sur téléphone, alors qu'une question se fait « d'après la figure ».",
     "prop": "Textes à 11 px au minimum.",
     "fait": "Retouche : les surfaces A, 4A et 9A sont posées sur trois sphères centrées sur la source, de rayons r, 2r et 3r.",
     "ou": "son.js, module_3a_cours.html, fiche_3.html",
     "page": "modules/module_3a_cours.html",
     "commit": "65c9ac21 bceaaa19 62cd0eb0",
     "choix": "modifier",
     "commentaire": "Modifier la figure pour montrer que l'onde est circulaire (placer les rectangles sur des sphères)",
     "serie": "audit",
     "tour": "resultat",
     "avant": "../audit/ondes-sonores/captures/06.jpg",
     "apres": "../audit/ondes-sonores/captures/06-apres.jpg"
    },
    {
     "id": "SN2-05",
     "t": "Bac, question 2 : 1 / (2,6 × 10⁻³) donne 385 Hz, pas 384",
     "type": "Erreur",
     "prio": "basse",
     "constat": "384 Hz vient du corrigé, avec T non arrondie. À la calculatrice, le calcul écrit donne 385 Hz (déjà accepté).",
     "prop": "Écrire 385 Hz dans la case et la correction, et sur ta feuille.",
     "fait": "385 Hz dans la case et la correction. Reporté dans les corrections papier.",
     "ou": "exercices.js, exercice de bac, question 2",
     "page": "modules/module_5.html",
     "commit": "00f9bbd3 99b8ff85",
     "choix": "valider",
     "relecture": true,
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "atome-ions",
   "titre": "Atome et ions",
   "groupe": "Autres applications",
   "points": [
    {
     "id": "AI-03",
     "t": "Pas de fiche récapitulative",
     "type": "Pédagogie",
     "prio": "moyenne",
     "constat": "L'application compte deux simulateurs et deux séries, mais aucune page à relire avant un contrôle : écriture <sup>A</sup><sub>Z</sub>X, ordre de remplissage, valence, règles du duet et de l'octet, ions à connaître, formule d'un composé ionique.",
     "prop": "Une fiche « À retenir » par thème (l'atome, les ions), au format des autres applications, avec le lien vers la série.",
     "fait": "Une fiche par module : l'atome (module 1), les méthodes sur l'atome (module 2), les ions (module 3), les méthodes sur les ions et les composés ioniques (module 4). Capture : fiche du module 4.",
     "ou": "nouvelles pages fiche_1.html et fiche_2.html, PLAN de at.js",
     "page": "index.html",
     "commit": "d797d9ab e82734f1",
     "choix": "modifier",
     "commentaire": "Faire également une fiche pour les modules 2 et 4",
     "serie": "audit",
     "tour": "resultat",
     "apres": "../audit/atome-ions/captures/03-apres.jpg"
    }
   ]
  },
  {
   "dossier": "conversions",
   "titre": "Conversions",
   "groupe": "Autres applications",
   "points": [
    {
     "id": "CV-05",
     "t": "Écriture des corrections",
     "type": "Présentation",
     "prio": "moyenne",
     "constat": "Dans la correction des volumes, on lit « 0 − -2 = 2 » : il manque les parenthèses. Les exposants négatifs sont écrits avec un tiret court (10⁻⁹ apparaît « 10-9 » surélevé). Le calcul final tient en trois égalités sur une ligne, dans une police de machine à écrire qui n'est pas celle du site.",
     "prop": "Reprendre l'écriture du cours : (−2) entre parenthèses, vrai signe moins, une égalité par ligne, police du site.",
     "fait": "Retouche : seule l'écriture change, « 0 − (−3) = 3 » au lieu de « 0 − -3 = 3 ». Les étapes numérotées sont comme avant l'audit.",
     "ou": "index.html (p10, showExFeedback, showExSqFeedback, showExCompFeedback)",
     "page": "index.html#ex-sq",
     "commit": "2e6edd9a afd390dd",
     "choix": "modifier",
     "commentaire": "modifier uniquement le --3, pas les étapes numérotées.",
     "serie": "audit",
     "tour": "resultat",
     "avant": "../audit/conversions/captures/05.jpg",
     "apres": "../audit/conversions/captures/05-apres.jpg"
    }
   ]
  },
  {
   "dossier": "periode-frequence",
   "titre": "Période et fréquence d'un signal",
   "groupe": "Autres applications",
   "points": [
    {
     "id": "PF-04",
     "t": "Pas de fiche pour le module 1",
     "type": "Pédagogie",
     "prio": "basse",
     "constat": "Signal périodique, motif élémentaire, début et fin qui se correspondent : ces définitions sont dans la manipulation, mais la première fiche est celle du module 2. Les modules 2 et 3 en ont une, le 1 non.",
     "prop": "Une fiche courte avec un signal périodique, un signal non périodique et un motif surligné.",
     "fait": "Retouche : la première erreur est maintenant la demi-période, prise entre deux intersections consécutives avec l'axe des abscisses. La seconde (deux motifs) ne change pas.",
     "ou": "modules/ (fiche_1.html), pf.js (PLAN)",
     "page": "modules/module_1_manip.html",
     "commit": "d90077ab 2fa373ee",
     "choix": "modifier",
     "commentaire": "Dans les 2 erreurs à éviter, remplacer la première par la sélection d'une demi-période entre 2 intersections consécutives avec l'axe des abscisses.",
     "serie": "audit",
     "tour": "resultat",
     "apres": "../audit/periode-frequence/captures/04-apres.jpg"
    }
   ]
  },
  {
   "dossier": "champ-uniforme",
   "titre": "Mouvement dans un champ uniforme",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "CU2-02",
     "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
     "type": "Erreur",
     "prio": "basse",
     "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>cours 3b, distance : «  = 6,0 × 1,0 = 6,1 m »</li></ul>",
     "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
     "fait": "La distance est calculée avec la durée écrite : le calcul écrit redonne le résultat affiché.",
     "ou": "module_3b_cours.html",
     "page": "modules/module_3b_cours.html",
     "commit": "eb918642",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "CU2-04",
     "t": "Équations horaires avec des termes nuls",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Simulation 3, vitesse initiale réglée à 0 : « x(t) = 0 t » et « y(t) = −4,91 t² + 0 t + 0 ».",
     "prop": "Écrire « x(t) = 0 » et « y(t) = −4,91 t² ».",
     "fait": "Les termes nuls ne sont plus écrits : « x(t) = 0 », « y(t) = −4,91 t² ».",
     "ou": "module_3_simulation.html",
     "page": "modules/module_3_simulation.html",
     "commit": "54f324c7",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "energie-travail",
   "titre": "Énergie et travail",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "ET2-03",
     "t": "Série 2 : électron trop rapide pour le calcul classique",
     "type": "Pédagogie",
     "prio": "basse",
     "constat": "Le tirage peut donner un électron accéléré sous 5 000 V : v ≈ 4,2 × 10<sup>7</sup> m·s<sup>−1</sup>, soit 14 % de c. L'erreur du calcul classique reste d'environ 1 %.",
     "prop": "Limiter la tension à 2 500 V pour l'électron, afin de rester sous 10 % de c.",
     "fait": "Tension limitée à 2 500 V pour l'électron : la vitesse reste sous 10 % de c.",
     "ou": "module_2_questions.html",
     "page": "modules/module_2_questions.html",
     "commit": "07aad62f",
     "choix": "valider",
     "relecture": true,
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "analyse-physique",
   "titre": "Méthodes physiques d'analyse",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "AP2-02",
     "t": "Exercice 12 (diiode) : k arrondi à 9,0 × 10⁻⁴ au lieu de 8,95 × 10⁻⁴",
     "type": "Erreur",
     "prio": "basse",
     "constat": "La régression par l'origine donne k = 8,95 × 10<sup>−4</sup> L·µmol<sup>−1</sup>. Le cours, la fiche 3, le module 4 et l'exercice écrivent 9,0 × 10<sup>−4</sup>. La concentration trouvée change de 0,6 % (571 au lieu de 574 µmol·L<sup>−1</sup>).",
     "prop": "Écrire 8,95 × 10<sup>−4</sup> partout, et sur ta feuille. « Refuser » garde 9,0 × 10<sup>−4</sup>.",
     "fait": "k = 8,95 × 10⁻⁴ L·µmol⁻¹ partout (exercice 12, cours 3b, fiche 3, série 4), donc c = 574 µmol·L⁻¹ au lieu de 571. Reporté dans les corrections papier.",
     "ou": "exercices.js, fiche_3.html, module_3b_cours.html, module_4_questions.html",
     "page": "modules/module_5.html",
     "commit": "de990f92 99b8ff85",
     "choix": "valider",
     "relecture": true,
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "transformations-acide-base",
   "titre": "Transformations acide-base",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "AB2-02",
     "t": "Schémas de Lewis : balises lues à voix haute",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Cours 3a et 3b : la description des schémas pour les lecteurs d'écran contient du code (« H&lt;sub&gt;2&lt;/sub&gt;O »). 14 schémas concernés.",
     "prop": "Retirer les balises de la description.",
     "fait": "Les descriptions des schémas de Lewis n'ont plus de balises.",
     "ou": "module_3a_cours.html, module_3b_cours.html",
     "page": "modules/module_3a_cours.html",
     "commit": "a12d1aa2",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "cinematique",
   "titre": "Cinématique",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "CI2-02",
     "t": "Exercice 15 (parachute) : graphique et énoncé ne vont pas ensemble",
     "type": "Erreur",
     "prio": "basse",
     "constat": "Le graphique (50 m·s<sup>−1</sup> atteints, jusqu'à 50 s) correspond à environ 2 200 m de chute. L'énoncé fait chuter de 4 000 m à 1 000 m, soit 3 000 m.",
     "prop": "Écrire « de 4 000 m à 1 800 m » dans l'application, et sur ta feuille. « Refuser » garde les données actuelles.",
     "fait": "« de 4 000 m à 1 800 m », comme le graphique. Reporté dans les corrections papier.",
     "ou": "exercices.js, exercice 15",
     "page": "modules/module_6.html",
     "commit": "4b28c1bc 99b8ff85",
     "choix": "valider",
     "relecture": true,
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "titrages",
   "titre": "Titrages",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "TI2-02",
     "t": "Lien vers une autre application dans la même fenêtre",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Cours 2b : deux liens vers « Titrage pH-métrique ». L'élève quitte la page et perd sa progression dans le cours. La charte (§5) demande un nouvel onglet.",
     "prop": "Ajouter <code>target=\"_blank\" rel=\"noopener\"</code>.",
     "fait": "Les liens s'ouvrent dans un nouvel onglet.",
     "ou": "modules/module_2b_cours.html",
     "page": "modules/module_2b_cours.html",
     "commit": "0c506f47",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "diffraction-interferences",
   "titre": "Diffraction et interférences",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "DI2-01",
     "t": "Interfrange : texte coupé à gauche",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Cours 3a et fiche 3 : le début de « entre deux franges brillantes » est coupé. Cours 3c et exercices : les numéros 1 et 2 des rayons touchent la légende « rayons réfléchis ».",
     "prop": "Décaler les deux légendes.",
     "fait": "Légendes de l'interfrange et des rayons réfléchis décalées : tout est entier.",
     "ou": "module_3a_cours.html, fiche_3.html, module_3c_cours.html, module_4.html",
     "page": "modules/module_3a_cours.html",
     "commit": "da6824c7",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat",
     "avant": "../audit2/diffraction-interferences/captures/01.jpg",
     "apres": "../audit2/diffraction-interferences/captures/01-apres.jpg"
    }
   ]
  },
  {
   "dossier": "cinetique-chimique",
   "titre": "Cinétique chimique",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "CC2-01",
     "t": "Le point A écrit sur le titre de l'axe",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Exercices, courbe des ions fer(III) avec deux tangentes : la lettre A recouvre « [Fe<sup>3+</sup>] (mmol/L) ».",
     "prop": "Écrire A à gauche du point, ou remonter le titre de l'axe.",
     "fait": "La lettre A est sous le titre de l'axe et ne le recouvre plus.",
     "ou": "module_5.html, courbe des ions fer(III)",
     "page": "modules/module_5.html",
     "commit": "e39b89c7",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat",
     "avant": "../audit2/cinetique-chimique/captures/01.jpg",
     "apres": "../audit2/cinetique-chimique/captures/01-apres.jpg"
    },
    {
     "id": "CC2-02",
     "t": "Lien vers une autre application dans la même fenêtre",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Cours 1a : lien vers « Analyse physique ». L'élève quitte la page et perd sa progression dans le cours. La charte (§5) demande un nouvel onglet.",
     "prop": "Ajouter <code>target=\"_blank\" rel=\"noopener\"</code>.",
     "fait": "Le lien s'ouvre dans un nouvel onglet.",
     "ou": "modules/module_1a_cours.html",
     "page": "modules/module_1a_cours.html",
     "commit": "0ba68847",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "transformations-nucleaires",
   "titre": "Transformations nucléaires",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "TN2-04",
     "t": "« Segré » au lieu de « Segrè »",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Le physicien s'appelle Emilio Segrè, avec un accent grave. « Segré » est écrit dans l'atelier « Diagramme de Segré », le cours 1b, le sommaire et le portail.",
     "prop": "« Diagramme de Segrè ». Garder « Segré » dans les mots-clés de la recherche.",
     "fait": "« Diagramme de Segrè » dans l'atelier, le cours et le portail. « Segré » reste dans les mots-clés de la recherche.",
     "ou": "diagramme-segre (index.html, segre.js, sim.js), tn.js, module_1b_cours.html, index.html du portail",
     "page": "modules/module_1b_cours.html",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "thermodynamique",
   "titre": "Thermodynamique",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "TH2-04",
     "t": "« agitation forte, chocs violents » coupé",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Cours 1a : la légende du gaz chaud est coupée au bord de la figure.",
     "prop": "Écrire la légende sur deux lignes.",
     "fait": "Légende sur deux lignes : « agitation forte, chocs violents ».",
     "ou": "module_1a_cours.html, partie 1",
     "page": "modules/module_1a_cours.html",
     "commit": "68a411b8",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat",
     "avant": "../audit2/thermodynamique/captures/04.jpg",
     "apres": "../audit2/thermodynamique/captures/04-apres.jpg"
    },
    {
     "id": "TH2-05",
     "t": "Lien vers une autre application dans la même fenêtre",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Cours 1b : lien vers « Gaz parfait » ; cours 3 : lien vers « Transferts thermiques ». L'élève quitte la page et perd sa progression dans le cours. La charte (§5) demande un nouvel onglet.",
     "prop": "Ajouter <code>target=\"_blank\" rel=\"noopener\"</code>.",
     "fait": "Les liens des cours 1b et 3 s'ouvrent dans un nouvel onglet.",
     "ou": "modules/module_1b_cours.html",
     "page": "modules/module_1b_cours.html",
     "commit": "31105104",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "TH2-07",
     "t": "Température sans effet de serre : −19 affiché, −18 corrigé",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Cours 4b : pour la conversion en °C, « Afficher la réponse » écrit −19 et la correction juste en dessous −18 (255 − 273).",
     "prop": "Afficher −18 (et continuer à accepter −19).",
     "fait": "La réponse affichée est −18 °C, comme la correction ; −19 reste accepté.",
     "ou": "module_4b_cours.html, ligne 76",
     "page": "modules/module_4b_cours.html",
     "commit": "43bed37a",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "equilibre-piles",
   "titre": "Équilibre chimique et piles",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "EP2-01",
     "t": "« la borne COM du ampèremètre »",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Cours 3c : contraction fausse devant une voyelle, et « électrode de Ag ».",
     "prop": "« de l'ampèremètre », « électrode d'argent ».",
     "fait": "« de l'ampèremètre », « électrode d'argent », « électrode de nickel ».",
     "ou": "module_3c_cours.html, ligne 111",
     "page": "modules/module_3c_cours.html",
     "commit": "06c7cc77 7c3ae219",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "EP2-02",
     "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
     "type": "Erreur",
     "prio": "basse",
     "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>exercice 9 : 1,71 × 10<sup>−2</sup> × 9,63 × 10<sup>4</sup> ≈ 1,64 × 10<sup>3</sup> C (on trouve 1,65 × 10<sup>3</sup> C)</li><li>exercice 9 : 1,64 × 10<sup>3</sup> / (50 × 10<sup>−3</sup>) ≈ 3,29 × 10<sup>4</sup> s (on trouve 3,28 × 10<sup>4</sup> s)</li></ul>",
     "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
     "fait": "Exercice 9 : n(e⁻) = 1,706 × 10⁻² mol et Q ≈ 1,643 × 10³ C dans les calculs intermédiaires. Les résultats ne changent pas. Reporté dans les corrections papier.",
     "ou": "module_4.html, exercice 9",
     "page": "modules/module_4.html",
     "commit": "19e740f7 99b8ff85",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "EP2-03",
     "t": "Simulateur : « 10^−Infinity » dans la description de la jauge",
     "type": "Erreur",
     "prio": "basse",
     "constat": "Au départ, Q<sub>r</sub> = 0 : la description lue par les lecteurs d'écran annonce « Q_r = 10^−Infinity ». Rien de faux à l'écran.",
     "prop": "Annoncer « Q<sub>r</sub> = 0 ».",
     "fait": "La description de la jauge annonce « Q_r = 0 ».",
     "ou": "module_1_simulation.html, jauge logarithmique",
     "page": "modules/module_1_simulation.html",
     "commit": "a18d2f37",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "EP2-04",
     "t": "Série du module 3 : 11 questions",
     "type": "Pédagogie",
     "prio": "basse",
     "constat": "La série tire 11 questions, au lieu des 10 prévues par la charte.",
     "prop": "Retirer une question : une des deux qui portent sur la même notion.",
     "fait": "10 questions : une seule des deux sur la polarité mesurée, tirée au sort (voltmètre ou ampèremètre).",
     "ou": "module_3_questions.html",
     "page": "modules/module_3_questions.html",
     "commit": "7ccd5824",
     "choix": "valider",
     "relecture": true,
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "synthese-organique",
   "titre": "Synthèse organique",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "SO2-01",
     "t": "Série du module 3 : 11 questions",
     "type": "Pédagogie",
     "prio": "basse",
     "constat": "La série tire 11 questions, au lieu des 10 prévues par la charte.",
     "prop": "Retirer une question : une des deux qui portent sur la même notion.",
     "fait": "10 questions : une seule des deux sur la protection d'un groupe, tirée au sort.",
     "ou": "module_3_questions.html",
     "page": "modules/module_3_questions.html",
     "commit": "3f78f160",
     "choix": "valider",
     "relecture": true,
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "photons",
   "titre": "Photons et effet photoélectrique",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "PH2-04",
     "t": "Lien vers une autre application dans la même fenêtre",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Cours 2b : lien vers « Énergie lumineuse ». L'élève quitte la page et perd sa progression dans le cours. La charte (§5) demande un nouvel onglet.",
     "prop": "Ajouter <code>target=\"_blank\" rel=\"noopener\"</code>.",
     "fait": "Le lien s'ouvre dans un nouvel onglet.",
     "ou": "modules/module_2b_cours.html",
     "page": "modules/module_2b_cours.html",
     "commit": "32d34119",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "electrolyse",
   "titre": "Électrolyse",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "EL2-06",
     "t": "« Dépôt de argent », « 1 électrons »",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Série 2 : « Dépôt de argent », et dans la correction « 1 électrons d'un côté, 4 de l'autre ».",
     "prop": "« Dépôt d'argent », « 1 électron d'un côté ».",
     "fait": "« 1 électron d'un côté », « Dépôt d'argent ».",
     "ou": "module_2_questions.html, ligne 105 pour le second",
     "page": "modules/module_2_questions.html",
     "commit": "03d135b1",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "titrage-ph",
   "titre": "TP : titrage pH-métrique du Destop",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "TP2-01",
     "t": "« NaN % » avec un volume équivalent très petit",
     "type": "Erreur",
     "prio": "basse",
     "constat": "Module 4, tableau des groupes : si l'élève saisit 0,05 mL (accepté, comme tout volume entre 0 et 25 mL), la moyenne et l'écart-type restent vides et l'incertitude s'affiche « NaN % ».",
     "prop": "Refuser un volume trop éloigné du volume équivalent attendu, avec un message.",
     "fait": "Un volume hors de l'intervalle 4,5 à 18 mL est refusé, avec un message.",
     "ou": "module_4_incertitudes.html, vers la ligne 96",
     "page": "modules/module_4_incertitudes.html",
     "commit": "198388f2",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat",
     "apres": "../audit2/titrage-ph/captures/01-apres.jpg"
    }
   ]
  },
  {
   "dossier": "bilan-forces",
   "titre": "Bilan des forces",
   "groupe": "Terminale spécialité",
   "points": [
    {
     "id": "BF2-01",
     "t": "Marteau : le point 2 sur la légende",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Série 4 : le numéro 2 est écrit sur « manche en bois ».",
     "prop": "Placer la légende sous le manche.",
     "fait": "La légende « manche en bois » est sous le manche.",
     "ou": "module_4_questions.html, marteau",
     "page": "modules/module_4_questions.html",
     "commit": "726ade5f",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat",
     "avant": "../audit2/bilan-forces/captures/01.jpg",
     "apres": "../audit2/bilan-forces/captures/01-apres.jpg"
    },
    {
     "id": "BF2-03",
     "t": "« objets-actions » ou « objet-action » ?",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Le titre du module écrit « diagramme objets-actions », tous les autres textes « diagramme objet-action ».",
     "prop": "Écrire « objets-actions » partout. Si tu préfères « objet-action », choisis « Modifier » et écris-le.",
     "fait": "« diagramme objet-interaction » partout : applications, portail, charte et consignes. La recherche du portail trouve aussi « objet-action », « DOI » et « DOA ».",
     "ou": "titre du module et textes",
     "page": "index.html",
     "commit": "b49d6018",
     "choix": "modifier",
     "commentaire": "Ecrire partout \"diagramme objet-interaction\"",
     "relecture": true,
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "energie-puissance",
   "titre": "Chapitre 1 : Énergie et puissance",
   "groupe": "Terminale STI2D",
   "points": [
    {
     "id": "PU2-02",
     "t": "Ventilateur : un mauvais choix sans explication",
     "type": "Pédagogie",
     "prio": "basse",
     "constat": "Cours 1, « Quelle forme d'énergie utile un ventilateur fournit-il ? » : la réponse « énergie chimique » donne seulement « Ce n'est pas ça. ».",
     "prop": "Indice : « Aucune réaction chimique dans un ventilateur : regarde ce que font les pales. »",
     "fait": "Indice : « Aucune réaction chimique dans un ventilateur : regarde ce que font les pales. »",
     "ou": "module_1_cours.html, ligne 94",
     "page": "modules/module_1_cours.html",
     "commit": "6b4de37f",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "PU2-03",
     "t": "Nombres sans espace des milliers",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Série 2, lecture de graphique : « (40 s ; 10000 J) », « 4000 J ».",
     "prop": "« 10 000 J », « 4 000 J ».",
     "fait": "« 10 000 J », « 4 000 J » dans la description du graphique.",
     "ou": "module_2_questions.html",
     "page": "modules/module_2_questions.html",
     "commit": "19871270",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "puissance-active",
   "titre": "Chapitre 3 : Puissances active et apparente",
   "groupe": "Terminale STI2D",
   "points": [
    {
     "id": "PT2-01",
     "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
     "type": "Erreur",
     "prio": "basse",
     "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>exercices, puissance perdue : 725 − 508 ≈ 218 W (on trouve 217 W)</li></ul>",
     "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
     "fait": "Une décimale de plus sur la puissance utile : le calcul écrit redonne la puissance perdue.",
     "ou": "module_4_exercices.html",
     "page": "modules/module_4_exercices.html",
     "commit": "447d827e",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "transferts-thermiques",
   "titre": "Chapitre 5 : Flux et transferts thermiques",
   "groupe": "Terminale STI2D",
   "points": [
    {
     "id": "TR2-03",
     "t": "Exercice 16 (casserole des chefs) : l'aluminium conduit moins bien que l'acier",
     "type": "Erreur",
     "prio": "basse",
     "constat": "Avec R = 2,1 × 10<sup>−2</sup> K·W<sup>−1</sup> (manuel), le flux dans l'aluminium vaut 952 W, contre 2 000 W dans l'acier. C'est l'inverse en réalité.",
     "prop": "Prendre R = 7,0 × 10<sup>−3</sup> K·W<sup>−1</sup> : le flux devient 2 860 W, entre l'acier et le cuivre (4 900 W). « Refuser » garde les données du manuel.",
     "fait": "R = 7,0 × 10⁻³ K·W⁻¹ : le flux est de 2 860 W, entre l'acier (2 000 W) et le cuivre (4 900 W). Reporté dans les corrections papier.",
     "ou": "exercices.js, exercice 16",
     "page": "modules/module_5.html",
     "commit": "2e4bcf98 99b8ff85",
     "choix": "valider",
     "relecture": true,
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "energie-cinetique",
   "titre": "Chapitre 7 : Théorème de l'énergie cinétique",
   "groupe": "Terminale STI2D",
   "points": [
    {
     "id": "EC2-01",
     "t": "Lettre du poids coupée",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Voiture qui freine ou démarre : le bas de la lettre P est coupé (cours 4d, 4e et 4f, série 4, fiche 4).",
     "prop": "Agrandir la zone de dessin en bas.",
     "fait": "Zone de dessin plus haute : la lettre du poids est entière.",
     "ou": "module_4d_cours.html, module_4e_cours.html, module_4f_cours.html, module_4_questions.html, fiche_4.html",
     "page": "modules/module_4d_cours.html",
     "commit": "53076907",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat",
     "avant": "../audit2/energie-cinetique/captures/01.jpg",
     "apres": "../audit2/energie-cinetique/captures/01-apres.jpg"
    }
   ]
  },
  {
   "dossier": "energie-lumiere",
   "titre": "Chapitre 10 : Énergie transportée par la lumière",
   "groupe": "Terminale STI2D",
   "points": [
    {
     "id": "LU2-03",
     "t": "Tension à vide : 18,5 affiché, 18,3 corrigé",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Série 4 : « Afficher la réponse » arrondit la tension au demi-volt (18,5 V), alors que la correction donne la valeur au dixième (18,3 V).",
     "prop": "Le même arrondi aux deux endroits.",
     "fait": "Même arrondi de la tension à vide dans la réponse et dans la correction.",
     "ou": "module_4_questions.html, ligne 74",
     "page": "modules/module_4_questions.html",
     "commit": "10ece35d",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "radioactivite",
   "titre": "Chapitre 12 : Radioactivité",
   "groupe": "Terminale STI2D",
   "points": [
    {
     "id": "RA2-04",
     "t": "Activité du poisson et du corps humain en Bq/L",
     "type": "Erreur",
     "prio": "moyenne",
     "constat": "Le tableau d'activités donne « Poisson : 100 Bq/L » et « Corps humain : 120 Bq/L ». Ce ne sont pas des liquides : l'activité se rapporte à la masse, comme pour les pommes de terre (150 Bq/kg) dans le même tableau.",
     "prop": "Écrire Bq/kg pour ces deux lignes, et dans l'indication « 120 Bq/L, c'est le corps humain ». <b>À vérifier aussi sur le document papier</b> si le tableau en vient.",
     "fait": "Poisson : 100 Bq/kg ; corps humain : 120 Bq/kg, dans le cours 1, la simulation et l'indication. Noté dans les corrections papier (docs/corrections-papier-audit2.html, TSTI2D, chapitre 12).",
     "ou": "module_1_cours.html, lignes 56 et 57 ; module_1_simulation.html, lignes 38, 39 et 117",
     "page": "modules/module_1_cours.html",
     "commit": "53b276aa",
     "choix": "modifier",
     "commentaire": "Le noter dans un fichier sur les documents papier.",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "energie-nucleaire",
   "titre": "Chapitre 13 : Énergie nucléaire",
   "groupe": "Terminale STI2D",
   "points": [
    {
     "id": "NU2-02",
     "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
     "type": "Erreur",
     "prio": "basse",
     "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>série 3 : 1,50 × 10<sup>23</sup> × 3,94 × 10<sup>−12</sup> = 5,93 × 10<sup>11</sup> J (on trouve 5,91 × 10<sup>11</sup> J)</li></ul>",
     "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
     "fait": "Le produit écrit redonne l'énergie affichée.",
     "ou": "module_3_questions.html",
     "page": "modules/module_3_questions.html",
     "commit": "c008a2f6",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    },
    {
     "id": "NU2-03",
     "t": "Fission : « neutron » et « neutrons » coupés",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Premier schéma du cours 1a et de la fiche 1 : le mot « neutron » est coupé à gauche et « neutrons » à droite.",
     "prop": "Élargir un peu la zone de dessin.",
     "fait": "Zone de dessin élargie : « neutron » et « neutrons » sont entiers.",
     "ou": "module_1a_cours.html, fiche_1.html",
     "page": "modules/module_1a_cours.html",
     "commit": "a683fced",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat",
     "avant": "../audit2/energie-nucleaire/captures/03.jpg",
     "apres": "../audit2/energie-nucleaire/captures/03-apres.jpg"
    }
   ]
  },
  {
   "dossier": "oxydoreduction-STI2D",
   "titre": "Chapitre 15 : Oxydoréduction (piles et accumulateurs)",
   "groupe": "Terminale STI2D",
   "points": [
    {
     "id": "OR2-01",
     "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
     "type": "Erreur",
     "prio": "basse",
     "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>cours 3b : n(e<sup>−</sup>) = 2 × 0,0401 = 0,0801 mol (on trouve 0,0802 mol)</li></ul>",
     "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
     "fait": "Un chiffre de plus dans les calculs intermédiaires du cours 3b.",
     "ou": "module_3b_cours.html",
     "page": "modules/module_3b_cours.html",
     "commit": "0a972ba1",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "acides-bases",
   "titre": "Chapitre 16 : Acides et bases",
   "groupe": "Terminale STI2D",
   "points": [
    {
     "id": "AC2-01",
     "t": "Échelle de pH : « mollusques » coupé",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Série 3 : « Mort des crustacés, des gastéropodes et d'autres mollusques » dépasse à droite de la figure.",
     "prop": "Écrire la légende sur deux lignes.",
     "fait": "Les légendes longues sont sur deux lignes.",
     "ou": "module_3_questions.html, échelle de survie",
     "page": "modules/module_3_questions.html",
     "commit": "20d029dc",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat",
     "avant": "../audit2/acides-bases/captures/01.jpg",
     "apres": "../audit2/acides-bases/captures/01-apres.jpg"
    }
   ]
  },
  {
   "dossier": "nomenclature-1re",
   "titre": "Nomenclature (Structure des entités organiques)",
   "groupe": "Autres applications",
   "points": [
    {
     "id": "NP2-01",
     "t": "« 1 liaisons au lieu de 2 »",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Série 1 : le message d'erreur écrit « O : 1 liaisons au lieu de 2 ».",
     "prop": "« 1 liaison ».",
     "fait": "« 1 liaison au lieu de 2 ».",
     "ou": "module_1_questions.html",
     "page": "modules/module_1_questions.html",
     "commit": "0ceee655",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "proportionnalite",
   "titre": "Proportionnalité",
   "groupe": "Autres applications",
   "points": [
    {
     "id": "PN2-01",
     "t": "« Un morceau de aluminium »",
     "type": "Présentation",
     "prio": "basse",
     "constat": "Module 4 : élision oubliée.",
     "prop": "« Un morceau d'aluminium ».",
     "fait": "« Un morceau d'aluminium ».",
     "ou": "module_4.html, ligne 215",
     "page": "modules/module_4.html",
     "commit": "61d6bbbe",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  },
  {
   "dossier": "incertitudes",
   "titre": "Incertitudes de mesure",
   "groupe": "Autres applications",
   "points": [
    {
     "id": "IN2-01",
     "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
     "type": "Erreur",
     "prio": "basse",
     "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>série 3 : Δ = 0,0570 + 0,03 = 0,0869 V (on trouve 0,0870 V)</li></ul>",
     "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
     "fait": "La somme écrite redonne Δ (contrôlé sur 3 000 tirages).",
     "ou": "module_3_questions.html",
     "page": "modules/module_3_questions.html",
     "commit": "8fc71679",
     "choix": "valider",
     "serie": "audit2",
     "tour": "resultat"
    }
   ]
  }
 ]
};
