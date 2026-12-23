// Audit de spectre-signal : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "spectre-signal",
 "titre": "Audit : spectre d'un signal",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Excellente application : le simulateur à poignées fait vraiment comprendre la somme de sinusoïdes, et les spectres se lisent bien, même sur téléphone. Il ne reste que des retouches.</p><p><b>7 propositions</b> (SS-01 à SS-07). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture du texte affiché par les 5 pages de cours, la simulation, les 3 séries, les 6 exercices et les 3 fiches, réponses et corrections comprises.",
  "Séries tirées 60 fois (600 questions par série) : aucune réponse juste refusée.",
  "Fréquences, rangs, périodes et bandes passantes recalculés : justes. Forme des signaux comparée à leur spectre.",
  "Pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement, aucun texte trop petit ; figures regardées à 390 px.",
  "Non testé : poignées du simulateur et curseurs au doigt, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "SS-01",
   "t": "Exercice en cours perdu au rechargement",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Seul le score final est gardé. Recharger ou quitter la page au milieu d'un exercice ramène à la liste et tout est à refaire. Les exercices 9 et 13 comptent 8 questions, l'exercice 6 en compte 7.",
   "prop": "Garder les questions déjà faites dans le navigateur et proposer « Reprendre à la question n », comme dans « Mouvement dans un champ uniforme ».",
   "ou": "modules/module_4.html, moteur de questions",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SS-02",
   "t": "Le fondamental est-il un harmonique ?",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Exercice 11 : « Quels sont les rangs des harmoniques ? » attend 1, 3, 5… Exercice 14 : la même question attend 3, 5 et 7, sans le rang 1. Le cours dit que les harmoniques commencent au rang 2.",
   "prop": "Une seule règle partout, celle du cours. Dans l'exercice 11, demander « les rangs des raies » ou accepter la liste sans le 1.",
   "ou": "modules/exercices.js",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SS-03",
   "t": "Le son : hauteur et timbre à peine cités",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Deux exercices et plusieurs questions portent sur des sons, et les corrections parlent du « timbre ». Le cours ne dit jamais que la fréquence du fondamental donne la hauteur du son, et que les harmoniques donnent le timbre.",
   "prop": "Un encadré dans le cours 1 du module 2, avec les spectres de la guitare et de l'orgue pour la même note, et une question « à toi ». Un bouton pour écouter les deux sons serait un vrai plus.",
   "ou": "module_2a_cours.html, fiche_2.html",
   "page": "modules/module_2a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SS-04",
   "t": "Raies possibles : erreurs sans explication",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "« Laquelle de ces fréquences peut composer le signal ? » et « Laquelle de ces raies est impossible ? » : une seule aide générale, sans calcul sur la fréquence choisie.",
   "prop": "« 750 / 300 = 2,5 : ce n'est pas un nombre entier. »",
   "ou": "module_1_questions.html, module_2_questions.html",
   "page": "modules/module_1_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SS-05",
   "t": "Étiquettes qui se touchent sur téléphone",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, a<sub>1</sub> est écrit sur « a<sub>n</sub> (en mV) » (spectre de l'exemple du cours et fiche 2) et sur « bande passante » (cours 2 du module 3).",
   "prop": "Laisser une marge au-dessus de la plus haute raie ; écrire « bande passante » à droite de a<sub>1</sub>.",
   "ou": "sp.js (figSpectre)",
   "page": "modules/module_2a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SS-06",
   "t": "« Les rangs 5 », « 3 + (0) »",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 3 : un choix s'écrit « Les rangs 5 » quand il n'y a qu'un rang. Cours 1 et série 1 : a<sub>0</sub> = (3 + (0)) / 2, avec des parenthèses inutiles.",
   "prop": "« Le rang 5 » ; des parenthèses seulement pour un nombre négatif.",
   "ou": "module_3_questions.html, module_1_cours.html, module_1_questions.html",
   "page": "modules/module_3_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SS-07",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique relève 108 espaces ordinaires autour de « = » et « / » ou devant une ponctuation double, dans les pages affichées.",
   "prop": "Correction automatique avec l'outil du dépôt, puis nouveau contrôle des pages affichées.",
   "ou": "sp.js, exercices.js, pages des modules",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
