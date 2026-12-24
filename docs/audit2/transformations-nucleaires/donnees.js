window.AUDIT = {
 "dossier": "transformations-nucleaires",
 "serie": "audit2",
 "titre": "Second audit : Transformations nucléaires",
 "date": "23 décembre 2026, branche TSpe",
 "resume": "<p>Aucune erreur de physique ou de chimie relevée dans les fiches. Les défauts ci-dessous ont été constatés dans la page ou dans le code.</p><p><b>3 propositions</b>, aucune de priorité haute.</p><p><b>Audit complémentaire du 24 décembre 2026 : 1 proposition de plus</b> (TN2-04), aucune de priorité haute.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Fiches relues en entier ; textes des pages passés au correcteur orthographique.",
  "280 questions rejouées automatiquement : bonne réponse, mauvaise réponse, réponse affichée puis ressaisie.",
  "Séries : 150 tirages par question à calcul, réponse arrondie au nombre de chiffres demandé ; note de 0 / 20 quand on affiche toutes les réponses.",
  "Calculs écrits dans les corrections refaits par programme, puis vérifiés à la main quand le résultat différait.",
  "Mise en page à 390 px : textes de figures coupés, superposés ou trop petits.",
  "<b>Audit complémentaire</b> (24 décembre 2026), sur toutes les pages : largeurs de 320 à 1920 px, téléphone à l'horizontale, stockage refusé ou plein, progression abîmée, boutons et réglages actionnés au hasard.",
  "Séries : jusqu'à 200 tirages pour chercher les questions en double (sauf une quinzaine de séries d'un format à part, simplement rejouées) ; 40 tirages pour comparer la réponse affichée et la correction ; après chaque validation, la question suivante ne se trouve jamais plus haut dans la page.",
  "<b>Pas contrôlé :</b> cours et exercices non relus ligne à ligne ; téléphone réel, Safari sur iPhone, son et micro, gestes de glisser-déposer un par un."
 ],
 "props": [
  {
   "id": "TN2-01",
   "t": "La bonne réponse est toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "9 questions à trois choix ou plus gardent un ordre fixe avec la bonne réponse en tête (<code>melanger: false</code>). Un élève qui touche le premier bouton a juste à chaque fois.<ul><li>module_2a_cours.html : « Le noyau … (Z = 8, N = 7) est radioactif β+. Dans quelle case est son noyau fils ? » (l. 117) ; « Quel rayonnement est arrêté par une simple feuille de papier ? » (l. 143)</li><li>module_2b_cours.html : « Cette équation est-elle juste ? » (l. 67) ; « Quelle particule a pour symbole … ? » (l. 71)</li><li>module_3b_cours.html : « L'équation … + λ N = 0 est de la forme y′ + a y = 0. Que vaut a ? » (l. 69)</li><li>module_3c_cours.html : « Un échantillon contient 8 000 noyaux radioactifs. Combien en reste-t-il au bout d'une demi-vie ? » (l. 80) ; « Au bout de deux demi-vies, quelle fraction des noyaux initiaux reste-t-il ? » (l. 84)</li><li>module_4b_cours.html : « Quel élément Marie et Pierre Curie ont-ils nommé d'après le pays natal de Marie Curie ? » (l. 81)</li><li>module_4c_cours.html : « La dose efficace, qui mesure les effets des rayonnements sur l'organisme, s'exprime en : » (l. 79)</li></ul>",
   "prop": "Laisser le mélange par défaut. Quand un ordre logique est utile (augmente, diminue, ne change pas), garder cet ordre mais ne pas toujours commencer par la bonne réponse.",
   "ou": "module_2a_cours.html, module_2b_cours.html, module_3b_cours.html, module_3c_cours.html, module_4b_cours.html, module_4c_cours.html",
   "page": "modules/module_2a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "TN2-02",
   "t": "Composition du noyau de carbone coupée",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Premier schéma du cours 1a : la fin de « 6 protons (Z = 6) » et de « 6 neutrons (N = 6) » sort de la figure ; les valeurs de Z et de N, qui sont le sujet du schéma, ne sont pas visibles.",
   "prop": "Déplacer le noyau vers la gauche ou élargir la zone de dessin.",
   "ou": "module_1a_cours.html, partie 1",
   "page": "modules/module_1a_cours.html",
   "commit": "",
   "avant": "captures/02.jpg",
   "apres": ""
  },
  {
   "id": "TN2-03",
   "t": "Des calculs écrits qui ne donnent pas le résultat affiché",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le résultat vient de la valeur non arrondie, mais la ligne écrit la valeur arrondie. Un élève qui refait le calcul écrit à la calculatrice trouve autre chose :<ul><li>exercice 8, question 3 : (0,27 × 10<sup>3</sup> / 241) × 6,02 × 10<sup>23</sup> ≈ 6,8 × 10<sup>23</sup> (on trouve 6,7 × 10<sup>23</sup>)</li></ul>Au même endroit et au cours 3a, deux quotients sont écrits sans parenthèses (« 1,0 × 10<sup>10</sup> / 4,17 × 10<sup>−9</sup> »).",
   "prop": "Écrire la valeur intermédiaire avec un chiffre de plus, ou calculer le résultat à partir de la valeur écrite. Les réponses acceptées ne changent pas.",
   "ou": "module_5.html, exercice 8",
   "page": "modules/module_5.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "TN2-04",
   "t": "« Segré » au lieu de « Segrè »",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (5 000 à 15 000 tokens)",
   "constat": "Le physicien s'appelle Emilio Segrè, avec un accent grave. « Segré » est écrit dans l'atelier « Diagramme de Segré », le cours 1b, le sommaire et le portail.",
   "prop": "« Diagramme de Segrè ». Garder « Segré » dans les mots-clés de la recherche.",
   "ou": "diagramme-segre (index.html, segre.js, sim.js), tn.js, module_1b_cours.html, index.html du portail",
   "page": "modules/module_1b_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
