window.AUDIT = {
 "dossier": "titrages",
 "serie": "audit2",
 "titre": "Second audit : Titrages",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p><p><b>Audit complémentaire du 24 décembre 2026 : 1 proposition de plus</b> (TI2-03), aucune de priorité haute.</p><p><b>Priorités hautes et moyennes appliquées (2). 1 proposition de priorité basse attend ton choix.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "249 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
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
   "id": "TI2-01",
   "t": "Phrases mal construites avec les indicateurs colorés",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 2 : « Le pH augmente : phénolphtaléine passe du incolore au rose », « la zone de hélianthine (3,1 – 4,4) est dans le saut ».",
   "prop": "« la phénolphtaléine passe de l'incolore au rose », « la zone de l'hélianthine ».",
   "ou": "module_2_questions.html, lignes 64, 71 et 75",
   "page": "modules/module_2_questions.html",
   "commit": "059943b",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« la phénolphtaléine passe de l'incolore au rose », « la zone de l'hélianthine »."
  },
  {
   "id": "TI2-02",
   "t": "Lien vers une autre application dans la même fenêtre",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Cours 2b : deux liens vers « Titrage pH-métrique ». L'élève quitte la page et perd sa progression dans le cours. La charte (§5) demande un nouvel onglet.",
   "prop": "Ajouter <code>target=\"_blank\" rel=\"noopener\"</code>.",
   "ou": "modules/module_2b_cours.html",
   "page": "modules/module_2b_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "TI2-03",
   "t": "Bulle « ? » coupée à droite sur téléphone",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "À 390 px, la bulle « Formule à connaître » s'ouvre à droite du « ? » et sort de l'écran : le bouton « Je ne la connais pas » est coupé, la page s'élargit de 98 à 149 px et la phrase est écartée en deux. Cours 1a, 1b, 2b et 2d, séries 1 et 2.",
   "prop": "Ouvrir la bulle sous la ligne, dans la largeur de l'écran.",
   "ou": "modules/ti.js, lignes 845 à 870 ; modules/ti.css, ligne 680",
   "page": "modules/module_1a_cours.html",
   "commit": "e664ebd",
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Sur téléphone, la bulle s'ouvre sous la phrase, dans la largeur de l'écran."
  }
 ]
};
