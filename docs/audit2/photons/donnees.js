window.AUDIT = {
 "dossier": "photons",
 "serie": "audit2",
 "titre": "Second audit : Photons et effet photoélectrique",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>4 propositions</b>, aucune de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "81 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "PH2-01",
   "t": "Schémas : texte coupé, niveau caché",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 2 : « photon absorbé » recouvre le nom du niveau E<sub>3</sub>, celui que l'élève doit lire (transition E<sub>2</sub> → E<sub>3</sub> du sodium). Cours 1a : « électroscope déchargé » et « Lame de zinc » sont coupés à droite.",
   "prop": "Écrire « photon absorbé » à droite de la flèche ; élargir la figure du cours 1a.",
   "ou": "module_2_questions.html, module_1a_cours.html",
   "page": "modules/module_2_questions.html",
   "commit": "",
   "avant": "captures/01.jpg",
   "apres": ""
  },
  {
   "id": "PH2-02",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>cours 2b : 24 × 17 = 400,8 W (on trouve 408 W : l'intensité est arrondie à l'écran)</li><li>exercice 4 : 1,16 × 10<sup>−18</sup> − 4,48 × 10<sup>−19</sup> ≈ 7,15 × 10<sup>−19</sup> J (on trouve 7,12 × 10<sup>−19</sup> J)</li><li>série 2 : hc / (1,07 × 10<sup>−18</sup>) ≈ 1,85 × 10<sup>−7</sup> m (on trouve 1,86 × 10<sup>−7</sup> m)</li></ul>",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_2b_cours.html, module_3.html (exercice 4), module_2_questions.html",
   "page": "modules/module_2b_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PH2-03",
   "t": "La bonne réponse est toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "4 questions à trois choix ou plus gardent un ordre fixe avec la bonne réponse en tête (<code>melanger: false</code>). Un élève qui touche le premier bouton a juste à chaque fois.<ul><li>module_1a_cours.html : « L'effet photoélectrique, c'est : » (l. 55) ; « Expérience de Hallwachs : pourquoi les feuilles de l'électroscope retombent-elles quand on éclaire la lame de zinc aux UV ? » (l. 59)</li><li>module_1b_cours.html : « Une lumière rouge très intense n'arrache aucun électron au zinc. Pour Einstein, c'est parce que : » (l. 57) ; « Pour Einstein, augmenter l'intensité de la lumière, c'est augmenter : » (l. 61)</li></ul>",
   "prop": "Laisser le mélange par défaut. Quand un ordre logique est utile (augmente, diminue, ne change pas), garder cet ordre mais ne pas toujours commencer par la bonne réponse.",
   "ou": "module_1a_cours.html, module_1b_cours.html",
   "page": "modules/module_1a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PH2-04",
   "t": "Lien vers une autre application dans la même fenêtre",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Cours 2b : lien vers « Énergie lumineuse ». L'élève quitte la page et perd sa progression dans le cours. La charte (§5) demande un nouvel onglet.",
   "prop": "Ajouter <code>target=\"_blank\" rel=\"noopener\"</code>.",
   "ou": "modules/module_2b_cours.html",
   "page": "modules/module_2b_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
