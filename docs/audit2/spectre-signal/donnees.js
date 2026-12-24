window.AUDIT = {
 "dossier": "spectre-signal",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 17 : Spectre d'un signal périodique",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "113 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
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
   "id": "SS2-01",
   "t": "« La bande passante de une ligne téléphonique »",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 3 : « de une ligne téléphonique », « de un petit haut-parleur ».",
   "prop": "« d'une ligne téléphonique », « d'un petit haut-parleur ».",
   "ou": "module_3_questions.html, ligne 90",
   "page": "modules/module_3_questions.html",
   "commit": "328d84d",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« d'une ligne téléphonique », « d'un petit haut-parleur »."
  },
  {
   "id": "SS2-02",
   "t": "La bonne réponse est toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "4 questions à trois choix ou plus gardent un ordre fixe avec la bonne réponse en tête (<code>melanger: false</code>). Un élève qui touche le premier bouton a juste à chaque fois.<ul><li>module_1_cours.html : « Que vaut sa composante continue … ? » (l. 131)</li><li>module_1_simulation.html : « Combien de raies le spectre a-t-il ? » (l. 160) ; « La droite en pointillés est la valeur moyenne du signal. Que vaut-elle ? » (l. 198)</li><li>module_2b_cours.html : « Une raie à 500 Hz peut-elle apparaître dans son spectre ? » (l. 85)</li></ul>",
   "prop": "Laisser le mélange par défaut. Quand un ordre logique est utile (augmente, diminue, ne change pas), garder cet ordre mais ne pas toujours commencer par la bonne réponse.",
   "ou": "module_1_cours.html, module_1_simulation.html, module_2b_cours.html",
   "page": "modules/module_1_cours.html",
   "commit": "4915c08 ba72d41",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Ordre des choix mélangé à chaque affichage ; un ordre logique est gardé quand il est utile, sans commencer toujours par la bonne réponse. Séries comprises."
  }
 ],
 "phase": "resultat"
};
