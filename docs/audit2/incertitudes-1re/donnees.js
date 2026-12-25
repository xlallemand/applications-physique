window.AUDIT = {
 "dossier": "incertitudes-1re",
 "serie": "audit2",
 "titre": "Second audit : Incertitudes de mesure (1re spé)",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, dont 1 de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "234 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs.",
  "Code des simulateurs, animations et outils interactifs relu en entier (24 décembre 2026).",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "IP2-01",
   "t": "Deux noms superposés sur l'axe des températures",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Exercices, identification d'un solide par sa température de fusion : « acétanilide » et « acide benzoïque » sont écrits l'un sur l'autre. Ce sont les deux espèces entre lesquelles il faut choisir.",
   "prop": "Décaler un des deux noms sur une seconde ligne.",
   "ou": "module_5.html, barre d'incertitude sur la température de fusion",
   "page": "modules/module_5.html",
   "commit": "6a1917e",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "« acide benzoïque » passe sur une seconde ligne. La règle vaut pour toutes les barres d'incertitude : deux noms de référence qui se touchent sont écrits sur deux étages, ce qui sert aussi à l'exercice sur le métal de la clé en 2de, sur téléphone. Les autres figures ne changent pas."
  },
  {
   "id": "IP2-02",
   "t": "« à cause de le temps de réaction »",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 1 : la bonne réponse dit « Toute mesure varie : ici, à cause de le temps de réaction de chacun ». La même question sert à l'application de 2<sup>de</sup>.",
   "prop": "« à cause du temps de réaction ».",
   "ou": "incertitudes/modules/banque.js, ligne 160 (fichier commun aux versions 2de et 1re)",
   "page": "modules/module_1_questions.html",
   "commit": "cb0f4d8",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« à cause du temps de réaction de chacun », dans les versions de 2<sup>de</sup> et de 1<sup>re</sup>."
  }
 ],
 "phase": "resultat"
};
