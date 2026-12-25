window.AUDIT = {
 "dossier": "proportionnalite",
 "serie": "audit2",
 "titre": "Second audit : Proportionnalité",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>1 proposition</b>, aucune de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "218 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses. Non applicable aux modules 2, 3, 5, 6, 8 et 9.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs.",
  "Code des simulateurs, animations et outils interactifs relu en entier (24 décembre 2026).",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "PN2-01",
   "t": "« Un morceau de aluminium »",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Module 4 : élision oubliée.",
   "prop": "« Un morceau d'aluminium ».",
   "ou": "module_4.html, ligne 215",
   "page": "modules/module_4.html",
   "commit": "61d6bbbe",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« Un morceau d'aluminium »."
  },
  {
   "id": "PN2-02",
   "t": "Changer de méthode faisait oublier la réponse affichée",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible, déjà fait",
   "constat": "L'élève pouvait afficher la réponse de la première étape avec une méthode, changer de méthode, puis avoir quand même 2 points sur 2.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "module 2, série « Construire un calcul » (questions où tu choisis la méthode)",
   "page": "modules/module_6.html",
   "commit": "8cf35ab6",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Une réponse affichée compte 0 point, même si l'élève change ensuite de méthode, comme l'annonce le barème.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ]
};
