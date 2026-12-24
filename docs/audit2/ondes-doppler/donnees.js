window.AUDIT = {
 "dossier": "ondes-doppler",
 "serie": "audit2",
 "titre": "Second audit : Ondes sonores et effet Doppler",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "100 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "OD2-01",
   "t": "Textes coupés dans deux figures",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Cours 1a et fiche 1 : « signal en M » et « signal en M′ » sont coupés à gauche (on lit « gnal en M »). Cours 3d et fiche 3 : la parenthèse finale de « Spectre de référence (hydrogène au laboratoire) » sort de la figure.",
   "prop": "Élargir la zone de dessin à gauche ; écrire « Hydrogène au laboratoire » pour le spectre de référence.",
   "ou": "module_1a_cours.html, fiche_1.html, module_3d_cours.html, fiche_3.html",
   "page": "modules/module_1a_cours.html",
   "commit": "1dbd636",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "« signal en M » et « signal en M′ » entiers ; « Hydrogène au laboratoire » pour le spectre de référence."
  },
  {
   "id": "OD2-02",
   "t": "Diagramme du haut-parleur : « 30° » illisible",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Exercices : la légende « à distance constante » est écrite par-dessus la graduation 30° du diagramme d'émission, valeur utile à la lecture.",
   "prop": "Placer la légende sous le diagramme.",
   "ou": "module_4.html, diagramme d'émission du haut-parleur",
   "page": "modules/module_4.html",
   "commit": "6e68764",
   "avant": "captures/02.jpg",
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Légende placée sous le diagramme : toutes les graduations se lisent."
  }
 ],
 "phase": "resultat"
};
