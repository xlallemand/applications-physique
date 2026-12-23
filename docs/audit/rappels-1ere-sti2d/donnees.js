// Audit de rappels-1ere-sti2d : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "rappels-1ere-sti2d",
 "titre": "Audit : rappels de 1ère STI2D",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Petite application claire et sans défaut de fonctionnement : chaque mauvais choix a son explication et la typographie est faite. Une question sur le dioxygène refuse une réponse vraie, et rien n'oblige l'élève à vérifier le OH à côté du =O.</p><p><b>5 propositions</b> (RP-01 à RP-05). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture du texte affiché par les 2 pages de cours, les 2 séries, les 6 exercices et les 2 fiches, réponses et corrections comprises.",
  "Séries tirées 60 fois (600 questions par série) : aucune réponse juste refusée en dehors du constat RP1.",
  "Les neuf pictogrammes, leur nom, leur danger et leurs précautions : justes.",
  "Pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement, aucun texte trop petit.",
  "Non testé : entourer les groupes au doigt, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "RP-01",
   "t": "Bouteille de dioxygène : « gaz sous pression » refusé",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 2 : « Quel pictogramme porte une bouteille de dioxygène ? » Seul « comburant » est accepté. Or une vraie bouteille de dioxygène porte <b>aussi</b> le pictogramme « gaz sous pression », proposé dans les choix et compté faux.",
   "prop": "Demander « Le dioxygène fait brûler les autres produits : quel pictogramme signale ce danger ? », ou remplacer « gaz sous pression » par un autre choix. Le bilan précise que la bouteille porte les deux.",
   "ou": "module_2_questions.html (question « Inflammable ou comburant ? »)",
   "page": "modules/module_2_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "RP-02",
   "t": "Le =O seul : un piège qui manque",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Toutes les molécules qui contiennent un =O sont des acides carboxyliques. L'élève peut tout réussir avec la règle fausse « =O → carboxyle », sans jamais regarder le OH.",
   "prop": "Ajouter une molécule piège, l'acétone : « le C porte un =O mais pas de OH : ce n'est pas un groupe carboxyle » (sans demander le nom du groupe).",
   "ou": "rp.js, module_1_cours.html, module_1_questions.html",
   "page": "modules/module_1_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "RP-03",
   "t": "« Combien de groupes ? » : erreurs sans explication",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Seul le nombre d'atomes d'oxygène a son message. Pour le glycérol (3 groupes), 1, 2 et 4 renvoient la même aide générale.",
   "prop": "« Il en manque : compte aussi le OH du milieu », et mettre les groupes trouvés en évidence sur la molécule.",
   "ou": "module_1_questions.html",
   "page": "modules/module_1_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "RP-04",
   "t": "Précautions : questions sans relief",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Une fois le pictogramme reconnu, la bonne précaution se devine : les deux autres choix parlent d'un danger sans rapport. Le bac demande de l'écrire soi-même.",
   "prop": "Ajouter des questions en situation : « du kérosène est renversé près d'un moteur chaud : que faire en premier ? » ou « quels équipements pour déboucher un évier à la soude ? ».",
   "ou": "module_2_questions.html, rp.js",
   "page": "modules/module_2_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "RP-05",
   "t": "Exercice en cours perdu au rechargement",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Seul le score final est gardé. Recharger ou quitter la page au milieu d'un exercice ramène à la liste et tout est à refaire. Les exercices sont courts (2 à 5 questions) : la perte est faible ici.",
   "prop": "Garder les questions déjà faites dans le navigateur et proposer « Reprendre à la question n », comme dans « Mouvement dans un champ uniforme ».",
   "ou": "modules/module_3.html, moteur de questions",
   "page": "modules/module_3.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
