window.AUDIT = {
 "dossier": "champ-uniforme",
 "serie": "audit2",
 "titre": "Second audit : Mouvement dans un champ uniforme",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>3 propositions</b>, dont 1 de priorité haute.</p><p>Proposition de priorité haute appliquée. 2 propositions attendent ton choix.</p><p><b>Audit complémentaire du 24 décembre 2026 : 1 proposition de plus</b> (CU2-04), aucune de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "398 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "CU2-01",
   "t": "Une réponse bien arrondie est refusée",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 3, « 2 chiffres significatifs » demandés : la valeur que l'application affiche elle-même est comptée fausse quand on la saisit.<ul><li>Distance du lancer : 58 tirages sur 150 (11,52 affiché 12, 12 refusé ; 19,6 affiché 20, 20 refusé).</li><li>Vitesse au sol : 38 tirages sur 83 (13, 14 et 10 refusés).</li><li>Altitude maximale : 12 tirages sur 150 (1,27 affiché 1,3, refusé).</li><li>Altitude du ballon à l'abscisse du mur : 3 tirages sur 42 (1,35 affiché 1,4, refusé).</li></ul>L'écart accepté (2 ou 3 %) est plus petit que l'arrondi. Les cours, eux, acceptent bien ces réponses.",
   "prop": "Reprendre dans le moteur de l'application la règle déjà en place dans le moteur commun des cours (<code>bienArrondi</code> dans <code>assets/cours.js</code>) : la valeur affichée par « Afficher la réponse » et tout arrondi correct au nombre de chiffres demandé sont acceptés.",
   "ou": "module_3_questions.html, lignes 64, 66, 73, 84, 102 et 134",
   "page": "modules/module_3_questions.html",
   "commit": "b4fa772",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Tout arrondi correct est accepté (au moins 2 chiffres significatifs), ainsi que la valeur affichée par l'application. La correction vaut pour les cinq séries et pour les exercices. Contrôlé sur 150 tirages de chaque série : plus aucun refus."
  },
  {
   "id": "CU2-02",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>cours 3b, distance : «  = 6,0 × 1,0 = 6,1 m »</li></ul>",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_3b_cours.html",
   "page": "modules/module_3b_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "CU2-03",
   "t": "« Accélération de un électron »",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Série 4 : le nom est ajouté sans élision, ce qui donne « Accélération de un électron » et « Accélération de un proton ».",
   "prop": "« d'un électron », « d'un proton ».",
   "ou": "module_4_questions.html, ligne 65",
   "page": "modules/module_4_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "CU2-04",
   "t": "Équations horaires avec des termes nuls",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Simulation 3, vitesse initiale réglée à 0 : « x(t) = 0 t » et « y(t) = −4,91 t² + 0 t + 0 ».",
   "prop": "Écrire « x(t) = 0 » et « y(t) = −4,91 t² ».",
   "ou": "module_3_simulation.html",
   "page": "modules/module_3_simulation.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
