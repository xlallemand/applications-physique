// Audit de piles-accumulateurs : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "piles-accumulateurs",
 "titre": "Audit : piles et accumulateurs",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Chapitre court et clair, calculs justes, trois méthodes bien présentées pour l'énergie massique. Peu à corriger : quelques affichages de nombres et l'ordre des choix.</p><p><b>7 propositions</b> (PA-01 à PA-07). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture du texte affiché par les 4 cours, les 4 séries, les 5 exercices et les 4 fiches, réponses et corrections comprises.",
  "Séries tirées 60 fois (600 questions par série) : la réponse affichée par la correction est toujours acceptée.",
  "Pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; figures regardées à 390 px.",
  "Non testé : glisser des étiquettes au doigt, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "PA-01",
   "t": "Nombres mal affichés par « Afficher la réponse »",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Un nombre de cellules s'affiche avec deux décimales : « 24,00 cellules », « 12,00 », « 6,00 », « 11,00 ». D'autres cases gardent trop de chiffres : « 45,7666 h » (cours 2), « 29,4479 Wh/kg » et « 34,5324 Wh/kg » (exercice 14).",
   "prop": "Écrire 24 ; 45,8 h ; 29,4 et 34,5 Wh/kg.",
   "ou": "pa2.js (affichage), module_2_cours.html, exercices.js",
   "page": "modules/module_4_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PA-02",
   "t": "Exercice 7 : la correction admet 7 Wh, la case le refuse",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Question c : la capacité 0,9 Ah n'a qu'un chiffre significatif et la correction écrit « 7 Wh si on ne garde qu'un chiffre significatif », mais « 7 » est compté faux.",
   "prop": "Accepter 7 avec ce commentaire.",
   "ou": "modules/exercices.js, exercice 7",
   "page": "modules/module_5.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PA-03",
   "t": "Voitures hybrides : « Li-ion » compté faux",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La série 1 demande « Quelle technologie équipe les voitures hybrides ? » et n'accepte que le Ni-MH. Beaucoup d'hybrides récentes, et toutes les rechargeables, ont une batterie Li-ion.",
   "prop": "« D'après le tableau du cours, quelle technologie… ? », et préciser dans la correction que le Li-ion se généralise.",
   "ou": "module_1_questions.html, tableau du cours 1",
   "page": "modules/module_1_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PA-04",
   "t": "Exercices : la bonne réponse est toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "5 choix sur 5 dans les exercices, 3 sur 3 dans la série 4 : l'ordre est fixe, bonne réponse en tête.",
   "prop": "Mélanger les choix.",
   "ou": "modules/exercices.js, module_4_questions.html",
   "page": "modules/module_5.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PA-05",
   "t": "Exercice en cours perdu au rechargement",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Seul le score final est gardé. Recharger ou quitter la page au milieu d'un exercice ramène à la liste et tout est à refaire. L'exercice 14 (camping-car) compte 11 questions, l'activité 2 en compte 9.",
   "prop": "Garder les questions déjà faites dans le navigateur et proposer « Reprendre à la question n », comme dans « Mouvement dans un champ uniforme ».",
   "ou": "modules/module_5.html, moteur de questions",
   "page": "modules/module_5.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PA-06",
   "t": "Tableau des technologies coupé sur téléphone",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, le tableau du cours 1 et de la fiche 1 mesure 797 px pour un cadre de 296 à 328 px : les colonnes « cycles » et « utilisation » ne se voient qu'en le faisant défiler, sans que rien ne l'indique. Trois questions du cours s'en servent.",
   "prop": "Sur téléphone, mettre la colonne « Utilisation » en texte sous le tableau : les nombres tiennent alors à l'écran.",
   "ou": "module_1_cours.html, fiche_1.html",
   "page": "modules/module_1_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PA-07",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique relève 68 espaces ordinaires autour de « = » et « / » ou devant une ponctuation double, dans les pages affichées.",
   "prop": "Correction automatique avec l'outil du dépôt, puis nouveau contrôle des pages affichées.",
   "ou": "pa2.js, pages des modules",
   "page": "modules/module_1_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
