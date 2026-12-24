window.AUDIT = {
 "dossier": "force-acides-bases",
 "serie": "audit2",
 "titre": "Second audit : Force des acides et des bases",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "244 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "FA2-01",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>série 4 : (7,9 × 10<sup>−4</sup>)<sup>2</sup> / (1,0 × 10<sup>−2</sup> − 7,9 × 10<sup>−4</sup>) = 6,9 × 10<sup>−5</sup> (on trouve 6,8 × 10<sup>−5</sup>)</li><li>cours 4b, exemple : (10<sup>−4,8</sup>)<sup>2</sup> + 4 × 10<sup>−4,8</sup> × 3,0 × 10<sup>−4</sup> = 1,92 × 10<sup>−8</sup> (on trouve 1,93 × 10<sup>−8</sup>)</li><li>cours 4b, À toi : (1,6 × 10<sup>−4</sup>)<sup>2</sup> + 4 × 1,6 × 10<sup>−4</sup> × 1,0 × 10<sup>−2</sup> = 6,36 × 10<sup>−6</sup> (on trouve 6,43 × 10<sup>−6</sup>)</li></ul>",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_4_questions.html, module_4b_cours.html",
   "page": "modules/module_4b_cours.html",
   "commit": "8361392 c840724",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Série 4 : calcul écrit avec 10<sup>−pH</sup>. Cours 4b : 1,93 × 10<sup>−8</sup> dans l'exemple, 10<sup>−3,8</sup> dans « À toi »."
  },
  {
   "id": "FA2-02",
   "t": "Quotients de puissances de 10 écrits sans parenthèses",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "13 endroits : fiche 1, séries 1, 2 et 4, exercices. Tapée telle quelle à la calculatrice, l'écriture <b>1,0 × 10<sup>−14</sup> / 5,0 × 10<sup>−3</sup></b> donne un résultat faux : la division ne porte que sur le premier nombre du dénominateur (sauf avec la touche ×10<sup>x</sup>).",
   "prop": "Écrire une vraie fraction, ou des parenthèses autour du dénominateur, comme le fait déjà l'application « Ondes électromagnétiques ».",
   "ou": "fiche_1.html, module_1_questions.html, module_2_questions.html, module_4_questions.html, module_5.html",
   "page": "modules/module_4_questions.html",
   "commit": "ddec6b3 f2e7002",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Dénominateurs entre parenthèses ou en fraction partout où l'écriture prêtait à confusion. Deux logarithmes des exercices compris."
  }
 ],
 "phase": "resultat"
};
