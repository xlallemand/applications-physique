// Audit de chromatographie : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "chromatographie",
 "titre": "Audit : chromatographie sur couche mince",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>4 modifications réalisées</b>. Chaque modification a ses propres commits ; les plus anciennes peuvent demander une retouche si on les annule.</p><p>Contrôles : série du module 3 faite en entier (390 px), 200 séries tirées au hasard (toujours 10 questions, un seul rapport frontal) ; page du rapport frontal faite en entier ; index de recherche refait ; typographie. Non testé : un téléphone réel.</p><p>Compare les captures avant et après, puis choisis Valider, Modifier (avec un commentaire) ou Refuser, qui annule la modification. « Copier mes choix », puis colle le texte dans la conversation.</p>",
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
   "commit": "9d6bb8e",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Animation, légende du schéma et question notée disent maintenant : la cuve fermée reste saturée en vapeur d'éluant, l'élution est régulière, et on ne respire pas l'éluant, toxique."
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
   "commit": "60116ac",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Question ajoutée à la série du module 3 : mesurer h et H à la règle, calculer le rapport frontal, trouver l'espèce dans la table (26 cas possibles). Pour rester à 10 questions, la série compte 5 chromatogrammes au lieu de 6. Tous les élèves la rencontrent, y compris en seconde : dis-moi si tu préfères une série à part."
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
   "commit": "9215f1a",
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Icône calculatrice à côté de chaque case du rapport frontal ; les deux calculs de la comparaison et la conclusion sont chacun sur leur ligne."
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
   "commit": "37b23ef",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "108 espaces corrigées ; contrôle des pages affichées : 0 manque."
  }
 ],
 "phase": "resultat"
};
