// Audit de dilution : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "dilution",
 "titre": "Audit : dilution d'une solution",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Simulateur juste et bien construit : schéma, matériel, protocole et gestes s'enchaînent, et chaque refus est expliqué. Une faille : l'onglet Bilan affiche la réponse de la situation avant que l'élève ait cherché.</p><p><b>5 propositions</b> (DL-01 à DL-05). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Les 8 situations et des situations au hasard menées jusqu'au bout par un script, en mol/L puis en g/L : étiquettes, facteur de dilution, calcul, matériel, protocole. Toutes se terminent, valeurs et corrections justes.",
  "Couples pipette et fiole recalculés : chaque situation a au moins une solution avec le matériel proposé.",
  "Messages d'erreur (étiquettes, matériel, calcul, protocole, gestes) lus dans le code.",
  "Page ouverte à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; cinq onglets regardés.",
  "Non testé : les gestes de la paillasse faits au doigt, le mode plein écran sur iPhone."
 ],
 "props": [
  {
   "id": "DL-01",
   "t": "Le Bilan donne la réponse avant la recherche",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "L'onglet Bilan complète le schéma de la situation en cours avec toutes les valeurs. Situation 1, page juste ouverte : un appui sur « Bilan » affiche c_fille = 0,040 mol/L. L'onglet Protocole, lui, cache ces valeurs tant qu'elles ne sont pas trouvées.",
   "prop": "Même règle que dans Protocole : afficher « ? » pour ce qui n'a pas encore été trouvé. Les règles du bilan restent visibles.",
   "ou": "assets/dilution.js (ongletBilan) ; touche aussi le module 4 de Rappels de chimie s'il utilise la page complète",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "DL-02",
   "t": "Travail perdu au rechargement",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Seule l'unité choisie est gardée dans le navigateur. Les situations réussies (pastilles ✓) disparaissent dès que la page est rechargée ou fermée.",
   "prop": "Garder les situations réussies, avec un bouton pour tout remettre à zéro.",
   "ou": "modules/dl.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "DL-03",
   "t": "Seulement deux situations au hasard",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les deux situations au hasard sont tirées à l'ouverture. Une fois faites, il faut recharger la page pour en avoir d'autres, et on perd alors tout le reste.",
   "prop": "Une fois une situation au hasard réussie, un bouton « Autre situation » qui en tire une nouvelle.",
   "ou": "assets/dilution.js, modules/dl.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "DL-04",
   "t": "Au hasard : jamais de matériel à choisir librement",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les situations tirées demandent la concentration fille, le volume prélevé ou la concentration mère, toujours avec la fiole donnée. Le cas le plus difficile (choisir pipette et fiole pour un facteur donné) n'existe que dans les situations 5 à 8, toujours avec les mêmes nombres.",
   "prop": "Ajouter ce cas au tirage.",
   "ou": "assets/dilution.js (aleatoire)",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "DL-05",
   "t": "Élève bloqué : pas d'aide sur le matériel et le protocole",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les calculs ont un bouton « Afficher la réponse », pas le choix du matériel ni le protocole à compléter.",
   "prop": "Proposer « Afficher la réponse » après deux essais faux dans ces deux onglets.",
   "ou": "assets/dilution.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
