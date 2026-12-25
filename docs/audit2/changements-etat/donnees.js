window.AUDIT = {
 "dossier": "changements-etat",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 11 : Changements d'état et transferts thermiques",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, aucune de priorité haute.</p><p><b>Priorités hautes et moyennes appliquées (1). 1 proposition de priorité basse attend ton choix.</b></p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "324 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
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
   "id": "CE2-01",
   "t": "La bonne réponse est toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "16 questions à trois choix ou plus gardent un ordre fixe avec la bonne réponse en tête (<code>melanger: false</code>). Un élève qui touche le premier bouton a juste à chaque fois.<ul><li>module_1_cours.html : « Que vaut Lliquéfaction ? » (l. 92) ; « Une liaison hydrogène relie… » (l. 115) ; « Pourquoi les glaçons flottent-ils sur l'eau ? » (l. 120)</li><li>module_1_questions.html : « Que vaut L… ? » (l. 135) ; « Choisis la bonne liste. » (l. 148)</li><li>module_2_questions.html : « Quand la pression augmente, la température de vaporisation… » (l. 157)</li><li>module_2a_cours.html : « Que se passe-t-il au point triple ? » (l. 68) ; « Au point critique de l'eau (374 °C, 221 bar)… » (l. 78) ; « On augmente la pression d'un gaz, à température constante. Vers quel état va-t-il ? » (l. 128)</li><li>module_2b_cours.html : « Combien de changements d'état la flèche rencontre-t-elle, et lequel ? » (l. 55) ; « À quelle température l'eau bout-elle à 2 bar ? » (l. 60)</li><li>module_3_cours.html : « Quelle capacité thermique massique utilises-tu ? » (l. 97)</li><li>module_4_cours.html : « On chauffe de l'eau qui bout à 100 °C sous 1 bar. Pendant l'ébullition, sa température… » (l. 85) ; « Que se passe-t-il pendant le premier palier ? » (l. 90)</li><li>module_4_questions.html : « … la température du mélange glace + eau : » (l. 120) ; « Que se passe-t-il pendant le palier à 100 °C ? » (l. 124)</li></ul><br>En rejouant 6 fois chaque série, le premier bouton est le bon 52 fois sur 66 pour les questions à trois choix.",
   "prop": "Laisser le mélange par défaut. Quand un ordre logique est utile (augmente, diminue, ne change pas), garder cet ordre mais ne pas toujours commencer par la bonne réponse.",
   "ou": "module_1_cours.html, module_1_questions.html, module_2_questions.html, module_2a_cours.html, module_2b_cours.html, module_3_cours.html, module_4_cours.html, module_4_questions.html",
   "page": "modules/module_1_cours.html",
   "commit": "a027f1aa a6a47b16",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Ordre des choix mélangé à chaque affichage ; un ordre logique est gardé quand il est utile, sans commencer toujours par la bonne réponse. Séries comprises.",
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "CE2-02",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>série 5 : −3,44 × 10<sup>4</sup> − 4,67 × 10<sup>5</sup> − 4,78 × 10<sup>4</sup> ≈ −5,50 × 10<sup>5</sup> J (on trouve −5,49 × 10<sup>5</sup> J)</li></ul>",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_5_questions.html",
   "page": "modules/module_5_questions.html",
   "commit": "43f6592b",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "La somme écrite redonne le total affiché (contrôlé sur 1 500 tirages)."
  }
 ]
};
