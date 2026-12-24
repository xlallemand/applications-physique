window.AUDIT = {
 "dossier": "energie-nucleaire",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 13 : Énergie nucléaire",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>3 propositions</b>, aucune de priorité haute.</p><p><b>Priorités hautes et moyennes appliquées (1). 2 propositions de priorité basse attendent ton choix.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "91 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "NU2-01",
   "t": "Quotients de puissances de 10 écrits sans parenthèses",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "46 endroits, dans presque toutes les pages. Tapée telle quelle à la calculatrice, l'écriture <b>3,94 × 10<sup>−12</sup> / 1,60 × 10<sup>−13</sup></b> donne un résultat faux : la division ne porte que sur le premier nombre du dénominateur (sauf avec la touche ×10<sup>x</sup>).",
   "prop": "Écrire une vraie fraction, ou des parenthèses autour du dénominateur, comme le fait déjà l'application « Ondes électromagnétiques ».",
   "ou": "fiche_2, fiche_3, module_2b_cours, module_3a_cours, module_3b_cours, module_2_questions, module_3_questions, module_4",
   "page": "modules/module_2b_cours.html",
   "commit": "0a82ad0 a08b865",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Dénominateurs entre parenthèses ou en fraction partout où l'écriture prêtait à confusion. Fiches, cours, séries et exercices."
  },
  {
   "id": "NU2-02",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>série 3 : 1,50 × 10<sup>23</sup> × 3,94 × 10<sup>−12</sup> = 5,93 × 10<sup>11</sup> J (on trouve 5,91 × 10<sup>11</sup> J)</li></ul>",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_3_questions.html",
   "page": "modules/module_3_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "NU2-03",
   "t": "Fission : « neutron » et « neutrons » coupés",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Premier schéma du cours 1a et de la fiche 1 : le mot « neutron » est coupé à gauche et « neutrons » à droite.",
   "prop": "Élargir un peu la zone de dessin.",
   "ou": "module_1a_cours.html, fiche_1.html",
   "page": "modules/module_1a_cours.html",
   "commit": "",
   "avant": "captures/03.jpg",
   "apres": ""
  }
 ]
};
