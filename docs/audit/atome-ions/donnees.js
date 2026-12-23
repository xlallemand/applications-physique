// Audit de atome-ions : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "atome-ions",
 "titre": "Audit : atome et ions",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Application juste et bien pensée : simulateurs clairs, séries variées, chaque mauvaise réponse a son explication. Le défaut principal est sur téléphone : dans le module « Former un ion », le dessin de l'atome devient minuscule et des textes se superposent.</p><p><b>7 propositions</b> (AI-01 à AI-07). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture de tout le code des simulateurs et des deux séries (questions, corrections, messages d'erreur).",
  "Séries tirées 12 fois chacune (environ 240 questions) : réponses numériques affichées puis retapées, toutes acceptées ; toutes les mauvaises options essayées, toutes ont une explication ; ordre des réponses mélangé.",
  "Numéros atomiques, masses A, configurations, charges en coulombs et formules des composés ioniques contrôlés : justes.",
  "5 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; simulateurs regardés à 390 px (hauteurs 660, 740 et 844 px) et à 1280 px.",
  "Non testé : glisser des électrons au doigt, composition des configurations par toutes les erreurs possibles, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "AI-01",
   "t": "« Former un ion » : dessin minuscule et textes superposés sur téléphone",
   "type": "Présentation",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Module 3 à 390 px de large. Pour une hauteur visible de 660 px, courante quand la barre du navigateur est affichée, le schéma en couches ne fait plus que 42 px de haut (82 px pour une hauteur de 740 px) : impossible de toucher un électron. La ligne « atome (neutre) » s'écrit par-dessus « 4 neutrons ». Tout rentre seulement à partir de 844 px.",
   "prop": "Sur petit écran, laisser la page défiler et garantir au moins 180 px au dessin ; placer « atome (neutre) » sous les nombres de protons et de neutrons ; ne garder les deux encadrés de texte que dans l'onglet « Charges ».",
   "ou": "at.css (page de simulation), ion.js",
   "page": "modules/module_3_simulation.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "AI-02",
   "t": "Ions potassium et calcium absents des ions à connaître",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le programme de 2de demande sept ions : H<sup>+</sup>, Na<sup>+</sup>, K<sup>+</sup>, Ca<sup>2+</sup>, Mg<sup>2+</sup>, Cl<sup>−</sup>, F<sup>−</sup>. L'application n'en donne que cinq comme « à connaître » (limite Z ⩽ 18), et la question « Noms et formules des ions » n'interroge jamais K<sup>+</sup> ni Ca<sup>2+</sup>, qui apparaissent pourtant dans les composés ioniques.",
   "prop": "Ajouter K<sup>+</sup> et Ca<sup>2+</sup> à la question sur les noms (elle ne demande pas de configuration), et une phrase dans le simulateur : « À connaître aussi : K<sup>+</sup> (potassium) et Ca<sup>2+</sup> (calcium), éléments après l'argon ».",
   "ou": "series.js (IONS_NOMS), ion.js (NOMS)",
   "page": "modules/module_4_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "AI-03",
   "t": "Pas de fiche récapitulative",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "L'application compte deux simulateurs et deux séries, mais aucune page à relire avant un contrôle : écriture <sup>A</sup><sub>Z</sub>X, ordre de remplissage, valence, règles du duet et de l'octet, ions à connaître, formule d'un composé ionique.",
   "prop": "Une fiche « À retenir » par thème (l'atome, les ions), au format des autres applications, avec le lien vers la série.",
   "ou": "nouvelles pages fiche_1.html et fiche_2.html, PLAN de at.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "AI-04",
   "t": "Taille et masse de l'atome jamais abordées",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Le programme de 2de demande de comparer la taille et la masse d'un atome et de son noyau. Rien dans cette application : le noyau est dessiné énorme, sans avertissement, et aucune question ne porte sur la masse des nucléons.",
   "prop": "Une phrase sous le dessin : « Le dessin n'est pas à l'échelle : l'atome est environ 100 000 fois plus grand que son noyau », et deux questions dans la série du module 2 : rapport des tailles, masse approchée d'un atome (A × masse d'un nucléon).",
   "ou": "construire.js, series.js",
   "page": "modules/module_1_simulation.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "AI-05",
   "t": "« Cet ion n'existe pas » : dire « n'est pas stable »",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La question « Cet ion existe-t-il ? » demande ensuite si l'ion « est stable », et la correction conclut « cet ion n'existe pas » (pour O<sup>−</sup> ou Be<sup>+</sup> par exemple). La règle de l'octet dit seulement qu'il n'est pas stable ; le simulateur, lui, écrit bien « n'est pas stable ».",
   "prop": "Titre « Cet ion est-il stable ? » et conclusion « cet ion n'est pas stable », comme dans le simulateur.",
   "ou": "series.js (qExiste)",
   "page": "modules/module_4_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "AI-06",
   "t": "Défis « À essayer » perdus au rechargement",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les 5 défis du module 1 et les 6 du module 3 ne sont gardés nulle part : recharger la page les efface, et le module n'est marqué fait que si tous sont réussis d'affilée.",
   "prop": "Garder les défis réussis dans le navigateur.",
   "ou": "at.js (AT.defis)",
   "page": "modules/module_3_simulation.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "AI-07",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "192 espaces ordinaires autour de « = » et « / » dans les fichiers, dont 50 visibles à l'ouverture des pages (« Z = 1 »).",
   "prop": "Correction automatique avec l'outil du dépôt, puis nouveau contrôle des pages affichées.",
   "ou": "at.js, construire.js, series.js",
   "page": "modules/module_1_simulation.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
