// Audit de incertitudes : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "incertitudes",
 "titre": "Audit : incertitudes de mesure (Tle spé)",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Une des meilleures applications du dépôt : cours complet, diagnostics d'erreurs précis, modes d'emploi de calculatrices, simulateur utile. Aucune erreur trouvée ; il reste du confort et de la variété.</p><p><b>3 propositions</b> (IN-01 à IN-03). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Tous les textes lus ; exemples du cours et corrections des 7 exercices recalculés : justes.",
  "Les quatre séries jouées trois fois ou plus, avec les bonnes réponses puis toutes les mauvaises : aucune anomalie, chaque erreur reçoit une explication.",
  "19 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement.",
  "Non testé : les huit défis du simulateur un par un, les modes d'emploi sur de vraies calculatrices, le tactile sur un vrai téléphone."
 ],
 "props": [
  {
   "id": "IN-01",
   "t": "Module 4 : quatre questions identiques à chaque série",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Sur 40 tirages, la formule du z-score, « ce qui change z » et le tri des propositions ne changent jamais, sauf l'ordre des réponses. Le graphique des trois groupes garde les mêmes barres : seules les lettres changent. L'élève qui recommence la série retrouve quatre questions sur dix. Même chose pour la première question du module 2.",
   "prop": "Trois ou quatre situations tirées au hasard : autre grandeur et autres valeurs pour le graphique, autre expérience pour le tri. La formule du z-score, elle, peut rester fixe.",
   "ou": "modules/module_4_questions.html, module_2_questions.html",
   "page": "modules/module_4_questions.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "IN-02",
   "t": "Le cours 3b est deux fois plus long que les autres",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Sur téléphone, « tout le cours affiché » fait environ 12 000 px de haut, contre 4 200 à 7 500 px pour les autres pages. Il enchaîne le digit, le calcul de la précision Δ et le choix de la bonne ligne d'une notice.",
   "prop": "Couper en deux pages : « le digit et la précision Δ », puis « choisir la bonne ligne de la notice ».",
   "ou": "modules/module_3b_cours.html, plan.js",
   "page": "modules/module_3b_cours.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "IN-03",
   "t": "Nombre et unité séparés en fin de ligne",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Certains nombres sont écrits avec une espace ordinaire devant l'unité. Sur un écran de 360 px, « 0,0319 | g » (cours 2) et « 48,6 | V » (cours 3b) sont coupés par le retour à la ligne.",
   "prop": "Espace insécable entre le nombre et l'unité dans tous les textes de l'application.",
   "ou": "modules/module_2_cours.html, module_3b_cours.html",
   "page": "modules/module_2_cours.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
