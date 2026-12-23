// Audit de statique-fluides : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "statique-fluides",
 "titre": "Audit : statique des fluides",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Cours clair, avec une vraie méthode (schéma, point haut, point bas, inconnue) et des calculs justes. Une contradiction de fond : le module 2 dit que la pression des canalisations est relative, le module 3 l'utilise comme une pression absolue.</p><p><b>7 propositions</b> (FL-01 à FL-07). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture du texte affiché par les 6 pages de cours, les 4 séries, les 9 exercices et les 4 fiches, réponses et corrections comprises.",
  "Séries tirées 60 fois (600 questions par série) : la réponse affichée par la correction est acceptée, à la précision demandée.",
  "Pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement, aucune étiquette coupée.",
  "Non testé : étiquettes et virgule du tableau au doigt, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "FL-01",
   "t": "Pression des canalisations : relative au module 2, absolue au module 3",
   "type": "Erreur",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Le module 2 fait apprendre : « la pression des canalisations est une pression relative » (« 3 bar » annoncés par le plombier). Le module 3 B prend ensuite « au moins 3 bar dans la maison » avec P<sub>C</sub> = P<sub>atm</sub> = 10<sup>5</sup> Pa, donc comme une pression absolue, et trouve h ≈ 20,4 m ; avec une pression relative de 3 bar, il faudrait 30,6 m. Même mélange dans « Pour 4 bar », la série 3 et l'exercice 20 (6,5 bar absolus comparés à 2 bars).",
   "prop": "Écrire « pression absolue » dans les énoncés du module 3 (cours, série, fiche), et rappeler en une phrase le lien avec ce que lirait un manomètre. Pour l'exercice 20, ajouter une remarque dans la correction sans changer l'énoncé.",
   "ou": "module_3b_cours.html, module_3_questions.html, fiche_3.html, exercices.js",
   "page": "modules/module_3b_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "FL-02",
   "t": "Le cric multiplie la force, mais pas l'énergie",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Rien ne dit ce que l'on perd en échange de la force : le petit piston doit parcourir 100 fois plus de distance que le grand. L'idée n'apparaît que dans l'explication d'un mauvais choix de l'exercice 21. L'élève peut croire que le cric crée de l'énergie, ce que le chapitre « Énergie et puissance » interdit.",
   "prop": "Une remarque dans le module 4 : F<sub>1</sub> × d<sub>1</sub> = F<sub>2</sub> × d<sub>2</sub>, avec les valeurs de l'exemple (100 cm d'un côté, 1 cm de l'autre).",
   "ou": "module_4_cours.html, fiche_4.html",
   "page": "modules/module_4_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "FL-03",
   "t": "Choix à ordre fixe : la bonne réponse est presque toujours en premier",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "16 choix sur 17 dans les exercices, 4 sur 4 dans la série 4, 3 sur 3 dans la série 2. Seuls les choix de formule sont dans un ordre utile.",
   "prop": "Mélanger les choix, sauf les listes de formules.",
   "ou": "modules/exercices.js, module_1_questions.html à module_4_questions.html",
   "page": "modules/module_5.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "FL-04",
   "t": "Exercice en cours perdu au rechargement",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Seul le score final est gardé. Recharger ou quitter la page au milieu d'un exercice ramène à la liste et tout est à refaire. L'exercice 20 compte 12 questions, le 21 en compte 8 et le 22, 7.",
   "prop": "Garder les questions déjà faites dans le navigateur et proposer « Reprendre à la question n », comme dans « Mouvement dans un champ uniforme ».",
   "ou": "modules/module_5.html, moteur de questions",
   "page": "modules/module_5.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "FL-05",
   "t": "Exercice 20 : 12 questions d'affilée",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "C'est l'exercice le plus long de l'application, et il mélange hydrostatique (questions a à e) et consommation d'eau (f à h).",
   "prop": "Le couper en deux parties dans la liste : « L'eau d'un chalet : la pression » et « L'eau d'un chalet : la consommation ».",
   "ou": "modules/exercices.js",
   "page": "modules/module_5.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "FL-06",
   "t": "g = 9,8 ou 9,81, N·kg<sup>−1</sup> ou m·s<sup>−2</sup>",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le module 1 prend 9,81 N/kg, les modules 3 et 4 prennent 9,8 m·s<sup>−2</sup>, les exercices 9,81 N·kg<sup>−1</sup> puis 9,81 m·s<sup>−2</sup>. L'eau de mer est aussi calculée avec 1 000 kg·m<sup>−3</sup> sans le dire.",
   "prop": "Une valeur et une unité partout : 9,81 N·kg<sup>−1</sup> ; pour la mer, préciser « on prend la même masse volumique que l'eau douce ».",
   "ou": "pages des modules 1, 3 et 4",
   "page": "modules/module_3a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "FL-07",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique relève 135 espaces ordinaires autour de « = » et « / » ou devant une ponctuation double, dans les pages affichées.",
   "prop": "Correction automatique avec l'outil du dépôt, puis nouveau contrôle des pages affichées.",
   "ou": "sf.js, pages des modules",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
