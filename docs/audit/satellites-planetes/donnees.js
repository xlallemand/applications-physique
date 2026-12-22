// Audit de satellites-planetes : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "satellites-planetes",
 "titre": "Audit : satellites et planètes",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>Physique juste, démonstrations claires, deux simulateurs réussis : la meilleure des trois applications de ce lot. 14 propositions.</b></p><p>La priorité est pédagogique : dans les exercices, aucune mauvaise réponse à un choix n'est expliquée, et dans les séries la bonne réponse est presque toujours la première.</p>",
 "verifie": [
  "Lecture complète des 7 pages de cours, des 2 séries, des 13 exercices et des défis des deux simulateurs. Aucune erreur de physique trouvée.",
  "15 pages ouvertes à 1280 px et 390 px : aucune erreur, aucun débordement, cours entièrement dépliés.",
  "6 passages de chaque série en affichant les réponses ; une mauvaise réponse jouée dans l'exercice 1.",
  "Simulateurs : état de départ et bouton « Essayer » des 16 défis. Aucun n'est validé d'avance, sauf le défi 5 du premier (voir plus bas).",
  "Les autres mauvaises réponses ont été vérifiées dans le code, pas jouées une par une.",
  "Non testé : Safari sur iPhone, lecteur d'écran réel, éditeur d'équations au doigt, lien vers la vidéo du CEA."
 ],
 "props": [
  {
   "id": "SP-01",
   "t": "Exercices : aucune mauvaise réponse n'est expliquée",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Les 13 exercices contiennent 47 questions à choix. Aucune n'a d'explication d'erreur : l'élève lit seulement « Ce n'est pas ça. », puis « Voir la correction ». Pourtant les mauvais choix sont bien pensés (h au lieu de R + h, m non simplifiée, distance pas au carré).",
   "prop": "Écrire une phrase par mauvais choix, comme dans les cours et les séries. Par exemple : « La distance se mesure depuis le centre de la Terre : R<sub>T</sub> + h. »",
   "ou": "modules/exercices.js",
   "page": "modules/module_3.html"
  },
  {
   "id": "SP-02",
   "t": "Séries : la bonne réponse est presque toujours la première",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 1 : 24 bonnes réponses sur 24 sont en première position. Série 2 : 22 sur 24. C'est pareil dans presque tous les « À toi » des cours. Les exercices, eux, mélangent déjà les choix.",
   "prop": "Mélanger les choix partout, sauf quand l'ordre a un sens (périhélie / aphélie…).",
   "ou": "séries 1 et 2, cours 1a à 2c",
   "page": "modules/module_1_questions.html"
  },
  {
   "id": "SP-03",
   "t": "Satellite géostationnaire demandé avant d'être appris",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La série 1 demande les conditions d'une orbite géostationnaire (plan de l'équateur, sens, période). Cette notion n'est expliquée qu'à la fin du module 2, au cours 2c.",
   "prop": "Déplacer la question dans la série 2. La remplacer dans la série 1 par une question sur le référentiel et le bilan des forces, jamais interrogés dans les séries.",
   "ou": "modules/module_1_questions.html, module_2_questions.html",
   "page": "modules/module_1_questions.html"
  },
  {
   "id": "SP-04",
   "t": "La démonstration complète n'est jamais refaite par l'élève",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "De la seconde loi de Newton jusqu'à T<sup>2</sup> / r<sup>3</sup>, la démonstration est le cœur du chapitre au bac. L'élève la lit, puis répond à des choix étape par étape, sur des morceaux séparés. Il n'a jamais à retrouver l'enchaînement.",
   "prop": "Ajouter un exercice « Reconstruis la démonstration » : remettre les étapes dans l'ordre (système et référentiel, force, seconde loi, repère de Frenet, v, T, T<sup>2</sup> / r<sup>3</sup>), avec deux étapes intruses et une explication si l'ordre est faux.",
   "ou": "modules/module_1_questions.html ou modules/exercices.js",
   "page": "modules/module_1c_cours.html"
  },
  {
   "id": "SP-05",
   "t": "Racines cubiques difficiles à lire",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les racines carrées ont une barre qui couvre toute la fraction. Les racines cubiques sont un petit « ∛ » collé devant : on ne voit pas si 4π<sup>2</sup> est sous la racine.",
   "prop": "Dessiner la racine cubique comme la racine carrée, avec un petit 3, partout où elle apparaît.",
   "ou": "modules/sp.js, cours 2b et 2c, série 2, exercice C",
   "page": "modules/module_2c_cours.html"
  },
  {
   "id": "SP-06",
   "t": "Fin de série : dire quoi revoir",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La fin de série donne la note et des numéros de question, puis un lien « Revoir les cours » qui mène toujours au premier cours du module.",
   "prop": "Afficher les thèmes ratés, avec un lien vers le cours correspondant, comme dans « Lois de Newton ».",
   "ou": "modules/sp.js, thèmes des séries",
   "page": "modules/module_2_questions.html"
  },
  {
   "id": "SP-07",
   "t": "Progression perdue au rechargement",
   "type": "Fonctionnalité",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Exercices 2 et 10 : 9 questions chacun ; si la page se recharge, tout est à refaire. Les défis réussis des deux simulateurs disparaissent aussi. À l'inverse, ouvrir l'onglet « Bilan » suffit à cocher la page, sans aucun défi.",
   "prop": "Garder les questions et les défis réussis dans le navigateur, proposer « Reprendre à la question 5 », et ne cocher la page qu'après les défis.",
   "ou": "modules/module_3.html, sim.js, orbite.js, kepler.js",
   "page": "modules/module_3.html"
  },
  {
   "id": "SP-08",
   "t": "Animation de Kepler : les petites planètes sont toutes sur l'origine",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Onglet Périodes, avec les huit planètes : Neptune impose l'échelle (a<sup>3</sup> ≈ 9 × 10<sup>37</sup> m<sup>3</sup>). De Mercure à Jupiter, les points sont confondus avec l'origine : l'alignement ne se voit que sur trois points.",
   "prop": "Ajouter un bouton « Zoom : planètes telluriques », qui montre que Mercure, Vénus, la Terre et Mars sont sur la même droite.",
   "ou": "modules/kepler.js",
   "page": "modules/module_2_simulation.html"
  },
  {
   "id": "SP-09",
   "t": "Tester les lois de Kepler avec un programme",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Le programme demande d'exploiter des données astronomiques avec un langage de programmation pour tester les 2<sup>e</sup> et 3<sup>e</sup> lois de Kepler. L'application le fait à la souris, sans jamais montrer de programme.",
   "prop": "Ajouter au cours 2b un court programme Python commenté (T<sup>2</sup> en fonction de a<sup>3</sup>, droite modélisée), à copier, avec deux questions : à quoi sert telle ligne, que vaut la masse du Soleil ?",
   "ou": "modules/module_2b_cours.html",
   "page": "modules/module_2b_cours.html"
  },
  {
   "id": "SP-10",
   "t": "Chiffres significatifs des données et des résultats",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Mercure : « 46 millions de km » à côté de 69,8. Uranus : « 84 ans » à côté de 164,8. À l'inverse, le demi-grand axe de Saturne s'affiche 1 433,55 alors que les données ont une seule décimale.",
   "prop": "Écrire 46,0 et 84,0, et arrondir les résultats comme les données.",
   "ou": "modules/module_2_questions.html, module_2a_cours.html",
   "page": "modules/module_2_questions.html"
  },
  {
   "id": "SP-11",
   "t": "Simulateur : le défi 5 se valide avec « Essayer »",
   "type": "Fonctionnalité",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Après le défi 3, le bouton « Essayer » du défi 5 incline lui-même l'orbite : le défi est validé aussitôt, avant que l'élève ait observé quoi que ce soit.",
   "prop": "Laisser l'élève incliner l'orbite, puis lui demander si le satellite reste au-dessus du même point (oui / non).",
   "ou": "modules/orbite.js",
   "page": "modules/module_1_simulation.html"
  },
  {
   "id": "SP-12",
   "t": "Égalités et grands nombres coupés en fin de ligne",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique trouve 120 espaces ordinaires autour de « = » et « / ». Les grands nombres (« 20 200 km ») contiennent aussi une espace ordinaire.",
   "prop": "Passer l'outil de correction du dépôt, mettre une espace insécable dans les nombres (fonction fmt), puis contrôler les pages affichées.",
   "ou": "toute l'application, modules/sp.js",
   "page": "modules/module_2c_cours.html"
  },
  {
   "id": "SP-13",
   "t": "Lisibilité des figures sur téléphone",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "« Périhélie » et « aphélie » s'affichent à 8 px (cours 2a). Les graduations du graphique du cours 2b et les légendes du satellite géostationnaire (2c) font 9 px.",
   "prop": "Porter ces textes à 12 px au moins sur téléphone.",
   "ou": "modules/figures.js",
   "page": "modules/module_2a_cours.html"
  },
  {
   "id": "SP-14",
   "t": "Petites retouches",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "ISS : v = 7,66 × 10<sup>3</sup> m·s<sup>−1</sup> et a = 8,67 m·s<sup>−2</sup> au cours 1a, mais 7,67 × 10<sup>3</sup> et 8,69 aux cours 1c et 1d.<br>Exercice 8 : « hiver » et « été » sans préciser l'hémisphère Nord.",
   "prop": "Prendre les mêmes valeurs partout et ajouter « dans l'hémisphère Nord ».",
   "ou": "modules/module_1a_cours.html, modules/exercices.js",
   "page": "modules/module_1a_cours.html"
  }
 ]
};
