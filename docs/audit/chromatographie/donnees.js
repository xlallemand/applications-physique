// Audit de chromatographie : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "chromatographie",
 "titre": "Audit : chromatographie sur couche mince",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Très bonne application : les gestes sont dans l'ordre du laboratoire, chaque erreur de justification a son message. Une explication est incomplète et le rapport frontal n'est pas évalué.</p><p><b>4 propositions</b> (CM-01 à CM-04). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture de tous les textes, questions et messages d'erreur du code.",
  "Les 4 pages ouvertes à 390 px et 1280 px : aucune erreur JavaScript, aucun débordement, aucun petit texte.",
  "Comparaison des rapports frontaux relue dans le code (choix mélangés, calculs justes).",
  "Non testé : une CCM complète et une série de 10 questions jusqu'au score, le tracé du trait au doigt."
 ],
 "props": [
  {
   "id": "CM-01",
   "t": "Rôle du couvercle incomplet",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "L'application explique le couvercle seulement par la toxicité et l'évaporation de l'éluant (animation, légende, question notée). La raison principale en CCM manque : garder la cuve saturée en vapeur d'éluant, pour que l'éluant monte régulièrement sans s'évaporer de la plaque.",
   "prop": "Compléter les trois textes : « la cuve fermée reste saturée en vapeur d'éluant : l'élution est régulière, et on ne respire pas l'éluant, toxique ».",
   "ou": "animation.js, cc.js, series.js",
   "page": "modules/module_3_questions.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "CM-02",
   "t": "Rapport frontal jamais évalué",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Le rapport frontal a sa page (mesurer, comparer, identifier), mais la série notée du module 3 n'en contient aucune question.",
   "prop": "Ajouter à la série une question avec plaque et règle : mesurer h et H, calculer R<sub>f</sub>, identifier l'espèce dans une table. Série du module 3 inchangée si tu veux rester au niveau seconde : dans ce cas, une petite série à part sur la page du rapport frontal.",
   "ou": "series.js, rapport.js",
   "page": "modules/module_2_rf.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "CM-03",
   "t": "Pas d'icône calculatrice, calcul sur une ligne",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Page du rapport frontal : les champs « R<sub>f</sub> = » n'ont pas l'icône calculatrice demandée par la charte. Dans la comparaison, la correction met les deux calculs sur la même ligne (« R<sub>f</sub>(X) = … = … et R<sub>f</sub>(Y) = … = … »).",
   "prop": "Ajouter l'icône et écrire un calcul par ligne.",
   "ou": "rapport.js",
   "page": "modules/module_2_rf.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "CM-04",
   "t": "Espaces insécables manquantes",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique relève 8 endroits où une espace ordinaire entoure « = » ou « / », ou précède une ponctuation double. Elles sont autour de « h = » et « H = ».",
   "prop": "Corriger avec l'outil du dépôt puis relancer le contrôle des pages affichées.",
   "ou": "rapport.js",
   "page": "modules/module_2_rf.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
