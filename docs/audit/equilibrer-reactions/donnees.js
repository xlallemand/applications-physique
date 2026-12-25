// Audit de equilibrer-reactions : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "equilibrer-reactions",
 "titre": "Audit : équilibrer une réaction",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>2 modifications réalisées</b>, dont 1 selon ta consigne (ER-01). Chaque modification a ses propres commits ; les plus anciennes peuvent demander une retouche si on les annule.</p><p>Contrôles : 10 pages sans erreur à 390 et 1280 px, 3 séries de 10 réactions avec des ions faites en entier à chaque largeur, les 23 réactions vérifiées par le calcul (atomes, charge, plus petits entiers), typographie. « Combustions », qui utilise le même moteur, s'ouvre sans erreur. Non testé : téléphone réel, Safari sur iPhone.</p><p>Compare les captures avant et après, puis choisis Valider, Modifier (avec un commentaire) ou Refuser, qui annule la modification. « Copier mes choix », puis colle le texte dans la conversation.</p>",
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
   "commit": "5fa46dc",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "modifier",
   "commentaire": "Que des réactions pas difficiles à équilibrer (pas d'oxydoréduction qui demande d'écrire les demi-équations pour équilibrer les électrons). Par exemple : réactions de précipitation. Dans la deuxième validation, donner la liste des réactions. Comme ce sont des réactions simples, module adapté à tous les niveaux du lycée (ne pas indiquer 1re et Tle).",
   "fait": "Module 5, « Équations avec des ions » (sans indication de niveau) : cours, fiche et entraînement de 10 réactions tirées parmi 23, sans demi-équation à écrire. Le tableau des atomes a une ligne « Charge » ; il s'affiche après une erreur.<br><b>Liste des réactions</b> : Cu<sup>2+</sup> + 2 HO<sup>−</sup> → Cu(OH)<sub>2</sub> ; Fe<sup>2+</sup> + 2 HO<sup>−</sup> → Fe(OH)<sub>2</sub> ; Zn<sup>2+</sup> + 2 HO<sup>−</sup> → Zn(OH)<sub>2</sub> ; Mg<sup>2+</sup> + 2 HO<sup>−</sup> → Mg(OH)<sub>2</sub> ; Pb<sup>2+</sup> + 2 I<sup>−</sup> → PbI<sub>2</sub> ; Ca<sup>2+</sup> + 2 F<sup>−</sup> → CaF<sub>2</sub> ; 2 Ag<sup>+</sup> + CrO<sub>4</sub><sup>2−</sup> → Ag<sub>2</sub>CrO<sub>4</sub> ; CaCl<sub>2</sub> → Ca<sup>2+</sup> + 2 Cl<sup>−</sup> ; Na<sub>2</sub>SO<sub>4</sub> → 2 Na<sup>+</sup> + SO<sub>4</sub><sup>2−</sup> ; Fe<sup>3+</sup> + 3 HO<sup>−</sup> → Fe(OH)<sub>3</sub> ; Al<sup>3+</sup> + 3 HO<sup>−</sup> → Al(OH)<sub>3</sub> ; 3 Ag<sup>+</sup> + PO<sub>4</sub><sup>3−</sup> → Ag<sub>3</sub>PO<sub>4</sub> ; FeCl<sub>3</sub> → Fe<sup>3+</sup> + 3 Cl<sup>−</sup> ; Zn + 2 H<sup>+</sup> → Zn<sup>2+</sup> + H<sub>2</sub> ; Fe + 2 H<sup>+</sup> → Fe<sup>2+</sup> + H<sub>2</sub> ; Mg + 2 H<sup>+</sup> → Mg<sup>2+</sup> + H<sub>2</sub> ; 3 Ca<sup>2+</sup> + 2 PO<sub>4</sub><sup>3−</sup> → Ca<sub>3</sub>(PO<sub>4</sub>)<sub>2</sub> ; Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> → 2 Al<sup>3+</sup> + 3 SO<sub>4</sub><sup>2−</sup> ; Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> → 2 Fe<sup>3+</sup> + 3 SO<sub>4</sub><sup>2−</sup> ; Cu(OH)<sub>2</sub> + 2 H<sup>+</sup> → Cu<sup>2+</sup> + 2 H<sub>2</sub>O ; Fe(OH)<sub>3</sub> + 3 H<sup>+</sup> → Fe<sup>3+</sup> + 3 H<sub>2</sub>O ; CaCO<sub>3</sub> + 2 H<sup>+</sup> → Ca<sup>2+</sup> + CO<sub>2</sub> + H<sub>2</sub>O ; CO<sub>3</sub><sup>2−</sup> + 2 H<sub>3</sub>O<sup>+</sup> → CO<sub>2</sub> + 3 H<sub>2</sub>O.",
   "choix2": "valider",
   "commentaire2": ""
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
   "commit": "15f3058",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Espaces ajoutées dans toute l'application.",
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
