window.AUDIT = {
 "dossier": "ondes-sonores",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 18 : Ondes sonores",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, dont 1 de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "203 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "SN2-01",
   "t": "Une réponse bien arrondie est refusée",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 3, intensité I<sub>2</sub> : la correction écrit 1,0 × 10<sup>−12</sup> × 10<sup>81 / 10</sup> ≈ 1,3 × 10<sup>−4</sup> W·m<sup>−2</sup>, et 1,3 × 10<sup>−4</sup> est refusé (valeur 1,26). Même chose à chaque niveau qui finit par 1 dB. 26 tirages sur 300.",
   "prop": "Reprendre dans le moteur de l'application la règle déjà en place dans le moteur commun des cours (<code>bienArrondi</code> dans <code>assets/cours.js</code>) : la valeur affichée par « Afficher la réponse » et tout arrondi correct au nombre de chiffres demandé sont acceptés.",
   "ou": "module_3_questions.html, lignes 42 et 107",
   "page": "modules/module_3_questions.html",
   "commit": "7d8e916",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Tout arrondi correct est accepté (au moins 2 chiffres significatifs), dans les quatre séries et dans les exercices. Contrôlé sur 150 tirages de chaque série : plus aucun refus."
  },
  {
   "id": "SN2-02",
   "t": "La bonne réponse est toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "7 questions à trois choix ou plus gardent un ordre fixe avec la bonne réponse en tête (<code>melanger: false</code>). Un élève qui touche le premier bouton a juste à chaque fois.<ul><li>module_2_simulation.html : « Combien de raies le spectre a-t-il ? » (l. 209) ; « De … à …, le son devient : » (l. 238)</li><li>module_3a_cours.html : « On s'éloigne d'une enceinte. L'intensité sonore reçue : » (l. 67) ; « D'après la figure, à la distance 2r, sur quelle surface la puissance de la source se répartit-elle ? » (l. 71) ; « Pourquoi l'intensité sonore diminue-t-elle quand on s'éloigne de la source ? » (l. 75)</li><li>module_4a_cours.html : « Sur l'axe, le milieu (en longueur) entre 100 Hz et 1 000 Hz correspond à environ : » (l. 112) ; « Quels sons cette personne entend-elle le moins bien ? » (l. 157)</li></ul>",
   "prop": "Laisser le mélange par défaut. Quand un ordre logique est utile (augmente, diminue, ne change pas), garder cet ordre mais ne pas toujours commencer par la bonne réponse.",
   "ou": "module_2_simulation.html, module_3a_cours.html, module_4a_cours.html",
   "page": "modules/module_2_simulation.html",
   "commit": "c1057dc edd30dc",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Ordre des choix mélangé à chaque affichage ; un ordre logique est gardé quand il est utile, sans commencer toujours par la bonne réponse. Séries comprises."
  }
 ],
 "phase": "resultat"
};
