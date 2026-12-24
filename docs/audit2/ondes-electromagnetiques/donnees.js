window.AUDIT = {
 "dossier": "ondes-electromagnetiques",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 19 : Ondes électromagnétiques",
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
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "EM2-01",
   "t": "Graduations 6 et 7 cachées",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Exercices, signal d'une note : « Temps (en ms) » est écrit par-dessus les graduations 6 et 7 de l'axe, alors qu'il faut y mesurer une période.",
   "prop": "Écrire le titre de l'axe sous les graduations.",
   "ou": "module_5.html, portion du signal enregistré",
   "page": "modules/module_5.html",
   "commit": "f3cc8ee",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Titre de l'axe écrit sous les graduations."
  },
  {
   "id": "EM2-02",
   "t": "La bonne réponse est toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "5 questions à trois choix ou plus gardent un ordre fixe avec la bonne réponse en tête (<code>melanger: false</code>). Un élève qui touche le premier bouton a juste à chaque fois.<ul><li>module_3_simulation.html : « Qu'est-ce qui varie dans le signal modulé ? » (l. 250) ; « Les pointillés relient les sommets du signal modulé (son enveloppe). Ils ont la même forme que : » (l. 254) ; « Qu'est-ce qui varie maintenant dans le signal modulé ? » (l. 276) ; « Regarde les repères en pointillés : quand le signal modulant est haut, les oscillations du signal modulé sont : » (l. 280) ; « Dans quel signal modulé l'amplitude reste-t-elle constante ? » (l. 289)</li></ul>",
   "prop": "Laisser le mélange par défaut. Quand un ordre logique est utile (augmente, diminue, ne change pas), garder cet ordre mais ne pas toujours commencer par la bonne réponse.",
   "ou": "module_3_simulation.html",
   "page": "modules/module_3_simulation.html",
   "commit": "a289b9b 297e097",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Ordre des choix mélangé à chaque affichage ; un ordre logique est gardé quand il est utile, sans commencer toujours par la bonne réponse. Séries comprises."
  }
 ],
 "phase": "resultat"
};
