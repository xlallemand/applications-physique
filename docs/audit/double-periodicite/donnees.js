// Audit de double-periodicite : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "double-periodicite",
 "titre": "Audit : double périodicité d'une onde",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Simulation juste et très parlante : profil spatial et signal reçu tracés ensemble, y compris pour une onde non sinusoïdale. Sur téléphone, en revanche, elle est difficile à utiliser.</p><p><b>3 propositions</b> (DP-01 à DP-03). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Modèle relu dans le code (retard x/c, front d'onde, λ = c/f) et comparé à l'affichage à t ≈ 3 s, onde sinusoïdale et non sinusoïdale.",
  "Lecture et affichage des périodes à 390 px et 1280 px : aucune erreur JavaScript.",
  "Non testé : « Suivre l'onde pendant T » pour toutes les valeurs de f et c, vidéoprojecteur, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "DP-01",
   "t": "Sur téléphone, « Lecture » est à deux écrans des graphiques",
   "type": "Présentation",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 px, la page fait 1 578 px : graphiques à 247 px et 628 px, bouton Lecture à 1 226 px. L'élève lance l'animation, remonte, et ne voit jamais les deux graphiques entiers ensemble (écran de 800 px).",
   "prop": "Sur petit écran : retirer les deux dessins de mise en situation (ou les replier), réduire la hauteur des graphiques pour qu'ils tiennent ensemble, et fixer une barre Lecture / Pas à pas / ↺ en bas de l'écran.",
   "ou": "dp.css, index.html",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "DP-02",
   "t": "Rien ne demande à l'élève de mesurer",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "« Afficher les périodes » donne directement λ et T, et les valeurs sont affichées à l'ouverture. Aucune question n'est posée : l'élève regarde.",
   "prop": "Un bouton « Défi » : valeurs masquées, f et c tirés au hasard, l'élève lit T puis λ sur les graphiques et calcule c = λ / T, avec un message précis s'il confond les deux graphiques.",
   "ou": "dp.js, index.html",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "DP-03",
   "t": "Espaces insécables et petits textes",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "5 espaces manquantes (« c = 2,0 », « T = 1 / f », « λ = c / f ») ; légendes des dessins à 7,4 px et titre coupé à 390 px.",
   "prop": "Correction automatique ; titre court sur téléphone.",
   "ou": "index.html, dp.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
