// Audit de incertitudes-sti2d : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "incertitudes-sti2d",
 "titre": "Audit : incertitudes de mesure (STI2D)",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p><b>4 modifications réalisées</b>. Chaque modification a ses propres commits.</p><p>Les séries varient avec des situations STI2D, le cours sur la notice est coupé en deux pages, et deux écritures des exercices sont reprises.</p>",
 "verifie": [
  "Tous les textes lus ; exemples et corrections des 11 exercices recalculés : justes.",
  "Les cinq séries jouées deux ou trois fois, avec les bonnes réponses puis toutes les mauvaises : aucune anomalie.",
  "22 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; outil numérique essayé au toucher (simulé) avec une erreur volontaire.",
  "Non testé : les situations 2 à 8 de l'outil une par une, le glisser au doigt sur un vrai téléphone."
 ],
 "props": [
  {
   "id": "IT-01",
   "t": "Nombre et unité séparés en fin de ligne",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les textes propres à cette application ont souvent une espace ordinaire devant l'unité. Sur téléphone, on lit « Δ = 0,092 | V ; u(U) = 0,053 V » dès la première situation de l'outil, « 1,4 | % » dans la série 5, et le cours 5b a six coupures de ce genre.",
   "prop": "Espace insécable entre le nombre et l'unité dans toutes les données, les énoncés et l'outil.",
   "ou": "modules/sti.js, outil.js, module_1_cours.html, module_4b_cours.html, module_5a_cours.html, module_5b_cours.html, module_5_questions.html",
   "page": "modules/module_4_outil.html",
   "commit": "0ea4a23",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Espace insécable entre le nombre et l'unité (ou le %) dans les données, les énoncés et l'outil. Contrôlé sur les pages affichées : aucune espace ordinaire restante."
  },
  {
   "id": "IT-02",
   "t": "Quatre questions identiques à chaque série",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Sur 40 tirages, le rôle de l'écart-type (module 2), le tri des propositions (module 4) et « ce qui change z » (module 5) ne changent jamais, sauf l'ordre des réponses. Le graphique des trois groupes (module 5) garde les mêmes barres : seules les lettres changent.",
   "prop": "Trois ou quatre situations tirées au hasard pour chacune, prises dans des contextes STI2D. À faire avec IN-01 : les questions sont presque les mêmes.",
   "ou": "module_2_questions.html, module_4_questions.html, module_5_questions.html",
   "page": "modules/module_5_questions.html",
   "commit": "",
   "avant": "captures/02.jpg",
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Quatre variantes pour l'écart-type, quatre expériences STI2D pour le tri (capteur, panneau solaire, véhicule électrique, chauffage de l'eau), trois pour « ce qui change z », quatre grandeurs et quatre formes de graphique."
  },
  {
   "id": "IT-03",
   "t": "Le cours 3b est deux fois plus long que les autres",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "C'est la même page qu'en Terminale spécialité (IN-02) : environ 12 000 px de haut sur téléphone, contre 4 800 à 8 100 px pour les autres.",
   "prop": "La couper en deux pages, comme en spécialité.",
   "ou": "modules/module_3b_cours.html, plan.js",
   "page": "modules/module_3b_cours.html",
   "commit": "",
   "avant": "",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Comme en spécialité : cours b, le digit et la précision Δ ; cours c (nouvelle page), choisir la bonne ligne de la notice."
  },
  {
   "id": "IT-04",
   "t": "Deux écritures à reprendre dans les exercices",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Exercice 3 : la notice dit « ± 0,5 °C », la correction écrit 0,500 sur √3. Exercice 10 : « l'écart de 7 % est réel » entre 58 % et 65 %, alors que c'est un écart de 7 points.",
   "prop": "Écrire 0,5 dans la correction, et « l'écart de 7 points ».",
   "ou": "modules/exercices.js",
   "page": "modules/module_6.html",
   "commit": "",
   "avant": "captures/04.jpg",
   "apres": "captures/04-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Exercice 3 : 0,5 sur √3. Exercice 10 : « l'écart de 7 points est réel »."
  }
 ],
 "phase": "resultat"
};
