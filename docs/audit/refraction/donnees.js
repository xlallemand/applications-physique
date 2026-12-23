// Audit de refraction : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "refraction",
 "titre": "Audit : réfraction",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Application solide : manipulations soignées, simulateur proche du TP, calculs guidés pas à pas. Une panne à corriger en priorité : environ une série notée sur cinq se bloque avant la fin.</p><p><b>5 propositions</b> (RF-01 à RF-05). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Textes des 10 pages lus, valeurs du cours et des exercices recalculées : justes.",
  "Série du module 4 : 1 750 questions générées et leurs figures dessinées, pour repérer les tirages impossibles ; blocage reproduit à l'écran.",
  "10 pages ouvertes à 1280 px et 390 px : aucune erreur à l'ouverture, aucun débordement de page.",
  "Simulateurs et manipulations regardés sur téléphone.",
  "Non testé : déroulé complet des parcours des modules 2 et 3, gestes au doigt."
 ],
 "props": [
  {
   "id": "RF-01",
   "t": "La série notée peut se bloquer",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Pour un rayon qui sort du verre ou de l'eau, l'angle d'incidence est tiré jusqu'à 50°. Au-delà de 41,8° (verre) ou 48,8° (eau), il n'y a pas de rayon réfracté : le dessin plante. L'élève ne voit que « Schéma A », sans figure ni autre choix, et ne peut plus continuer. Cela touche environ 6 % des questions de schéma et de loi, soit près d'une série sur cinq ; toute la série est perdue.",
   "prop": "Limiter l'angle à 38° du verre vers l'air et à 45° de l'eau vers l'air dans ces deux types de questions.",
   "ou": "modules/series.js (schemaCorrect, ecrireLoi)",
   "page": "modules/module_4_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "RF-02",
   "t": "« Un rayon de lumière passe de le verre dans l'air »",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "L'énoncé colle « de » et le nom du milieu. Avec le verre, on lit « passe de le verre » ou « sort de le verre ». La faute revient dans tous les types de questions de la série.",
   "prop": "Ajouter la forme « du verre », « du plexiglas », « de l'eau » à chaque milieu.",
   "ou": "modules/series.js, rf.js (MILIEUX)",
   "page": "modules/module_4_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "RF-03",
   "t": "Sur téléphone, la dernière case de la loi est cachée",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La loi se construit dans 7 cases sur une seule ligne. À 390 px, la septième est coupée au bord : l'élève peut croire qu'il n'y en a que six et ne pas savoir où poser sin(i₂).",
   "prop": "Passer à la ligne après le signe =, un membre par ligne.",
   "ou": "modules/rf.js, rf.css",
   "page": "modules/module_3b_manip.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "RF-04",
   "t": "La réflexion totale n'est jamais évoquée",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Du verre ou de l'eau vers l'air, un élève qui prend un grand angle dans une question ou dans sa tête obtient sin(i₂) > 1 et « Erreur » à la calculatrice. Rien n'explique ce cas. Il est hors programme de Seconde, mais une ligne suffit.",
   "prop": "Un encart facultatif dans le parcours 2 : « si sin(i₂) dépasse 1, il n'y a pas de rayon réfracté ».",
   "ou": "modules/module_3c_manip.html",
   "page": "modules/module_3c_manip.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "RF-05",
   "t": "21 espaces insécables manquent",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le signe = ou / peut se retrouver seul en début de ligne sur téléphone.",
   "prop": "Passer l'outil typographique.",
   "ou": "modules/*.js, *.html",
   "page": "modules/module_3a_cours.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
