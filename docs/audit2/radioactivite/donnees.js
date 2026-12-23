window.AUDIT = {
 "dossier": "radioactivite",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 12 : Radioactivité",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "221 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "RA2-01",
   "t": "« Le uranium », « Le azote », « Le iode »",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 2 : l'article n'est jamais élidé. « Le uranium 235 est radioactif α », et aussi azote, oxygène, hydrogène, iode, américium.",
   "prop": "« L'uranium 235 », « L'azote 12 », « L'iode 131 »…",
   "ou": "module_2_questions.html, ligne 60",
   "page": "modules/module_2_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "RA2-02",
   "t": "La bonne réponse est toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "6 questions à trois choix ou plus gardent un ordre fixe avec la bonne réponse en tête (<code>melanger: false</code>). Un élève qui touche le premier bouton a juste à chaque fois.<ul><li>module_1_simulation.html : « 6. Le rayonnement γ (gamma) est-il visible ? » (l. 141)</li><li>module_2b_cours.html : « Cette équation est-elle juste ? » (l. 62) ; « Qu'est-ce qui est émis ? » (l. 109)</li><li>module_4_questions.html : « Au bout de deux demi-vies, il reste : » (l. 111)</li><li>module_4a_cours.html : « Au bout d'une demi-vie, le nombre de noyaux radioactifs restants est : » (l. 56)</li><li>module_5b_cours.html : « Quelle fonction annule ex ? » (l. 94)</li></ul>",
   "prop": "Laisser le mélange par défaut. Quand un ordre logique est utile (augmente, diminue, ne change pas), garder cet ordre mais ne pas toujours commencer par la bonne réponse.",
   "ou": "module_1_simulation.html, module_2b_cours.html, module_4_questions.html, module_4a_cours.html, module_5b_cours.html",
   "page": "modules/module_1_simulation.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
