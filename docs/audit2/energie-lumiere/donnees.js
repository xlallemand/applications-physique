window.AUDIT = {
 "dossier": "energie-lumiere",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 10 : Énergie transportée par la lumière",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p><p><b>Audit complémentaire du 24 décembre 2026 : 1 proposition de plus</b> (LU2-03), aucune de priorité haute.</p><p><b>Priorités hautes et moyennes appliquées (2). 1 proposition de priorité basse attend ton choix.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "107 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs. Le code des simulateurs n'a pas été relu.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "LU2-01",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>exercice 15 p. 131 : 342 × 2,2 × 10<sup>2</sup> ≈ 7,6 × 10<sup>4</sup> W (on trouve 7,5 × 10<sup>4</sup> W)</li></ul>Dans la fiche 3, deux quotients sont écrits sans parenthèses : « 3,00 × 10<sup>8</sup> / 107,7 × 10<sup>6</sup> ».",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_5.html, exercice 15 p. 131",
   "page": "modules/module_5.html",
   "commit": "513f1b7 1b3cfe5",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Exercice 15 : 342 × 223 ≈ 7,6 × 10<sup>4</sup> W. Fiche 3 : dénominateurs entre parenthèses."
  },
  {
   "id": "LU2-02",
   "t": "La bonne réponse est toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "4 questions à trois choix ou plus gardent un ordre fixe avec la bonne réponse en tête (<code>melanger: false</code>). Un élève qui touche le premier bouton a juste à chaque fois.<ul><li>module_1_simulation.html : « 5. Quelle est la technologie de cellules photovoltaïques la plus répandue ? (doc. 2) » (l. 106) ; « Est-ce la technologie la moins chère, ou la plus efficace ? » (l. 110)</li><li>module_3b_simulation.html : « Pour quelle autre théorie connais-tu Einstein ? » (l. 105) ; « 3. Quelle est la relation entre l'énergie d'un photon et la fréquence de l'onde lumineuse ? (doc. 2) » (l. 115)</li></ul>",
   "prop": "Laisser le mélange par défaut. Quand un ordre logique est utile (augmente, diminue, ne change pas), garder cet ordre mais ne pas toujours commencer par la bonne réponse.",
   "ou": "module_1_simulation.html, module_3b_simulation.html",
   "page": "modules/module_1_simulation.html",
   "commit": "ceb7c82 7ea4c8d",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Ordre des choix mélangé à chaque affichage ; un ordre logique est gardé quand il est utile, sans commencer toujours par la bonne réponse."
  },
  {
   "id": "LU2-03",
   "t": "Tension à vide : 18,5 affiché, 18,3 corrigé",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 4 : « Afficher la réponse » arrondit la tension au demi-volt (18,5 V), alors que la correction donne la valeur au dixième (18,3 V).",
   "prop": "Le même arrondi aux deux endroits.",
   "ou": "module_4_questions.html, ligne 74",
   "page": "modules/module_4_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
