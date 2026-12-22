// Audit de champ-uniforme : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "champ-uniforme",
 "titre": "Audit : mouvement dans un champ uniforme",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>L'application est solide : aucune page en erreur et une physique juste dans l'ensemble. 19 propositions.</b></p><p>Les plus urgentes : des réponses justes refusées à cause d'arrondis, une bonne réponse presque toujours placée en premier, et quelques valeurs fausses dans un exemple, une correction et un simulateur.</p>",
 "verifie": [
  "Lecture complète du code propre à l'application : 5 modules de cours, fiches, séries, 18 exercices, 3 simulateurs, repère interactif.",
  "27 pages ouvertes à 1280 px et 390 px : aucune erreur, aucun débordement, cours entièrement dépliés.",
  "6 passages des séries 3, 4 et 5 en affichant les réponses, 1 passage de la série 2 avec toutes les mauvaises réponses.",
  "Calcul de toutes les variantes chiffrées de la déviation et de la vitesse de sortie, avec les valeurs arrondies que l'élève a sous les yeux.",
  "Les trois simulateurs : cas limites, défis, rechargement de la page, affichage sur téléphone.",
  "Non testé : Safari sur iPhone, lecteur d'écran réel, glisser au doigt, série 1 jouée en entier. Les exercices ont été relus, mais seul l'exercice 12 a été joué."
 ],
 "props": [
  {
   "id": "CU-01",
   "t": "Des réponses justes refusées à cause de la date arrondie",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La question précédente demande t<sub>S</sub> avec 2 chiffres significatifs ; l'élève réutilise cette valeur, et sa déviation est refusée (tolérance 3 %).<br>Cours 4d, ℓ = 4 cm, v<sub>0</sub> = 3,0 × 10<sup>7</sup> m·s<sup>−1</sup>, E = 2,0 × 10<sup>4</sup> V·m<sup>−1</sup> : avec 1,3 × 10<sup>−9</sup> s, on trouve 3,0 mm. L'application attend 3,1 mm et refuse.<br>La correction écrit pourtant (1,3 × 10<sup>−9</sup>)<sup>2</sup>, qui donne bien 3,0.<br>Même problème dans la série 4 (« Déviation », ℓ = 5 cm : 5,1 mm refusé, 4,9 attendu).",
   "prop": "Choisir des valeurs qui tombent juste (t<sub>S</sub> = 2,0 ; 1,5 ; 2,5 × 10<sup>−9</sup> s), et accepter aussi le résultat obtenu avec la valeur arrondie affichée. Même règle pour la vitesse de sortie (module 5), où la correction affichée ne redonne pas toujours son résultat.",
   "ou": "modules/module_4d_cours.html, module_4_questions.html, module_5a_cours.html, module_5_questions.html",
   "page": "modules/module_4d_cours.html"
  },
  {
   "id": "CU-02",
   "t": "La bonne réponse est presque toujours la première",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Exercices : 52 bonnes réponses sur 53 QCM sont en première position.<br>Série 5 : 36 sur 36 pour les QCM à trois choix.<br>Séries 3 et 4 : c'est aussi le cas des questions sur le sommet, la masse, la lecture de courbe, la trajectoire, le poids et la sortie du condensateur.<br>Même défaut dans presque tous les « À toi » des modules 3 à 5. Un élève peut réussir sans lire.",
   "prop": "Mélanger les choix, sauf quand l'ordre a un sens (haut / bas, oui / non). Pour ceux-là, varier la position de la bonne réponse.",
   "ou": "modules/exercices.js (fabrique « choix »), séries 3 à 5, cours 3a à 5b",
   "page": "modules/module_6.html"
  },
  {
   "id": "CU-03",
   "t": "Trois valeurs qui ne correspondent pas au calcul écrit",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Cours 3d, exemple 2 : « −9,81 × 1,05 + 3,21 = −7,04 ». Ce calcul donne −7,09 ; Δ vaut 49,5 et non 49,6.<br>Exercice 12 b) : le champ de réponse affiche 8,3 × 10<sup>−14</sup> N et la correction, juste en dessous, 8,4 × 10<sup>−14</sup> N ; le produit écrit (1,60 × 10<sup>−19</sup> × 5,2 × 10<sup>5</sup>) donne 8,3.",
   "prop": "Reprendre ces calculs avec une valeur intermédiaire suffisamment précise, et écrire la même valeur partout.",
   "ou": "modules/module_3d_cours.html (exemple 2), modules/exercices.js (ex. 12)",
   "page": "modules/module_3d_cours.html"
  },
  {
   "id": "CU-04",
   "t": "Module 2 : la même aide pour toutes les erreurs",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Série du module 2 : les six mauvaises réponses d'une question reçoivent exactement le même message (« Trace le triangle rectangle… »). Un élève qui échange cos et sin et un élève qui se trompe de signe lisent la même phrase. C'est l'erreur la plus fréquente du chapitre.",
   "prop": "Un diagnostic par erreur : sin et cos échangés, signe oublié sur x, signe oublié sur y, coordonnées inversées. Surligner sur la figure le côté du triangle ou le sens de l'axe concerné.",
   "ou": "modules/coord.js",
   "page": "modules/module_2_questions.html"
  },
  {
   "id": "CU-05",
   "t": "Aucun lien vers la méthode par l'énergie",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le programme demande aussi d'exploiter l'énergie dans un champ uniforme. C'est traité dans « Énergie et travail » (cours 2d), qui renvoie vers cette application, mais l'inverse n'existe pas : ici, on lit seulement « on le comprendra avec l'énergie » (ex. 5) ou « elle se trouve très vite avec l'énergie » (ex. 7).",
   "prop": "Ajouter un lien vers le cours correspondant d'« Énergie et travail » à la fin du cours 5a et dans les corrections des exercices 5, 7 et 12.",
   "ou": "modules/module_5a_cours.html, modules/exercices.js",
   "page": "modules/module_5a_cours.html"
  },
  {
   "id": "CU-06",
   "t": "Chiffres significatifs perdus dans les énoncés",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les énoncés tirés au hasard perdent leurs zéros : « ℓ = 4 cm », « L = 5 cm », « v<sub>0</sub> = 5 m·s<sup>−1</sup> », alors que les exemples du cours écrivent 5,0 et que l'on demande 2 chiffres significatifs.<br>À l'inverse, « 1 286 » s'affiche quand 3 chiffres significatifs sont demandés (module 2, E = 1 500).",
   "prop": "Afficher chaque donnée avec le nombre de chiffres significatifs voulu, et passer en écriture scientifique quand c'est nécessaire.",
   "ou": "modules/cu.js (cs), séries et « À toi » des modules 2 à 5",
   "page": "modules/module_4_questions.html"
  },
  {
   "id": "CU-07",
   "t": "Simulateur de tir : x(t) = 4,9 × 10⁻¹⁶ t pour un tir vertical",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Avec α = 90°, le simulateur affiche « x(t) = 4,9 × 10<sup>−16</sup> t » et « v<sub>x</sub> = 4,9 × 10<sup>−16</sup> », à côté de « tir vertical : x = 0 ». C'est une erreur d'arrondi de l'ordinateur.",
   "prop": "Afficher 0 pour toute valeur négligeable devant v<sub>0</sub> ou h.",
   "ou": "modules/tir.js",
   "page": "modules/module_3_simulation.html"
  },
  {
   "id": "CU-08",
   "t": "Simulateur de déviation : bilan contredit et diagnostic à l'envers",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le bilan annonce « F / P de l'ordre de 10<sup>12</sup> et plus ». Avec les réglages de départ (proton), l'onglet Valeurs affiche 1 × 10<sup>11</sup>, et 4 × 10<sup>9</sup> avec l'ion Na<sup>+</sup>.<br>Défi 4 : un élève qui laisse z<sub>S</sub> en millimètres trouve une masse 1 000 fois trop petite. Le conseil sur les unités ne s'affiche que pour une masse 1 000 fois trop grande.",
   "prop": "Écrire « au moins 10<sup>9</sup> dans les situations usuelles » et corriger le test des unités (0,0091 au lieu de 9 110).",
   "ou": "modules/deviation.js",
   "page": "modules/module_4_simulation.html"
  },
  {
   "id": "CU-09",
   "t": "Défis validés sans rien régler, puis perdus",
   "type": "Fonctionnalité",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Tir, défi 5 : le bouton « Essayer » suffit à le valider.<br>Accélérateur : le premier lancer avec les réglages de départ valide le défi 1, et choisir « Fréquence fixe » sans toucher à la fréquence valide le défi 5 (la fréquence de départ est déjà la bonne).<br>Ouvrir l'onglet « Bilan » coche la page comme faite, sans aucun défi.<br>Les défis réussis disparaissent au rechargement.",
   "prop": "Partir de réglages qui ne donnent pas la solution, demander une observation (question courte) après « Essayer », ne cocher la page qu'après les défis, et garder les défis réussis dans le navigateur.",
   "ou": "modules/sim.js, tir.js, deviation.js, accelerateur.js",
   "page": "modules/module_5_simulation.html"
  },
  {
   "id": "CU-10",
   "t": "Accélérateur : des vitesses proches de celle de la lumière, sans avertissement",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Électron, U = 20 kV, 8 étages : l'animation affiche 2,37 × 10<sup>8</sup> m·s<sup>−1</sup>, soit 79 % de la vitesse de la lumière. La formule ½ m v<sup>2</sup> = eU n'est plus valable à cette vitesse (environ 65 % en réalité). Rien ne le signale.",
   "prop": "Afficher au-delà de 10 % de c : « À cette vitesse, la mécanique de Newton ne suffit plus : la vitesse réelle est plus faible. »",
   "ou": "modules/accelerateur.js, une phrase dans modules/module_5b_cours.html",
   "page": "modules/module_5_simulation.html"
  },
  {
   "id": "CU-11",
   "t": "Une étape par ligne dans les démonstrations et les corrections",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Beaucoup de calculs s'enchaînent sur une ligne avec « ⟺ », « ; » ou « donc ». Par exemple cours 4d : « t<sub>S</sub> = … = 2,5 × 10<sup>−9</sup> s ; z<sub>S</sub> = … = 5,5 mm », ou la correction de l'exercice 14 b), qui tient en une seule phrase. Sur téléphone, c'est illisible.",
   "prop": "Réécrire les démonstrations, exemples et corrections avec une étape par ligne (relation, valeurs, résultat), comme dans « Lois de Newton ».",
   "ou": "cours 1, 3a à 5b, fiche 3, corrections des séries 3 à 5, modules/exercices.js",
   "page": "modules/module_4d_cours.html"
  },
  {
   "id": "CU-12",
   "t": "Le mouvement plan et la cible ne sont jamais évalués",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "« Montrer que le mouvement est plan » est au programme. Le cours le dit, mais aucune question ni aucun « À toi » ne le demande. De même, « le projectile atteint-il la cible ? » n'apparaît pas dans la série 3.",
   "prop": "Ajouter une question « Pourquoi le mouvement est-il plan ? » et une question « Passe-t-il au-dessus du mur ? » avec valeurs tirées au hasard, à la place des doublons de la proposition suivante.",
   "ou": "modules/module_3_questions.html, un « À toi » du cours 3c",
   "page": "modules/module_3_questions.html"
  },
  {
   "id": "CU-13",
   "t": "Séries 3 à 5 : questions en double ou toujours identiques",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Chaque série tire deux fois la même fabrique (« Vitesse de sortie », « Sens de la force », tir horizontal), parfois avec les mêmes valeurs.<br>Série 5 : quatre questions ne changent jamais (traduction, largeur, applications, indépendance). « Largeur » et « indépendance » posent la même question. « Applications » propose « ralentis » comme distracteur.",
   "prop": "Interdire deux tirages identiques, fusionner largeur et indépendance, varier les contextes. Remplacer « Applications » par une question chiffrée (radiothérapie, tube cathodique).",
   "ou": "modules/module_3_questions.html, module_4_questions.html, module_5_questions.html",
   "page": "modules/module_5_questions.html"
  },
  {
   "id": "CU-14",
   "t": "Fin de série : dire quoi revoir",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La fin de série donne la note et un lien « Revoir les cours » qui mène toujours au premier cours du module. L'élève ne sait pas quel thème retravailler.",
   "prop": "Afficher les thèmes ratés, avec un lien vers le cours correspondant, comme dans « Lois de Newton ».",
   "ou": "modules/cu.js, thèmes des séries 1 à 5",
   "page": "modules/module_3_questions.html"
  },
  {
   "id": "CU-15",
   "t": "Exercices : progression perdue au rechargement",
   "type": "Fonctionnalité",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "L'exercice 8 compte 9 questions, les exercices 11 et 12 en comptent 7. Si la page se recharge (téléphone mis en veille), tout est à refaire : seul un exercice terminé est enregistré.",
   "prop": "Garder les questions déjà faites et proposer « Reprendre à la question 5 ». Couper l'exercice 8 en deux parties, avec un bilan intermédiaire.",
   "ou": "modules/module_6.html, modules/exercices.js",
   "page": "modules/module_6.html"
  },
  {
   "id": "CU-16",
   "t": "Exercice 13 : une réponse exacte refusée",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Question a) : la réponse a = g + qE / m est refusée avec « Le poids est négligé ». L'énoncé ne le dit nulle part : la réponse refusée est donc la plus complète. Même oubli dans l'énoncé de l'exercice 12.",
   "prop": "Ajouter « Le poids est négligé » aux énoncés des exercices 12 et 13.",
   "ou": "modules/exercices.js",
   "page": "modules/module_6.html"
  },
  {
   "id": "CU-17",
   "t": "Écritures « 1t² » et « −1t »",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Quand le coefficient tiré vaut 1, le module 1 écrit « 1t<sup>2</sup> », « 1t + C » ou « −1t ».",
   "prop": "Écrire t<sup>2</sup>, t + C et −t.",
   "ou": "modules/module_1_cours.html, module_1_questions.html",
   "page": "modules/module_1_questions.html"
  },
  {
   "id": "CU-18",
   "t": "Égalités et grands nombres coupés en fin de ligne",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique trouve 301 espaces ordinaires autour de « = » et « / » dans les pages affichées : une égalité peut se couper en fin de ligne sur téléphone. Les nombres calculés supérieurs à 1 000 ont le même défaut entre le « 1 » et le « 000 ».",
   "prop": "Passer l'outil de correction du dépôt sur toute l'application, mettre une espace insécable dans les nombres (fonction fmt), puis contrôler les pages affichées.",
   "ou": "toute l'application",
   "page": "modules/module_3a_cours.html"
  },
  {
   "id": "CU-19",
   "t": "Lisibilité des figures sur téléphone",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Cours 5b : les légendes des trois figures (« filament », « anneau », « tumeur visée »…) font 9 à 10 px à 390 px de large.<br>Simulateur de déviation : « U = 400 V » est barré par la ligne pointillée de l'axe.",
   "prop": "Porter les légendes à 12 px au moins et décaler l'étiquette de U.",
   "ou": "modules/module_5b_cours.html, modules/deviation.js",
   "page": "modules/module_5b_cours.html"
  }
 ]
};
