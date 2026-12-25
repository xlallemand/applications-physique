// Audit de lewis : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "lewis",
 "titre": "Audit : schémas de Lewis",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>3 modifications réalisées</b>. Chaque modification a ses propres commits ; les plus anciennes peuvent demander une retouche si on les annule.</p><p>Contrôles : 7 pages sans erreur à 390 et 1280 px, les 6 édifices de la nouvelle manipulation faits en entier aux deux largeurs. Il reste 19 espaces insécables manquantes dans le tableau périodique, qui vient de l'application « Classification périodique » (non touchée). Non testé : téléphone réel, Safari sur iPhone.</p><p>Compare les captures avant et après, puis choisis Valider, Modifier (avec un commentaire) ou Refuser, qui annule la modification. « Copier mes choix », puis colle le texte dans la conversation.</p>",
 "verifie": [
  "Lecture de tous les textes et diagnostics du code, et de plusieurs tirages de l'entraînement.",
  "Module 1 joué à 390 px pour les six atomes (H, C, N, O, S, Cl) : enchaînement, tableau récapitulatif conservé au rechargement.",
  "5 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement.",
  "Non testé : toutes les molécules des modules 1 à 3 une à une, glisser au doigt, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "LE-01",
   "t": "Ni ion, ni lacune électronique",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "L'application s'arrête aux molécules neutres du programme de 2de. En 1re et Tle spé, l'élève a besoin de H<sub>3</sub>O<sup>+</sup>, HO<sup>−</sup>, NH<sub>4</sub><sup>+</sup>, d'un ion carboxylate et de BF<sub>3</sub> ou AlCl<sub>3</sub> (couples acide-base, sites accepteurs et donneurs). Aucune autre application du portail ne fait construire ces schémas.",
   "prop": "Une manipulation « Ions et lacune (1re et Tle) » : compter les électrons de l'atome dans l'édifice, en déduire sa charge, repérer une lacune ; 6 situations avec les outils existants.",
   "ou": "nouvelle page, lw-schema.js",
   "page": "modules/module_2_manip.html",
   "commit": "fa92241",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Module 5, « Ions et lacune (1re et Tle) » : H<sub>3</sub>O<sup>+</sup>, HO<sup>−</sup>, NH<sub>4</sub><sup>+</sup>, HCO<sub>2</sub><sup>−</sup> (ion carboxylate), BF<sub>3</sub>, AlCl<sub>3</sub>. Pour chaque atome : électrons de valence de l'atome seul, électrons dans l'édifice (1 par liaison, 2 par doublet non liant), charge ; puis toucher l'atome qui a une lacune, ou « Aucune lacune ». La charge s'écrit sur le schéma, la lacune est un petit rectangle vide.",
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "LE-02",
   "t": "« la molécule de eau »",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Entraînement : la consigne assemble « Construis la molécule de » et le nom, sans élision ni article. On lit « de eau », « de ammoniac ».",
   "prop": "Écrire « d'eau », « d'ammoniac », et garder « de » pour les autres noms.",
   "ou": "series.js",
   "page": "modules/module_4_questions.html",
   "commit": "ff08267",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« Construis la molécule d'eau », « d'ammoniac », « de méthane ».",
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "LE-03",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "32 espaces manquantes à l'affichage (« Z = 1 », « étape 1 / 4 », « Situation 1 / 16 »).",
   "prop": "Correction automatique des fichiers.",
   "ou": "lw.js, lw-schema.js, verifier.js",
   "page": "modules/module_1_manip.html",
   "commit": "4fd7fdd",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Espaces ajoutées dans les fichiers de l'application.",
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
