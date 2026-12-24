window.AUDIT = {
 "dossier": "transformations-acide-base",
 "serie": "audit2",
 "titre": "Second audit : Transformations acide-base",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>2 propositions</b>, dont 1 de priorité haute.</p><p>Proposition de priorité haute appliquée. 1 proposition attend ton choix.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "361 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "AB2-01",
   "t": "Afficher la réponse d'une question « geste » rapporte tous les points",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Sur les questions où l'on fait passer le proton, l'animation de la réponse est comptée comme une réussite, puis la réponse affichée est comptée une seconde fois.<ul><li>Série 4 : en affichant <b>toutes</b> les réponses, on obtient <b>4 / 20</b> au lieu de 0 (vérifié sur 4 tirages). Les 192 autres séries testées donnent bien 0 / 20.</li><li>Exercice 6 (comprimé effervescent) : après « Voir la correction » sur le geste, l'exercice affiche « Exercice terminé » alors que la dernière question (« Équation de la réaction ») n'est pas faite ; ses boutons ne réagissent plus.</li><li>Même double comptage aux cours 1a et 4, et dans le cours 1a de « Force des acides et des bases », qui réutilise ce geste ; sans effet visible, ce sont des questions seules.</li></ul>",
   "prop": "Dans <code>partieGeste</code>, ne plus appeler <code>reussi()</code> quand c'est la correction qui joue l'animation, et ignorer dans le moteur une partie déjà terminée.",
   "ou": "proton.js, lignes 586 à 606 ; tab.js, fonction terminer (ligne 422)",
   "page": "modules/module_7.html",
   "commit": "4c51b28",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Le geste joué par la correction ne compte plus comme une réussite, et une partie ne peut plus compter deux fois. Série 4 : 0 / 20 quand tout est affiché. Exercice 6 : la dernière question répond de nouveau. Le cours 1a de « Force des acides et des bases » est corrigé aussi."
  },
  {
   "id": "AB2-02",
   "t": "Schémas de Lewis : balises lues à voix haute",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Cours 3a et 3b : la description des schémas pour les lecteurs d'écran contient du code (« H&lt;sub&gt;2&lt;/sub&gt;O »). 14 schémas concernés.",
   "prop": "Retirer les balises de la description.",
   "ou": "module_3a_cours.html, module_3b_cours.html",
   "page": "modules/module_3a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
