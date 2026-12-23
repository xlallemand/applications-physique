// Audit de energie-puissance : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "energie-puissance",
 "titre": "Audit : énergie et puissance",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Physique et calculs justes, cours progressif, tous les choix faux des exercices sont expliqués. À corriger d'abord : des arrondis corrects refusés, et des figures coupées sur téléphone.</p><p><b>7 propositions</b> (PU-01 à PU-07). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture du texte affiché par les 3 cours, les 3 séries, l'activité, les 10 exercices et les 3 fiches, réponses et corrections comprises.",
  "Séries tirées 60 fois (600 questions par série) : la réponse affichée par la correction est toujours acceptée ; arrondis à 2 et 3 chiffres essayés.",
  "Pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; figures regardées à 390 px.",
  "Non testé : glisser des étiquettes et des poignées au doigt, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "PU-01",
   "t": "Arrondis à 2 chiffres refusés",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Avec des données à 2 chiffres, l'arrondi à 2 chiffres est compté faux quand la question ne dit rien : P<sub>a</sub> = 54 mW / 0,42, « 130 mW » refusé (attendu 129) ; 500 W / 0,13, « 3 800 W » refusé (attendu 3 846), alors que la correction écrit elle-même « ≈ 3,8 kW ». Même chose aux exercices 13 et 16 (« 1 600 J » pour 1 644).",
   "prop": "Accepter tout arrondi correct à 2 chiffres significatifs quand les données en ont 2, en plus de la tolérance actuelle.",
   "ou": "ep.js (comparaison), séries 1 et 3, exercices 13 et 16",
   "page": "modules/module_1_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PU-02",
   "t": "Cotes coupées ou superposées sur téléphone",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px : cours 3, « 24 000 W » est coupé au bord droit (« 24 00 ») et « 14 000 W » passe sur l'axe ; « × 7,2 → 4,7 W » recouvre la graduation 0,8 ; fiche 2, « ΔE = 10 000 J » perd son unité.",
   "prop": "Réserver la place des cotes à droite et décaler celles qui touchent l'axe.",
   "ou": "ep.js (EP.tracer)",
   "page": "modules/module_3_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PU-03",
   "t": "Exercices : la bonne réponse est toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "10 choix sur 10 dont l'ordre est fixe ont la bonne réponse en tête.",
   "prop": "Mélanger les choix à chaque ouverture.",
   "ou": "modules/exercices.js",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PU-04",
   "t": "Exercice en cours perdu au rechargement",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Seul le score final est gardé. Recharger ou quitter la page au milieu d'un exercice ramène à la liste et tout est à refaire. L'exercice 16 (robot) compte 11 questions, l'exercice 15 en compte 7.",
   "prop": "Garder les questions déjà faites dans le navigateur et proposer « Reprendre à la question n », comme dans « Mouvement dans un champ uniforme ».",
   "ou": "modules/module_4.html, moteur de questions",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PU-05",
   "t": "Chiffres significatifs des réponses affichées",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "« Calcule son rendement (2 chiffres significatifs) » affiche « 0,6 » ou « 0,8 ». À l'inverse, « Afficher la réponse » écrit « 93,3333 % » et « −60,0858 W » dans les cases du cours.",
   "prop": "Écrire 0,60 et 0,80 ; 93,3 % ; −60,1 W.",
   "ou": "module_1_cours.html, module_1_questions.html, module_2_cours.html",
   "page": "modules/module_1_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PU-06",
   "t": "« le schéma de conversion de une lampe »",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Cours 1, étape 2 : l'article n'est pas élidé.",
   "prop": "« d'une lampe ».",
   "ou": "module_1_cours.html",
   "page": "modules/module_1_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PU-07",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique relève 98 espaces ordinaires autour de « = » et « / » ou devant une ponctuation double, dans les pages affichées.",
   "prop": "Correction automatique avec l'outil du dépôt, puis nouveau contrôle des pages affichées.",
   "ou": "ep.js, pages des modules, sommaire",
   "page": "modules/module_1_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
