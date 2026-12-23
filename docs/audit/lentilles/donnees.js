// Audit de lentilles : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "lentilles",
 "titre": "Audit : image par une lentille convergente",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Les constructions et les calculs sont justes et très bien corrigés. Mais il n'y a ni cours ni fiche, la série demande une cinquantaine de réponses, et le banc d'optique s'ouvre au mauvais endroit de la page.</p><p><b>4 propositions</b> (LC-01 à LC-04). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Toutes les configurations recalculées à partir du code : positions, tailles, grandissements et arrondis justes.",
  "Série jouée 4 fois, réponses affichées : tout est cohérent, une erreur sur le sens de l'image reçoit une explication.",
  "Banc d'optique : questions, tolérances et solutions des 5 étapes relues ; position de la page mesurée à l'ouverture sur trois tailles d'écran.",
  "3 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement.",
  "Non testé : tracé des rayons au doigt, manipulation complète du banc ; les deux pages sur l'œil appartiennent à « Modèle de l'œil »."
 ],
 "props": [
  {
   "id": "LC-01",
   "t": "Le banc d'optique s'ouvre trop bas",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À l'ouverture, la page défile seule jusqu'à la première question (564 px à 1280 × 800). Le titre, le choix de la lentille et la vue « Objet » sont cachés au-dessus, alors que la question demande justement de mesurer sur la vue « Objet ». L'élève doit remonter.",
   "prop": "Rester en haut de la page à l'ouverture ; ne défiler qu'après une validation.",
   "ou": "modules/banc.js",
   "page": "modules/module_2_simulation.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "LC-02",
   "t": "Ni cours ni fiche",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "élevé (100 000 à 200 000 tokens)",
   "constat": "L'application commence par la série notée. Les trois rayons particuliers, la définition des foyers et celle du grandissement ne sont écrits nulle part : l'élève ne les découvre qu'en se trompant. L'accueil n'affiche d'ailleurs que des entraînements.",
   "prop": "Une page de cours courte (foyers, trois rayons, construction pas à pas, grandissement), avec l'outil de figure existant, et une fiche.",
   "ou": "modules/ (nouvelles pages), lt.js (PLAN)",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "LC-03",
   "t": "Série très longue et barème inégal",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Les 10 questions cachent 49 réponses à donner : six constructions complètes de 6 à 9 étapes, et trois petits calculs. Une construction en 9 étapes rapporte 2 points, comme un calcul en une ligne ; une seule erreur sur 9 fait perdre la moitié.",
   "prop": "Garder trois constructions complètes et remplacer les autres par des questions d'une ou deux étapes (tracer un seul rayon, choisir le bon rayon émergent, lire une image déjà construite).",
   "ou": "modules/construction.js (questionsSerie)",
   "page": "modules/module_1_questions.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "LC-04",
   "t": "L'écran du banc est hors de vue sur téléphone",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 px, le banc mesure 640 px dans une fenêtre de 330 : l'écran, placé à 70 cm, n'est pas visible. L'élève déplace la lentille sans voir l'écran, ou l'inverse.",
   "prop": "Faire tenir tout le banc dans la largeur, avec des graduations moins nombreuses ; les boutons ± assurent déjà la précision.",
   "ou": "modules/banc.js, lt.css",
   "page": "modules/module_2_simulation.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
