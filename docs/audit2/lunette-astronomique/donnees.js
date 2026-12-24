window.AUDIT = {
 "dossier": "lunette-astronomique",
 "serie": "audit2",
 "titre": "Second audit : Lunette astronomique",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p><p><b>Toutes les propositions sont appliquées : vérifie-les ci-dessous.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "266 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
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
   "id": "LA2-01",
   "t": "La bonne réponse est toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "6 questions à trois choix ou plus gardent un ordre fixe avec la bonne réponse en tête (<code>melanger: false</code>). Un élève qui touche le premier bouton a juste à chaque fois.<ul><li>module_2_cours.html : « On observe la Lune. Les rayons issus d'un même point du bord de la Lune arrivent sur la lentille : » (l. 62) ; « Les rayons issus d'un point B sortent de la lentille parallèles entre eux. L'image B′ est : » (l. 64)</li><li>module_3a_cours.html : « Un œil normal voit net sans accommoder (sans fatigue) un objet : » (l. 56) ; « Pour qu'on l'observe sans fatigue, la lunette donne de l'astre une image : » (l. 58)</li><li>module_3d_cours.html : « Le cercle oculaire est l'image : » (l. 56) ; « Pour observer, on place la pupille de l'œil : » (l. 58)</li></ul>",
   "prop": "Laisser le mélange par défaut. Quand un ordre logique est utile (augmente, diminue, ne change pas), garder cet ordre mais ne pas toujours commencer par la bonne réponse.",
   "ou": "module_2_cours.html, module_3a_cours.html, module_3d_cours.html",
   "page": "modules/module_2_cours.html",
   "commit": "1927215",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Ordre des choix mélangé à chaque affichage ; un ordre logique est gardé quand il est utile, sans commencer toujours par la bonne réponse."
  },
  {
   "id": "LA2-02",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>série 3 : (3,47 × 10<sup>3</sup>) / (3,8 × 10<sup>5</sup>) ≈ 9,0 × 10<sup>−3</sup> rad (on trouve 9,1 × 10<sup>−3</sup> rad)</li></ul>",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_3_questions.html",
   "page": "modules/module_3_questions.html",
   "commit": "30a35a7",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Distances données avec trois chiffres : le calcul écrit donne le résultat affiché."
  }
 ],
 "phase": "resultat"
};
