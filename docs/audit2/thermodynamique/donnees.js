window.AUDIT = {
 "dossier": "thermodynamique",
 "serie": "audit2",
 "titre": "Second audit : Thermodynamique",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>5 propositions</b>, aucune de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "207 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "TH2-01",
   "t": "« l'intérieur de le réfrigérateur »",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 3 : la contraction manque.",
   "prop": "« l'intérieur du réfrigérateur ».",
   "ou": "module_3_questions.html, ligne 34",
   "page": "modules/module_3_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "TH2-02",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>exercice 2 : Δn = 0,13 − 8,9 × 10<sup>−2</sup> = 4,4 × 10<sup>−2</sup> mol (on trouve 4,1 × 10<sup>−2</sup> mol, donc 0,16 g au lieu de 0,18 g)</li></ul>",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_6.html, exercice 2",
   "page": "modules/module_6.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "TH2-03",
   "t": "Quotients de puissances de 10 écrits sans parenthèses",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "7 endroits dans les exercices. Tapée telle quelle à la calculatrice, l'écriture <b>5,9 × 10<sup>−4</sup> / 2,5 × 10<sup>−2</sup></b> donne un résultat faux : la division ne porte que sur le premier nombre du dénominateur (sauf avec la touche ×10<sup>x</sup>).",
   "prop": "Écrire une vraie fraction, ou des parenthèses autour du dénominateur, comme le fait déjà l'application « Ondes électromagnétiques ».",
   "ou": "module_6.html",
   "page": "modules/module_6.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "TH2-04",
   "t": "« agitation forte, chocs violents » coupé",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Cours 1a : la légende du gaz chaud est coupée au bord de la figure.",
   "prop": "Écrire la légende sur deux lignes.",
   "ou": "module_1a_cours.html, partie 1",
   "page": "modules/module_1a_cours.html",
   "commit": "",
   "avant": "captures/04.jpg",
   "apres": ""
  },
  {
   "id": "TH2-05",
   "t": "Lien vers une autre application dans la même fenêtre",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Cours 1b : lien vers « Gaz parfait » ; cours 3 : lien vers « Transferts thermiques ». L'élève quitte la page et perd sa progression dans le cours. La charte (§5) demande un nouvel onglet.",
   "prop": "Ajouter <code>target=\"_blank\" rel=\"noopener\"</code>.",
   "ou": "modules/module_1b_cours.html",
   "page": "modules/module_1b_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
