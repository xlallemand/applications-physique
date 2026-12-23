// Audit de lewis : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "lewis",
 "titre": "Audit : schémas de Lewis",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Très bonne application : atomes, construction, vérification et complétion, avec un diagnostic précis pour chaque erreur, aucune erreur de chimie relevée. Pour la Tle spé, il manque les ions et la lacune électronique.</p><p><b>3 propositions</b> (LE-01 à LE-03). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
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
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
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
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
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
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
