// Audit de lunette-astronomique : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "lunette-astronomique",
 "titre": "Audit : lunette astronomique",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>L'une des applications les plus abouties : constructions de rayons à faire soi-même, progression claire jusqu'au cercle oculaire, tous les mauvais choix expliqués, physique juste. Restent des réponses arrondies refusées et des schémas aux textes trop petits sur téléphone.</p><p><b>6 propositions</b> (LA-01 à LA-06). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture du texte affiché par les 6 cours, les 3 séries, les 11 exercices et les 3 fiches, réponses et corrections comprises.",
  "16 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement de la page.",
  "Valeurs recalculées (conjugaison, grossissement, cercle oculaire, Albireo, maquette) : justes.",
  "Séries tirées des centaines de fois, la réponse affichée saisie telle quelle.",
  "Rechargement d'une page au milieu d'un exercice ; taille des textes des schémas à 390 px.",
  "Atelier et simulateur ouverts à 390 px. Non testé : tracé des rayons au doigt, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "LA-01",
   "t": "Arrondis corrects refusés",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Séries : vergence « 13 δ » (valeur 12,5) ; cercle oculaire « 1,6 mm » (valeur 1,556) ; angle α′ « 1,1 × 10<sup>−2</sup> » (valeur 0,0115). Exercice Albireo : « 1,2 × 10<sup>−2</sup> rad » refusé, alors que les données ont 2 chiffres significatifs (valeur 1,154 × 10<sup>−2</sup>).",
   "prop": "Accepter tout arrondi correct à 2 chiffres significatifs, en plus de la tolérance actuelle.",
   "ou": "module_1_questions.html, module_3_questions.html, exercices.js",
   "page": "modules/module_3_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "LA-02",
   "t": "Schéma de la lunette : textes trop petits sur téléphone",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 px, « F′₁ et F₂ », « B₁ », α et α′ font 7,3 à 8,6 px sur le schéma complet (cours 3b, 3c, 3d, fiche 3). C'est la figure sur laquelle on démontre G = f′₁ / f′₂.",
   "prop": "Sur téléphone, figure plus haute et textes à 11 px au moins.",
   "ou": "modules/figures.js",
   "page": "modules/module_3c_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "LA-03",
   "t": "Exercice en cours perdu au rechargement",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Recharger la page ramène à la liste et tout est à refaire, constructions comprises. « Le cercle oculaire » et « Le montage 4f » comptent chacun plus de 10 questions.",
   "prop": "Garder les questions déjà faites dans le navigateur et proposer « Reprendre à la question n ».",
   "ou": "modules/module_4.html",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "LA-04",
   "t": "La bonne réponse est presque toujours la première",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Quand l'ordre des choix est fixe, la bonne réponse est en tête 11 fois sur 12 dans les exercices et 8 fois sur 10 dans les séries.",
   "prop": "Mélanger les choix à chaque ouverture.",
   "ou": "modules/exercices.js, séries",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "LA-05",
   "t": "Maquette : la distance Terre-Lune trouvée n'est pas discutée",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "L'exercice 9 donne 4,3 × 10<sup>5</sup> km ; le cours 3a donne 3,84 × 10<sup>5</sup> km. L'élève voit deux valeurs différentes sans commentaire.",
   "prop": "Une ligne dans la correction : écart de 13 % environ, dû à la lecture de A₁B₁ (2 carreaux) sur le schéma.",
   "ou": "modules/exercices.js",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "LA-06",
   "t": "Encadré du cours 3b à faire défiler, espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, « Pourquoi F′₁ = F₂ ? » fait 484 px pour 288 : la phrase ne passe pas à la ligne. 70 espaces manquantes autour de = et /, surtout au cours 3d et dans la liste des exercices.",
   "prop": "Laisser la phrase passer à la ligne ; correction automatique des espaces.",
   "ou": "la.css, module_3b_cours.html, module_3d_cours.html, module_4.html",
   "page": "modules/module_3b_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
