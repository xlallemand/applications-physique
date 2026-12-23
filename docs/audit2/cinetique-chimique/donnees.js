window.AUDIT = {
 "dossier": "cinetique-chimique",
 "serie": "audit2",
 "titre": "Second audit : Cinétique chimique",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "494 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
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
  }
 ]
};
