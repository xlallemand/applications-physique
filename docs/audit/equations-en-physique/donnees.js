// Audit de equations-en-physique : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "equations-en-physique",
 "titre": "Audit : équations en physique",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Le cours et l'éditeur sont solides : règles justes, chaque étape vérifiée par le calcul. Les entraînements datent d'avant la charte : jusqu'à 21 questions toujours identiques, pas de corrigé quand on abandonne, équations coupées sur téléphone.</p><p><b>5 propositions</b> (EQ-01 à EQ-05). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Textes des 4 méthodes, des 4 fiches et des énoncés des 4 entraînements relus : règles, unités et réciproques justes.",
  "Vérification des étapes relue dans le code : l'équation de l'élève est testée avec 5 jeux de valeurs, une écriture inattendue mais juste est donc acceptée.",
  "14 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement de page. Largeur de l'éditeur mesurée question par question à 390 px.",
  "Non testé : résolutions complètes par glisser-déposer, questions 7 à 21 du premier entraînement (relues, pas jouées)."
 ],
 "props": [
  {
   "id": "EQ-01",
   "t": "« Abandonner » ne montre pas la solution",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Un élève bloqué clique « Abandonner cette question » : 0 point et question suivante, sans aucune correction. Il n'a pas non plus d'indice. C'est justement lui qui a besoin de voir la résolution ; l'application smartphone, elle, a « Rappel », « Indice » et « Afficher la solution ».",
   "prop": "Remplacer par « Afficher la solution » : les étapes une par une, puis « Question suivante ». Toujours 0 point.",
   "ou": "modules/module_3, 5, 7, 9.html (abandonQuestion)",
   "page": "modules/module_3.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "EQ-02",
   "t": "Entraînements longs et toujours identiques",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Les quatre entraînements ont 21, 16, 13 et 8 questions, dans le même ordre et avec les mêmes équations à chaque fois. Le bouton « Recommencer » redonne exactement la même série ; quitter avant la fin fait tout perdre. La charte prévoit 10 questions tirées au hasard, sur 20.",
   "prop": "Séries de 10 questions tirées dans la banque existante (8 pour le module 4 tant que la banque n'est pas complétée).",
   "ou": "modules/module_3, 5, 7, 9.html",
   "page": "modules/module_3.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "EQ-03",
   "t": "Équations coupées dans l'éditeur sur téléphone",
   "type": "Présentation",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 px, l'éditeur fait 306 px de large, mais l'équation en demande jusqu'à 657. Dans tout l'entraînement du module 3, et dans la plupart des questions des modules 2 et 4, le bouton ⇄ est hors de l'écran ; il faut faire défiler la zone à l'horizontale en plus de glisser les tuiles.",
   "prop": "Réduire les tuiles quand l'équation est trop large, et placer ⇄ sous l'équation.",
   "ou": "modules/module_5, 7, 9.html",
   "page": "modules/module_7.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "EQ-04",
   "t": "Barème qui dépasse 100 % et compte les erreurs de saisie",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Résoudre en une seule étape donne 3 points sur 2 : la note peut dépasser 20. Et valider avec un membre encore vide compte comme une erreur, donc 1 point au lieu de 2, alors que l'élève n'a pas fait de faute de calcul.",
   "prop": "2 points même en une étape (avec une mention « de tête ! » si tu veux garder le défi) ; un membre vide donne juste le message.",
   "ou": "modules/module_3.html (verifyStep, finishModule3)",
   "page": "modules/module_3.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "EQ-05",
   "t": "Tutoiement et espaces",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "« Vous remportez 3 points » au milieu d'une page qui tutoie, dans les quatre entraînements. 49 espaces insécables manquent à l'écran, surtout autour des signes =.",
   "prop": "Corriger la phrase et passer l'outil typographique.",
   "ou": "modules/*.html",
   "page": "modules/module_3.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
