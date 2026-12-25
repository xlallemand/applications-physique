window.AUDIT = {
 "dossier": "oxydoreduction-STI2D",
 "serie": "audit2",
 "titre": "Second audit : Chapitre 15 : Oxydoréduction (piles et accumulateurs)",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>1 proposition</b>, aucune de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "165 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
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
   "id": "OR2-01",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>cours 3b : n(e<sup>−</sup>) = 2 × 0,0401 = 0,0801 mol (on trouve 0,0802 mol)</li></ul>",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_3b_cours.html",
   "page": "modules/module_3b_cours.html",
   "commit": "0a972ba1",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Un chiffre de plus dans les calculs intermédiaires du cours 3b."
  },
  {
   "id": "OR2-02",
   "t": "Deux réactions de l'entraînement du module 2 écrites dans le sens impossible",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible, déjà fait",
   "constat": "Dans « Écrire les réactions », la question 14 fait réagir I⁻ avec Sn⁴⁺ et la question 18 fait réagir Br⁻ avec Fe³⁺. Ces deux réactions ne se font pas : E°(I₂/I⁻) = 0,54 V est plus grand que E°(Sn⁴⁺/Sn²⁺) = 0,15 V, et E°(Br₂/Br⁻) = 1,09 V plus grand que E°(Fe³⁺/Fe²⁺) = 0,77 V. C'est la réaction inverse qui a lieu.",
   "prop": "Erreur trouvée à la relecture ligne à ligne et corrigée tout de suite.",
   "ou": "module_2_reactions.html",
   "page": "modules/module_2_reactions.html",
   "commit": "1447d3f9",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "La question 14 fait réagir Sn²⁺ avec I₂ et la question 18 fait réagir Fe²⁺ avec Br₂. Les demi-équations données, la difficulté et le barème ne changent pas ; la solution et les indices sont calculés à partir des réactifs.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ]
};
