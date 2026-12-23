// Audit de equilibrer-reactions : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "equilibrer-reactions",
 "titre": "Audit : équilibrer une réaction",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Application juste et bien graduée : aucune erreur dans la banque de réactions, diagnostics de comptage précis. Son seul vrai manque pour le lycée : les équations avec des ions.</p><p><b>2 propositions</b> (ER-01 à ER-02). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture des 2 cours, des 2 fiches et de tous les diagnostics du code.",
  "Toute la banque des modules 3 et 4 vérifiée par programme : atomes conservés, plus petits entiers.",
  "Pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement.",
  "Non testé : une série jouée en entier, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "ER-01",
   "t": "Aucune équation avec des ions",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Les réactions en solution sont écrites avec des solides neutres : « Zn + 2 HCl → ZnCl<sub>2</sub> + H<sub>2</sub> », « Test des ions fer III avec la soude : FeCl<sub>3</sub> + 3 NaOH ». La conservation de la charge n'est jamais travaillée, alors que toutes les équations de 1re et Tle en ont besoin.",
   "prop": "Un module « Équations avec des ions (1re et Tle) » : règle atomes et charges, tableau avec une ligne « charge », 10 réactions (Zn + 2 H<sup>+</sup>, Fe<sup>3+</sup> + 3 HO<sup>−</sup>, Cu + 2 Ag<sup>+</sup>, MnO<sub>4</sub><sup>−</sup> avec Fe<sup>2+</sup>…).",
   "ou": "er.js, reactions.js, nouvelle page",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "modifier",
   "commentaire": "Que des réactions pas difficiles à équilibrer (pas d'oxydoréduction qui demande d'écrire les demi-équations pour équilibrer les électrons). Par exemple : réactions de précipitation. Dans la deuxième validation, donner la liste des réactions. Comme ce sont des réactions simples, module adapté à tous les niveaux du lycée (ne pas indiquer 1re et Tle)."
  },
  {
   "id": "ER-02",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "58 espaces à corriger dans les fichiers, 8 visibles à l'affichage (calculs « 2 × 2 = 4 » du module 2).",
   "prop": "Correction automatique des fichiers.",
   "ou": "fiche_2.html, module_1.html, module_2.html",
   "page": "modules/module_2.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
