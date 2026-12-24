window.AUDIT = {
 "dossier": "radioactivite",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 12 : Radioactivité",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p><p><b>Audit complémentaire du 24 décembre 2026 : 2 propositions de plus</b> (RA2-03 à RA2-04), dont 1 de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "221 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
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
  },
  {
   "id": "RA2-03",
   "t": "Deux réponses identiques, dont une comptée fausse",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 1, « Quel est son symbole ? » : quand le noyau a autant de neutrons que de protons (oxygène 16…), deux boutons sont strictement identiques. L'un est compté juste, l'autre faux. Observé dans 4 séries sur 60. La mauvaise réponse « N à la place de Z » devient la bonne quand N = Z.",
   "prop": "Ne proposer cette mauvaise réponse que si N est différent de Z, et la remplacer sinon par une autre (A + Z en haut, par exemple).",
   "ou": "module_1_questions.html, lignes 51 à 57 (qSymbole)",
   "page": "modules/module_1_questions.html",
   "commit": "",
   "avant": "captures/03.jpg",
   "apres": ""
  },
  {
   "id": "RA2-04",
   "t": "Activité du poisson et du corps humain en Bq/L",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le tableau d'activités donne « Poisson : 100 Bq/L » et « Corps humain : 120 Bq/L ». Ce ne sont pas des liquides : l'activité se rapporte à la masse, comme pour les pommes de terre (150 Bq/kg) dans le même tableau.",
   "prop": "Écrire Bq/kg pour ces deux lignes, et dans l'indication « 120 Bq/L, c'est le corps humain ». <b>À vérifier aussi sur le document papier</b> si le tableau en vient.",
   "ou": "module_1_cours.html, lignes 56 et 57 ; module_1_simulation.html, lignes 38, 39 et 117",
   "page": "modules/module_1_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
