// Audit de rappels-chimie : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "rappels-chimie",
 "titre": "Audit : rappels de chimie",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>L'application est solide : chaque mauvais choix des séries a une explication et les calculs sont justes. Les défauts qui comptent : des réponses bien arrondies sont refusées, une question donne un titre massique de 100 %, et la dilution des acides concentrés est proposée sans consigne de sécurité.</p><p><b>20 propositions</b> (RC-01 à RC-20). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture complète des 5 cours, de la carte des grandeurs, des 5 séries, des 9 exercices et des 6 fiches.",
  "19 pages ouvertes à 1280 px et 390 px, cours entièrement dépliés : aucune erreur JavaScript, un seul débordement (fiche 1 sur téléphone).",
  "Les 5 séries jouées deux fois à 390 px : une fois juste, une fois avec tous les mauvais choix puis la bonne réponse. Les outils à manipuler (schéma de dilution, équilibrage, tableau d'avancement) ont été passés avec « Afficher la réponse ».",
  "400 tirages de chaque série pour comparer la valeur de la correction à la tolérance, et 1 000 à 2 000 tirages pour les doublons.",
  "Les 9 exercices parcourus avec les corrections ; mauvaises réponses contrôlées dans le code, pas jouées.",
  "Les moteurs partagés (tableau d'avancement, équilibrage, schéma de dilution) n'ont pas été relus : ils le seront avec leur application.",
  "Non testé : Safari sur iPhone, lecteur d'écran réel, glisser au doigt des étiquettes."
 ],
 "props": [
  {
   "id": "RC-01",
   "t": "Des réponses bien arrondies sont refusées",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La correction affiche une valeur que le champ refuse. Module 2 : 0,050 mol de gaz avec V<sub>m</sub> = 22,4 L/mol, la correction dit « 1,1 L », mais 1,1 est compté faux (valeur attendue 1,12, tolérance 1,5 %). Même chose pour 2,2 L, 11 L et 1,3 × 10<sup>−2</sup> mol ; module 3 : 1,1 mL, 1,7 mL, 10 mL ; module 4 : 0,12 g/L, 0,15 g/L et 1,4 g/L.<br>Exercice 8 (28 %, d = 0,95) : les données ont 2 chiffres significatifs, mais 16 mol/L et 270 g/L sont refusés ; il faut écrire 15,6 et 266.",
   "prop": "Accepter toute réponse égale à la valeur arrondie à 2 chiffres significatifs, en plus de la tolérance actuelle, dans les séries, le cours 3 et l'exercice 8. Dire dans la correction que l'on garde 2 chiffres significatifs, comme les données.",
   "ou": "modules/rc.js (justeNombre), séries 2 à 4, exercice 8, cours 3",
   "page": "modules/module_2_questions.html"
  },
  {
   "id": "RC-02",
   "t": "Diluer un acide concentré : aucune consigne de sécurité",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La série du module 4 fait diluer 20 à 100 fois de l'acide sulfurique à 18 mol/L, de l'acide chlorhydrique à 12,1 mol/L et de l'ammoniaque. Le seul protocole appris (« introduire dans la fiole et compléter avec de l'eau ») est dangereux ici : l'eau versée sur l'acide concentré provoque des projections. Ni gants, ni lunettes, ni hotte ne sont cités dans l'application.",
   "prop": "Ajouter au cours 4 et à la fiche 4 un encadré « Solution commerciale concentrée » : blouse, lunettes, gants, hotte ; on met d'abord de l'eau dans la fiole, puis l'acide, puis on complète. Ajouter à la question une partie : « Que mets-tu d'abord dans la fiole ? ».",
   "ou": "module_4_cours.html, fiche_4.html, module_4_questions.html (commerciale)",
   "page": "modules/module_4_questions.html"
  },
  {
   "id": "RC-03",
   "t": "Un titre massique de 100 % pour une « solution »",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Acide éthanoïque : avec c = 17,5 mol/L et d = 1,05 (ou c<sub>m</sub> = 1 050 g/L), la correction conclut « t ≈ 1,00, soit 100 % ». L'arrondi de c efface l'écart avec 99,8 %. Cela arrive dans 38 % des séries du module 3.",
   "prop": "Retirer l'acide éthanoïque des deux questions « concentration → titre massique », et garder les cinq autres solutions.",
   "ou": "module_3_questions.html (cVersPourcent, cmVersPourcent)",
   "page": "modules/module_3_questions.html"
  },
  {
   "id": "RC-04",
   "t": "Module 3 : le même calcul revient dans la même série",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Huit questions sur dix piochent dans une liste de six solutions, sans éviter les répétitions. Dans 52 % des séries, l'élève calcule deux fois la même concentration massique ; dans 14 %, une question est répétée à l'identique. Les questions 3, 5 et 9 demandent toutes c<sub>m</sub> = t × ρ.",
   "prop": "Tirer les solutions sans remise, et ajouter trois ou quatre solutions : soude à 30 % (d = 1,33), éthanol à 70 %, acide phosphorique à 85 % (d = 1,69).",
   "ou": "module_3_questions.html (COMM, questions)",
   "page": "modules/module_3_questions.html"
  },
  {
   "id": "RC-05",
   "t": "Fiche 1 sur téléphone : la page déborde et la carte est illisible",
   "type": "Présentation",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, le tableau « Toutes les formules » fait défiler toute la page de côté (779 px de large). Au-dessus, la carte est réduite à la largeur de l'écran : ses formules font 5,5 px et ses indices 3,7 px.",
   "prop": "Faire défiler le tableau dans son cadre. Sur téléphone, laisser la carte à une taille lisible dans un cadre qui défile, comme sur la page du module 1.",
   "ou": "fiche_1.html, rc.css",
   "page": "modules/fiche_1.html"
  },
  {
   "id": "RC-06",
   "t": "Des réponses données d'avance",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Exercice 1, tableau 4 : la consigne dit déjà « les deux réactifs sont limitants, le mélange est dans les proportions stœchiométriques », alors qu'on demande de le trouver.<br>Quatre questions à deux choix gardent un ordre fixe, avec la bonne réponse en premier : réactif limitant du cours 6, de la carte et de l'exercice A, « Non / Oui » de la carte (masse volumique).",
   "prop": "Déplacer la phrase du tableau 4 dans la correction. Mélanger les choix des questions sur le réactif limitant, et remettre « Oui / Non » dans l'ordre habituel.",
   "ou": "exercices.js (partiesEx1, exercice A), module_6_cours.html, carte.js",
   "page": "modules/module_7.html"
  },
  {
   "id": "RC-07",
   "t": "Des solutions plus concentrées que possible",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Exemple du cours 5 et fiche 5 : 3,0 g de Na<sub>2</sub>SO<sub>4</sub> dans 10 mL, soit 300 g/L, alors que l'eau n'en dissout qu'environ 200 g/L à 20 °C. Série 3 : jusqu'à 25 g de sulfate de cuivre dans 80 g d'eau (maximum : environ 20 g pour 100 g d'eau). Série 2 : permanganate à 0,50 mol/L, soit 79 g/L (maximum : environ 64 g/L).",
   "prop": "Cours 5 et fiche 5 : 3,0 g dans 100 mL (c = 0,21 mol/L ; [Na<sup>+</sup>] = 0,42 mol/L), ainsi que la carte, qui reprend la valeur 2,1 mol/L. Séries : limiter les masses de sulfate de cuivre et la concentration du permanganate.",
   "ou": "module_5_cours.html, fiche_5.html, carte.js (cion), module_2 et 3_questions.html",
   "page": "modules/module_5_cours.html"
  },
  {
   "id": "RC-08",
   "t": "« La densité du éthanol », « Du ion au soluté »",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 2, question sur la densité : « La densité du éthanol », « du acétone », « du huile », « du eau salée » (4 liquides sur 7). Série 5 : le thème « Du ion au soluté ». Série 2, « Masse à peser » : « Quelle masse de solide faut-il peser ? » pour l'éthanol, qui est un liquide.",
   "prop": "Utiliser la fonction d'accord qui existe déjà dans l'application (de l'éthanol, de l'huile…), écrire « De l'ion au soluté » et retirer l'éthanol de la question sur la pesée.",
   "ou": "module_2_questions.html (densite, peser), module_5_questions.html (versSolute)",
   "page": "modules/module_2_questions.html"
  },
  {
   "id": "RC-09",
   "t": "Exercices : tout est perdu si on quitte en cours de route",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "L'exercice 1 enchaîne 10 questions (5 équations, 5 tableaux complets), soit environ 16 000 px de haut sur téléphone. Le résultat n'est enregistré qu'à la dernière question : un rechargement ou un appui sur « Liste des exercices » efface tout.",
   "prop": "Passer la page d'exercices au moteur commun de la charte (<code>assets/exercices-feuille.js</code>), qui reprend à la question où l'élève s'est arrêté, et découper l'exercice 1 en cinq parties, une par réaction.",
   "ou": "module_7.html, exercices.js",
   "page": "modules/module_7.html"
  },
  {
   "id": "RC-10",
   "t": "La masse molaire n'est jamais à calculer dans les séries",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Toutes les questions des séries donnent M avec son calcul (« M = 2 × 23,0 + 32,1 + 4 × 16,0 = 142,1 g/mol »). L'application prévoit pourtant un diagnostic « La masse molaire est fausse », qui ne sert donc presque jamais. C'est une erreur courante en terminale.",
   "prop": "Dans deux questions de la série 2 (quantité de matière, masse à peser), donner seulement les masses molaires atomiques et ajouter une première partie : « Calcule M ». Le calcul s'affiche dans la correction.",
   "ou": "module_2_questions.html (nmM, peser)",
   "page": "modules/module_2_questions.html"
  },
  {
   "id": "RC-11",
   "t": "Tableau d'avancement : « transformation totale » n'est jamais dit",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le cours 6 écrit x<sub>max</sub> dans la ligne « final » sans condition. En terminale, l'élève rencontre des transformations non totales (acides faibles, équilibres), où l'avancement final x<sub>f</sub> est plus petit que x<sub>max</sub>. Le mot « totale » n'apparaît nulle part.",
   "prop": "Ajouter une phrase au cours 6 et à la fiche 6 : « Ici la transformation est totale : x<sub>f</sub> = x<sub>max</sub>. Si elle ne l'est pas, x<sub>f</sub> < x<sub>max</sub> : voir Transformations acide-base et Équilibre chimique. » Ajouter une question de vocabulaire à la série.",
   "ou": "module_6_cours.html, fiche_6.html, module_6_questions.html",
   "page": "modules/module_6_cours.html"
  },
  {
   "id": "RC-12",
   "t": "L'acide chlorhydrique écrit HCl dans les réactions",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La série 6 propose « Fe + 2 HCl → FeCl<sub>2</sub> + H<sub>2</sub> » et « Zn + 2 HCl → ZnCl<sub>2</sub> + H<sub>2</sub> ». L'exercice 4 compte cette même écriture comme une erreur : « L'énoncé parle des ions H<sup>+</sup> et Fe<sup>2+</sup> ».",
   "prop": "Dans cette application, remplacer ces deux réactions par Fe + 2 H<sup>+</sup> → Fe<sup>2+</sup> + H<sub>2</sub> et Zn + 2 H<sup>+</sup> → Zn<sup>2+</sup> + H<sub>2</sub>. La banque partagée avec « Avancement d'une réaction » ne change pas.",
   "ou": "module_6_questions.html (reaction)",
   "page": "modules/module_6_questions.html"
  },
  {
   "id": "RC-13",
   "t": "« Titre massique » désigne deux grandeurs ; vocabulaire du programme absent",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La carte dit de c<sub>m</sub> : « parfois notée t, titre massique », alors que tout le module 3 définit t comme un rapport de masses sans unité. L'élève risque de confondre des g/L et un pourcentage.<br>Les noms du programme et des sujets, « concentration en quantité de matière » et « concentration en masse », n'apparaissent nulle part.",
   "prop": "Supprimer la parenthèse de la carte. Donner une fois l'équivalence dans la carte, le cours 2 et la fiche 2 : concentration molaire = concentration en quantité de matière, concentration massique = concentration en masse.",
   "ou": "carte.js (mcm, fiches c et cm), module_2_cours.html, fiche_2.html",
   "page": "modules/module_1_carte.html"
  },
  {
   "id": "RC-14",
   "t": "Téléphone : tableau d'avancement coupé, égalités cassées",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Cours 6 à 390 px : la colonne O<sub>2</sub> du tableau est hors du cadre. La flèche « 2 mol » pointe donc dans le vide, et les flèches ne suivent pas quand on fait défiler le tableau. Elles passent aussi sur le texte de l'énoncé.<br>Cours 4 : les deux méthodes restent côte à côte, et « c<sub>mère</sub> × V<sub>mère</sub> = c<sub>fille</sub> × V<sub>fille</sub> » est coupé en trois lignes.",
   "prop": "Cours 6 : tableau resserré sur téléphone (« Av. », « interm. ») pour voir les réactifs, flèches recalculées au défilement et tracées sous l'énoncé. Cours 4 et 5 : une méthode par ligne sous 640 px.",
   "ou": "module_6_cours.html (fleches), module_4_cours.html, module_5_cours.html, rc.css",
   "page": "modules/module_6_cours.html"
  },
  {
   "id": "RC-15",
   "t": "Carte des grandeurs : textes trop petits",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Sur ordinateur comme sur téléphone, les formules de la carte s'affichent à 10 px, leurs indices à 7 px, les unités à 9 px. « m<sub>espèce</sub> / m<sub>solution</sub> » est difficile à lire. Sur téléphone, les boutons − et + cachent le titre de la zone « réaction ».",
   "prop": "Porter les formules à 12 px au moins et leurs indices à 9 px au moins, en élargissant les pastilles. Placer les boutons de zoom au-dessus de la carte.",
   "ou": "carte.js (TP, pastille), rc.css",
   "page": "modules/module_1_carte.html"
  },
  {
   "id": "RC-16",
   "t": "Des chiffres significatifs disparaissent",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 5 : « c = 0,1 mol/L », « [Cl<sup>−</sup>] = 0,06 mol/L », « 0,2 » L pour une fiole de 200,0 mL. Série 6 : « 1 mol de H<sub>2</sub> et 0,8 mol de O<sub>2</sub> ». Le cours écrit pourtant 0,050 et 1,0 mol.<br>« Afficher la réponse » écrit au contraire trop de chiffres dans le champ : 14,3413 mol/L, 27,9158 %, 0,100068 mol/L.",
   "prop": "Écrire les données avec leurs zéros, et donner dans le champ la même valeur arrondie que dans la correction.",
   "ou": "séries 3, 5 et 6, rc.js (affichage)",
   "page": "modules/module_5_questions.html"
  },
  {
   "id": "RC-17",
   "t": "Question complexe : un point même si tout est corrigé",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Exercice A : l'élève qui demande les étapes puis affiche les cinq corrections reçoit « C'est juste. » et 1 point, alors que le barème annonce 0 point si la correction est affichée. La touche Entrée ne valide pas la réponse, contrairement aux autres champs.",
   "prop": "Donner 0 point si une étape a été corrigée, avec le titre « Correction », et valider avec Entrée.",
   "ou": "exercices.js (complexe)",
   "page": "modules/module_7.html"
  },
  {
   "id": "RC-18",
   "t": "Questions tirées deux fois dans une série",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 6 : dans 21 % des cas, les deux questions « masse ou volume de produit » portent sur la même réaction, et les deux équations à équilibrer sont identiques dans 8 % des cas. Série 5 : même équation de dissolution deux fois dans 9 % des cas. Série 6, volume de gaz : n = x<sub>max</sub> à chaque fois, car le nombre stœchiométrique vaut toujours 1.",
   "prop": "Tirer sans remise, et ajouter une réaction qui forme 2 ou 3 moles de gaz pour une mole d'avancement (combustion du propane : 3 CO<sub>2</sub>).",
   "ou": "module_5_questions.html, module_6_questions.html",
   "page": "modules/module_6_questions.html"
  },
  {
   "id": "RC-19",
   "t": "Calculs enchaînés sur une seule ligne",
   "type": "Présentation",
   "prio": "basse",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Exemple du cours 4 : toute la deuxième méthode tient sur une ligne. Même chose pour le permanganate et Na<sub>2</sub>SO<sub>4</sub> (cours 5), la masse à peser (série 2), la masse de MgCl<sub>2</sub> (série 5) et l'exercice A, où deux quantités de matière et deux hypothèses partagent la même ligne. La charte (§7) demande une étape par ligne.",
   "prop": "Découper ces corrections avec la mise en forme déjà utilisée ailleurs : relation, application numérique, résultat.",
   "ou": "module_4_cours.html, module_5_cours.html, séries 2, 5 et 6, exercices.js",
   "page": "modules/module_4_cours.html"
  },
  {
   "id": "RC-20",
   "t": "Espaces autour de « = » et « / »",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle trouve 2667 espaces ordinaires dans le code. L'application en corrige la plupart à l'affichage, mais il en reste 185 à l'écran, par exemple à la jonction d'un indice et du signe =.",
   "prop": "Passer l'outil de correction du dépôt, puis contrôler les pages affichées.",
   "ou": "toute l'application",
   "page": "modules/fiche_1.html"
  }
 ]
};
