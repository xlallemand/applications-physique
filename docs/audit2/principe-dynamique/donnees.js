window.AUDIT = {
 "dossier": "principe-dynamique",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 6 : Principe fondamental de la dynamique",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "173 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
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
   "id": "PD2-01",
   "t": "« l'accélération de le satellite », « sans soucis d'échelle »",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 3 : contraction oubliée. Exercices : « sans soucis d'échelle » est écrit trois fois.",
   "prop": "« du satellite » ; « sans souci d'échelle » (à corriger aussi sur la feuille papier si elle porte la même faute).",
   "ou": "module_3_questions.html, ligne 102 ; exercices.js, lignes 153, 188 et 205",
   "page": "modules/module_3_questions.html",
   "commit": "f94fd04",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« du satellite » dans la série 3 ; « sans souci d'échelle » aux trois endroits (à corriger aussi sur la feuille)."
  },
  {
   "id": "PD2-02",
   "t": "Légende de la voiture coupée des deux côtés",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Exercices : « Voiture qui freine (elle roule vers la gauche) » dépasse de la figure à gauche et à droite.",
   "prop": "Écrire la légende sur deux lignes.",
   "ou": "module_5.html, voiture qui freine",
   "page": "modules/module_5.html",
   "commit": "9e516c2 ca80ba3",
   "avant": "captures/02.jpg",
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Légende sur deux lignes ; celle de la balle qui tombe, coupée en bas, est corrigée aussi."
  }
 ],
 "phase": "resultat"
};
