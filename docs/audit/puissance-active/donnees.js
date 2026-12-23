// Audit de puissance-active : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "puissance-active",
 "titre": "Audit : puissances active et apparente",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Très bonnes activités guidées sur la valeur efficace et le déphasage, calculs justes. À corriger d'abord : ce que dit la plaque d'un moteur ou d'un micro-ondes, et les graphiques illisibles sur téléphone.</p><p><b>7 propositions</b> (PT-01 à PT-07). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture du texte affiché par les 2 cours, les 2 séries et les 4 fiches, et de toutes les questions des 2 activités (11 et 14), explications comprises.",
  "Séries tirées 60 fois (600 questions par série) : la réponse affichée par la correction est toujours acceptée.",
  "Pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; figures regardées à 390 px.",
  "Non testé : la règle et les curseurs au doigt, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "PT-01",
   "t": "Puissance écrite sur la plaque : faux pour un moteur et un micro-ondes",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le cours 4 affirme, en « Très important », que la puissance marquée sur un appareil est toujours la puissance active P. Sur la plaque d'un moteur industriel, la puissance indiquée est la puissance <b>utile</b> (mécanique) : c'est le piège classique en STI2D. De même, les « 800 W » d'un four à micro-ondes (série 4) sont la puissance restituée ; il en absorbe environ 1 200 W.",
   "prop": "Limiter la règle aux appareils domestiques, ajouter une phrase : « Sur la plaque d'un moteur, la puissance indiquée est souvent la puissance utile P<sub>u</sub> : lis bien l'énoncé », et retirer le micro-ondes du tirage.",
   "ou": "module_4_cours.html, fiche_4.html, module_4_exercices.html",
   "page": "modules/module_4_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PT-02",
   "t": "Graphiques illisibles sur téléphone",
   "type": "Présentation",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 px, les graduations font 7 px dans les cours et la fiche 3, 4,8 px dans les figures avec la règle, et « cm » 3,5 px. L'élève doit pourtant y lire T et Δt.",
   "prop": "Dessiner les graphiques à la largeur de l'écran, avec des textes d'au moins 10 px, comme dans les activités 1 et 2.",
   "ou": "pa-outils.js (graphiques et règle)",
   "page": "modules/module_3_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PT-03",
   "t": "Unité de la puissance apparente",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Cours 4 et série 4 : S « en W (on écrit aussi parfois VA) », et les résultats sont donnés en W. L'unité usuelle est le voltampère : c'est elle qui permet de distinguer S de P. La fiche 4 dit l'inverse du cours (« S en VA (ou W) ») et l'activité 2 écrit « 1150 VA ».",
   "prop": "Prendre VA partout pour S, et accepter W en le signalant.",
   "ou": "module_4_cours.html, module_4_exercices.html, fiche_4.html",
   "page": "modules/module_4_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PT-04",
   "t": "« = » au lieu de « ≈ » et chiffres significatifs",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 4 : « S = 230 × 4,5 = 1 040 W » alors que le produit vaut 1 035. « Résultats à trois chiffres significatifs », mais les réponses affichées sont « 0,70 », « 0,60 » et « I<sub>eff</sub> = 4 A ».",
   "prop": "« ≈ 1,04 × 10<sup>3</sup> VA » ou 1 035 VA ; 4,00 A ; demander le rendement et k à 2 chiffres.",
   "ou": "module_4_exercices.html",
   "page": "modules/module_4_exercices.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PT-05",
   "t": "Compenser un déphasage : cité une fois, absent du bilan",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "L'ajout de condensateurs pour relever le facteur de puissance n'apparaît que dans la dernière réponse de l'activité 2. Ni le bilan, ni la fiche 2, ni les séries n'en parlent.",
   "prop": "Une phrase dans le bilan et la fiche 2, une question dans la série 4.",
   "ou": "module_2.html, fiche_2.html, module_4_exercices.html",
   "page": "modules/module_2.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PT-06",
   "t": "Série 4 : erreurs expliquées par une phrase unique",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Les mauvais résultats proposés dans les questions « Calcul » viennent d'erreurs précises (addition, division par η, oubli de cos φ), mais le message est le même pour tous.",
   "prop": "Une explication par mauvais résultat : « 1 290 W = P / η : la puissance utile est plus petite que P. »",
   "ou": "module_4_exercices.html",
   "page": "modules/module_4_exercices.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PT-07",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique relève 71 espaces ordinaires autour de « = » et « / » ou devant une ponctuation double, dans les pages affichées.",
   "prop": "Correction automatique avec l'outil du dépôt, puis nouveau contrôle des pages affichées.",
   "ou": "pa.js, pages des modules",
   "page": "modules/module_3_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
