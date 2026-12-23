// Audit de energie-nucleaire : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "energie-nucleaire",
 "titre": "Audit : énergie nucléaire",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Application très soignée : le tableau réactifs / produits rend le défaut de masse clair, et les données sont variées. La règle de classement met en défaut la radioactivité α, et la réaction en chaîne et la centrale ne sont jamais expliquées.</p><p><b>7 propositions</b> (NU-01 à NU-07). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture du texte affiché par les 6 pages de cours, les 3 séries, les 7 exercices et les 3 fiches, réponses et corrections comprises.",
  "Séries tirées 60 fois (600 questions par série) : la réponse affichée par la correction est toujours acceptée.",
  "Conservation de A et de Z, défauts de masse et énergies recalculés pour les exemples et les exercices : justes.",
  "Pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement de page ; figures regardées à 390 px.",
  "Non testé : tableaux de masses au doigt, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "NU-01",
   "t": "Classer une réaction : regarder d'abord le nombre de réactifs",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La méthode dit : plus grand A à gauche → fission ; le même des deux côtés → radioactivité. Appliquée à <sup>235</sup>U → <sup>231</sup>Th + <sup>4</sup>He, elle donne « fission » : il faut ensuite une exception. Or la radioactivité α est le cas le plus courant.",
   "prop": "Deux questions dans l'ordre : 1. « Un seul noyau à gauche ? » → radioactivité, et la particule émise donne α, β<sup>−</sup> ou β<sup>+</sup>. 2. Sinon, plus grand A à gauche → fission ; à droite → fusion.",
   "ou": "module_1a_cours.html, module_1b_cours.html, fiche_1.html, nuc.js (messages)",
   "page": "modules/module_1a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "NU-02",
   "t": "Réaction en chaîne et centrale : à peine citées",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "« Une centrale nucléaire utilise la fission » : c'est tout ce que dit le cours. L'exercice 6 parle de « réactions en chaîne amplifiées ou stabilisées » sans que le mot ait été expliqué. Le lien avec l'électricité (chaleur, vapeur, turbine, alternateur) est absent.",
   "prop": "Une étape courte à la fin du cours 1 : schéma de la réaction en chaîne (les neutrons libérés provoquent d'autres fissions), barres de contrôle qui absorbent des neutrons, chaîne énergétique de la centrale. Deux questions dans la série 1.",
   "ou": "module_1a_cours.html, module_1_questions.html, fiche_1.html",
   "page": "modules/module_1a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "NU-03",
   "t": "Exercice en cours perdu au rechargement",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Seul le score final est gardé. Recharger ou quitter la page au milieu d'un exercice ramène à la liste et tout est à refaire. Les exercices 4 et 5 comptent 9 questions chacun, les exercices 1 et 3 en comptent 7.",
   "prop": "Garder les questions déjà faites dans le navigateur et proposer « Reprendre à la question n », comme dans « Mouvement dans un champ uniforme ».",
   "ou": "modules/module_4.html, moteur de questions",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "NU-04",
   "t": "Masse de pétrole : 21 000 kg refusé",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Exercice 3, question 5 : le pouvoir calorifique (42 MJ·kg<sup>−1</sup>) a 2 chiffres significatifs, donc la réponse bien arrondie est 2,1 × 10<sup>4</sup> kg. Elle est refusée. La case affiche 20 545 kg alors que la correction écrit 2,05 × 10<sup>4</sup> ; dans l'exercice 4, 9 027 kg contre 9,0 × 10<sup>3</sup>.",
   "prop": "Accepter la valeur à 2 chiffres et afficher dans la case la valeur arrondie de la correction.",
   "ou": "modules/exercices.js",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "NU-05",
   "t": "Trop de chiffres après Δm = −5,9 × 10<sup>−30</sup> kg",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Δm est une différence de masses très proches : il ne reste que 2 chiffres significatifs (−5,9 × 10<sup>−30</sup> kg, −9,6 × 10<sup>−30</sup> kg). Les énergies sont pourtant données avec 3 chiffres (5,31 × 10<sup>−13</sup> J ; 3,32 MeV ; 8,64 × 10<sup>−13</sup> J).",
   "prop": "Une remarque dans le cours 1 du module 2 : « on perd des chiffres en soustrayant : garde toutes les décimales des masses » ; demander 2 chiffres dans ces cas.",
   "ou": "module_2a_cours.html, module_2b_cours.html, exercices.js",
   "page": "modules/module_2a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "NU-06",
   "t": "Exercice 6 : tableaux sans explication",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "« Fission ou fusion ? » et « Ces réactions peuvent-elles se produire ? » : quand l'élève se trompe, aucun message ne vise la ligne fausse.",
   "prop": "Un message par ligne : « 2 H<sub>2</sub> + O<sub>2</sub> : ce sont des molécules, c'est une réaction chimique. »",
   "ou": "modules/exercices.js",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "NU-07",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique relève 93 espaces ordinaires autour de « = » et « / » ou devant une ponctuation double, dans les pages affichées.",
   "prop": "Correction automatique avec l'outil du dépôt, puis nouveau contrôle des pages affichées.",
   "ou": "nuc.js, exercices.js, pages des modules",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
