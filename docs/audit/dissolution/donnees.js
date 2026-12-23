// Audit de dissolution : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "dissolution",
 "titre": "Audit : dissolution d'un solide ionique",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Application juste et claire, bien adaptée à la projection : ions dessinés, équation à construire, calculs justifiés. Le défaut à corriger est sur téléphone, où l'équation est coupée.</p><p><b>4 propositions</b> (DS-01 à DS-04). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Les 16 solides ouverts à 390 px : formules, ions, équations.",
  "Calcul « m et V » relu pour 5 solides : masses molaires, concentrations et chiffres significatifs justes.",
  "Bilan complet et messages d'erreur du code relus.",
  "Aucune erreur JavaScript, aucun débordement de la page à 1280 px et 390 px.",
  "Non testé : animation jusqu'à la dissolution complète pour chaque solide, vidéoprojecteur, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "DS-01",
   "t": "Équation coupée sur téléphone",
   "type": "Présentation",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, réponses masquées (état d'ouverture), l'équation dépasse son cadre pour les 16 solides : de 4 px à gauche (KCl) à 43 px (Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>), où la case du second ion est coupée à droite. Comme le contenu est centré, la partie gauche reste cachée même en faisant défiler.",
   "prop": "Sur petit écran, passer les titres « Équation », « Pour 1… », « Dissous » au-dessus de chaque ligne et réduire les cases ; aligner à gauche s'il faut encore défiler.",
   "ou": "ds.css",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "DS-02",
   "t": "Aucune mémoire ni série",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "L'élève peut vérifier l'équation d'un solide et exprimer une concentration, mais rien ne compte ses réussites ni ne lui dit quels solides restent à faire : l'application n'enregistre pas de progression.",
   "prop": "Un compteur « équations justes sans aide : 3 / 16 » gardé dans le navigateur, avec un ✓ devant chaque solide réussi dans la liste.",
   "ou": "ds.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "DS-03",
   "t": "Titre coupé et petits textes",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px : « Dissolution d'un solide ioni… » en haut de page ; légendes du bécher à 8,1 px, charge des ions à 6,2 px.",
   "prop": "Titre court sur téléphone (« Dissolution ») ; bécher moins haut mais dessiné plus gros.",
   "ou": "ds.js, index.html",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "DS-04",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "62 espaces à corriger dans le code, dont 10 visibles (« c = [ion] / nombre… »).",
   "prop": "Correction automatique du fichier.",
   "ou": "ds.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
