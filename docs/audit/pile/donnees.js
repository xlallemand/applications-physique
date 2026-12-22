// Audit de pile : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "pile",
 "titre": "Audit : schéma d'une pile",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Cours clair et entraînement complet ; schéma, demi-équations et équation corrigés sont justes. L'entraînement explique peu les erreurs et fait beaucoup défiler sur téléphone.</p><p><b>5 propositions</b> (PI-01 à PI-05). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture de tous les textes, questions et messages d'erreur du code.",
  "Corrections affichées contrôlées sur deux tirages : pile zinc-plomb (téléphone) et chrome-étain (ordinateur), polarité, ions et équation justes.",
  "Cours, fiche et entraînement ouverts à 390 px et 1280 px : aucune erreur JavaScript, aucun débordement.",
  "Non testé : une série complète de 10 questions, le glisser au doigt, les parties reprises dans « Oxydoréduction STI2D » (moteur commun : elles changeront aussi)."
 ],
 "props": [
  {
   "id": "PI-01",
   "t": "Erreurs du schéma listées sans explication",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "« Vérifier le schéma » affiche seulement la liste des cases fausses : « Sens des électrons », « Borne COM du voltmètre », « Migration des ions dans le pont salin ». Rien ne dit pourquoi. Une case vide et une case fausse donnent le même message.",
   "prop": "Une phrase par erreur, tirée du cours : « les électrons partent de l'anode, borne − », « les anions vont vers l'anode, dans le même sens que les électrons ». Distinguer « à compléter » et « à corriger ».",
   "ou": "pile.js (vérification du schéma)",
   "page": "modules/module_1_pile.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PI-02",
   "t": "Consignes répétées à chaque question",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, les consignes font 592 px de haut et reviennent à chacune des 10 questions, où la page repart en haut. L'élève doit les faire défiler dix fois avant les données.",
   "prop": "Consignes ouvertes à la première question, repliées sur une ligne « Consignes » ensuite.",
   "ou": "pile.js, pile.css",
   "page": "modules/module_1_pile.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PI-03",
   "t": "Figure du cours illisible sur téléphone",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 px, les textes de la pile dessinée sont trop petits : « pont salin » 5,5 px dans le cours et 5,0 px dans la fiche, « COM » 4,6 px, « Zn », « Cu » et « Zn<sup>2+</sup> » 5,9 à 6,4 px. L'entraînement, lui, a un schéma adapté au téléphone.",
   "prop": "Reprendre pour le cours et la fiche la mise en page étroite du schéma de l'entraînement.",
   "ou": "oxydoreduction-STI2D/modules/ox.js (figPile)",
   "page": "modules/module_1_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PI-04",
   "t": "Pile étain-plomb peu réaliste",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le tirage peut associer étain (−0,14 V) et plomb (−0,13 V). Avec 0,01 V d'écart, le sens de la pile dépend des concentrations, qui ne sont pas données : la « bonne » polarité n'est plus une évidence en laboratoire.",
   "prop": "Refuser au tirage les couples dont les potentiels diffèrent de moins de 0,2 V.",
   "ou": "pile.js (tirage)",
   "page": "modules/module_1_pile.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PI-05",
   "t": "Espaces insécables manquantes",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique relève 23 endroits où une espace ordinaire entoure « = » ou « / », ou précède une ponctuation double. Exemple : « Oxydation / Réduction ? ».",
   "prop": "Corriger avec l'outil du dépôt puis relancer le contrôle des pages affichées.",
   "ou": "pile.js et cours",
   "page": "modules/module_1_pile.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
