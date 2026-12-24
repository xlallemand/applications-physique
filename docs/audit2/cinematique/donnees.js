window.AUDIT = {
 "dossier": "cinematique",
 "serie": "audit2",
 "titre": "Second audit : Cinématique",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>1 proposition</b>, aucune de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "490 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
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
   "id": "CI2-01",
   "t": "Chronophotographie : « départ » coupé",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le mot « départ » placé avant le premier point est coupé à gauche : on lit « art » ou « t » (cours 1, série 1, fiche 1). Dans la série 4d, le nom du vecteur v<sub>3</sub>, tracé en haut du quadrillage, est aussi presque entièrement coupé.",
   "prop": "Élargir la zone de dessin à gauche (et en haut pour le quadrillage).",
   "ou": "module_1_cours.html, module_1_questions.html, fiche_1.html, module_4d_questions.html",
   "page": "modules/module_1_questions.html",
   "commit": "b7dba61 dc2b161 1b3cfe5",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Le cadre s'élargit quand « départ » ou une flèche dépasse (y compris pour les trajectoires en parabole). Série 4d : quadrillage plus haut d'un carreau, nom du vecteur entier."
  },
  {
   "id": "CI2-02",
   "t": "Exercice 15 (parachute) : graphique et énoncé ne vont pas ensemble",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le graphique (50 m·s<sup>−1</sup> atteints, jusqu'à 50 s) correspond à environ 2 200 m de chute. L'énoncé fait chuter de 4 000 m à 1 000 m, soit 3 000 m.",
   "prop": "Écrire « de 4 000 m à 1 800 m » dans l'application, et sur ta feuille. « Refuser » garde les données actuelles.",
   "ou": "exercices.js, exercice 15",
   "page": "modules/module_6.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "relecture": true
  }
 ]
};
