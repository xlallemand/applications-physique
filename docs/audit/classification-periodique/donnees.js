// Audit de classification-periodique : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "classification-periodique",
 "titre": "Audit : classification périodique",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Application solide et sans erreur de chimie : chaque réponse fausse a une explication précise. Le vrai problème est sur téléphone : les colonnes des halogènes et des gaz nobles sont hors de l'écran.</p><p><b>6 propositions</b> (CL-01 à CL-06). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture du code de la série et des diagnostics, des situations du module 2 et des défis du module 1.",
  "Série « Défis » tirée 24 fois (240 questions) : toutes les mauvaises options essayées, 241 explications relevées et relues par sondage ; réponses numériques affichées puis retapées, toutes acceptées.",
  "Positions, valences, ions, liaisons et doublets non liants contrôlés pour Z = 1 à 20 : justes.",
  "4 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement de page ; modules regardés aux deux largeurs.",
  "Non testé : les 10 situations du module 2 menées jusqu'au bout, glisser les cartes au doigt, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "CL-01",
   "t": "Halogènes et gaz nobles hors de l'écran sur téléphone",
   "type": "Présentation",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 px, le tableau s'arrête au milieu de la colonne 16 : F, Cl, Ne et Ar sont hors de l'écran, sans rien qui indique qu'il faut faire glisser. Or le module 2 demande de déposer une carte sur ces cases et de compter jusqu'à la dernière colonne, et les gaz nobles sont le point d'arrivée de tout le raisonnement.",
   "prop": "Réduire les cases à 36 px sur téléphone (l'écriture de la configuration ne s'affiche alors que dans le panneau) et la bande « 10 colonnes cachées » à 10 px : les 8 colonnes tiennent dans 390 px.",
   "ou": "cp.css, tableau.js (ajuster)",
   "page": "modules/module_2_manip.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "CL-02",
   "t": "Situations et défis perdus au rechargement",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les 10 situations du module 2 et les 6 défis du module 1 ne sont gardés que tant que la page est ouverte. Le module n'est marqué fait que si tout est réussi sans quitter la page.",
   "prop": "Garder dans le navigateur les pastilles déjà réussies.",
   "ou": "manip.js, cp.js (défis)",
   "page": "modules/module_2_manip.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "CL-03",
   "t": "Pas de fiche récapitulative",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Rien à relire avant un contrôle : ligne et couche externe, colonne et électrons de valence, comment trouver l'ion et le nombre de liaisons, les trois familles.",
   "prop": "Une fiche d'une page avec le tableau légendé et quatre règles, au format des autres applications.",
   "ou": "nouvelle page fiche_1.html, PLAN de cp.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "CL-04",
   "t": "La consigne donne la réponse sur les liaisons",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Défi « Prévoir le nombre de liaisons » : la consigne affichée en haut dit « Chaque atome forme autant de liaisons que le nombre d'électrons qu'il doit gagner ». La première partie demande ce nombre d'électrons, la seconde le nombre de liaisons : il suffit de le recopier.",
   "prop": "Garder cette phrase pour la correction et le message d'erreur ; consigne : « Utilise la configuration électronique de l'atome. »",
   "ou": "series.js (qLiaisons)",
   "page": "modules/module_3_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "CL-05",
   "t": "Numéro atomique et symbole se chevauchent",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, les numéros à deux chiffres (11, 12) touchent le symbole : on lit « 11Na » et « 12Mg » d'un seul bloc. À régler avec la proposition CL-01.",
   "prop": "Numéro au-dessus du symbole, ou symbole décalé de 4 px vers le bas.",
   "ou": "cp.css",
   "page": "modules/module_1_simulation.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "CL-06",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "76 espaces ordinaires autour de « = » et « / » dans les fichiers, dont 31 visibles à l'ouverture des pages (« n = 1 »).",
   "prop": "Correction automatique avec l'outil du dépôt, puis nouveau contrôle des pages affichées.",
   "ou": "cp.js, tableau.js, explorer.js",
   "page": "modules/module_1_simulation.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
