window.AUDIT = {
 "dossier": "cinematique",
 "serie": "audit2",
 "titre": "Second audit : Cinématique",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>1 proposition</b>, aucune de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "490 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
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
   "commit": "",
   "avant": "captures/01.jpg",
   "apres": ""
  }
 ]
};
