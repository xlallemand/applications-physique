// Audit de equations-college : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "equations-college",
 "titre": "Audit : équations du premier degré (collège)",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Très bonne application : l'élève écrit sa résolution ligne par ligne et le correcteur ne s'est trompé dans aucun test. Peu de choses à revoir : sur téléphone, une aide ouverte cache l'équation.</p><p><b>4 propositions</b> (EG-01 à EG-04). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "12 compétences × 3 niveaux × 300 tirages : chaque ligne des solutions détaillées redonnée au correcteur, toutes acceptées jusqu'à la solution finale.",
  "Environ 37 000 lignes fausses essayées (signe oublié au changement de membre, solution opposée, doublée…) : aucune acceptée ; les erreurs de signe à la première étape sont toujours expliquées précisément.",
  "Règles, méthodes, exemples et pièges des fiches relus : justes.",
  "4 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; séance, aides, solution, suivi et fiches regardés.",
  "Non testé : installation sur téléphone, usage hors connexion, sauvegarde et transfert d'un appareil à l'autre, évolution du suivi sur plusieurs séances."
 ],
 "props": [
  {
   "id": "EG-01",
   "t": "Sur téléphone, l'aide ouverte cache l'équation",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 × 844 px, « Rappel », « Exemple » ou « Opération des deux côtés » s'ouvrent entre les boutons et l'équation. Le pavé reste collé en bas : l'équation à résoudre et la ligne en cours passent dessous. L'élève lit la méthode sans voir ce à quoi l'appliquer.",
   "prop": "Placer l'aide sous l'équation, ou replier le pavé tant qu'une aide est ouverte et garder l'équation visible en haut.",
   "ou": "modules/seance.js, eq.css",
   "page": "modules/seance.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "EG-02",
   "t": "Jamais de vérification de la solution",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Au collège, on apprend à vérifier une solution en remplaçant x dans l'équation. L'application n'en parle ni dans les séances ni dans les fiches : c'est le correcteur qui dit si c'est juste.",
   "prop": "Dans la résolution détaillée, ajouter la vérification (« à gauche : 3 × 5 + 5 = 20 ; à droite : 20 »), et une compétence « Tester si un nombre est solution ».",
   "ou": "modules/competences.js, modules/seance.js (solutionHTML)",
   "page": "modules/fiches.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "EG-03",
   "t": "Présentation de la page de départ",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le paragraphe « Écris ta résolution ligne par ligne… » est collé sous le cadre « Barème », et décrit cinq raccourcis clavier, inutiles sur téléphone.",
   "prop": "Une marge, et les raccourcis du clavier affichés seulement sur ordinateur.",
   "ou": "modules/seance.js (intro), eq.css",
   "page": "modules/seance.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "EG-04",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "19 espaces ordinaires autour de « = » visibles, surtout dans les titres des compétences (« Résoudre x + a = b »), qui peuvent se couper au milieu sur téléphone.",
   "prop": "Correction dans competences.js, puis nouveau contrôle.",
   "ou": "modules/competences.js",
   "page": "modules/suivi.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
