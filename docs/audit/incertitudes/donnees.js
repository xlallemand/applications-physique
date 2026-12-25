// Audit de incertitudes : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "incertitudes",
 "titre": "Audit : incertitudes de mesure (Tle spé)",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p><b>3 modifications réalisées</b>. Chaque modification a ses propres commits.</p><p>Les séries varient, le cours sur la notice est coupé en deux pages et les nombres ne sont plus séparés de leur unité.</p>",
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
   "commit": "0ea4a23",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Quatre variantes tirées au hasard pour le rôle de l'écart-type, trois pour « ce qui change z », quatre expériences pour le tri, quatre grandeurs et quatre formes de graphique (on cherche tantôt le groupe compatible, tantôt celui qui ne l'est pas). La formule du z-score reste fixe.",
   "depuis": "Des espaces insécables ont été ajoutées sur les mêmes lignes. Ce résultat reste valable.",
   "choix2": "valider",
   "commentaire2": ""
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
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Cours b : le digit et la précision Δ. Cours c (nouvelle page) : choisir la bonne ligne de la notice. La grandeur calculée devient le cours d. Sur téléphone, tout le cours affiché fait 8 800 px et 4 000 px. La fiche 3 rappelle le choix de la ligne.",
   "choix2": "valider",
   "commentaire2": ""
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
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Espace insécable entre le nombre et l'unité (ou le %) dans tous les textes. Contrôlé sur les pages affichées : aucune espace ordinaire restante.",
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
