window.AUDIT = {
 "dossier": "cinetique-chimique",
 "serie": "audit2",
 "titre": "Second audit : Cinétique chimique",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p><p><b>Audit complémentaire du 24 décembre 2026 : 1 proposition de plus</b> (CC2-03), aucune de priorité haute.</p><p><b>Priorités hautes et moyennes appliquées (1). 2 propositions de priorité basse attendent ton choix.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "494 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "CC2-01",
   "t": "Le point A écrit sur le titre de l'axe",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Exercices, courbe des ions fer(III) avec deux tangentes : la lettre A recouvre « [Fe<sup>3+</sup>] (mmol/L) ».",
   "prop": "Écrire A à gauche du point, ou remonter le titre de l'axe.",
   "ou": "module_5.html, courbe des ions fer(III)",
   "page": "modules/module_5.html",
   "commit": "",
   "avant": "captures/01.jpg",
   "apres": ""
  },
  {
   "id": "CC2-02",
   "t": "Lien vers une autre application dans la même fenêtre",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Cours 1a : lien vers « Analyse physique ». L'élève quitte la page et perd sa progression dans le cours. La charte (§5) demande un nouvel onglet.",
   "prop": "Ajouter <code>target=\"_blank\" rel=\"noopener\"</code>.",
   "ou": "modules/module_1a_cours.html",
   "page": "modules/module_1a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "CC2-03",
   "t": "Du code s'affiche à la place des guillemets",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "L'élève lit « onglet «${NB}Courbes${NB}» » dans la simulation 2 (onglet Mesures, courbe d'absorbance ou de conductivité). Même oubli dans l'aide de l'atelier des mécanismes : « aide${NB}: ».",
   "prop": "Remplacer les apostrophes par des accents graves autour du texte.",
   "ou": "atelier-courbe.js, ligne 208 ; atelier-meca.js, ligne 113",
   "page": "modules/module_2_simulation.html",
   "commit": "8d085f5",
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "« onglet « Courbes » » et « aide : » s'affichent normalement."
  }
 ]
};
