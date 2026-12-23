// Audit de banc-optique : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "banc-optique",
 "titre": "Audit : banc d'optique",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Outil riche et juste : quatre TP guidés avec de vraies mesures et des messages d'erreur précis. Un défaut d'affichage cache des énoncés, et l'usage sur téléphone reste difficile.</p><p><b>4 propositions</b> (BO-01 à BO-04). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture de tous les textes, questions et messages d'erreur du code.",
  "Valeurs vérifiées : image à 16,7 cm pour un objet à 25,0 cm, condition D ≥ 4f′, grossissement de la lunette.",
  "Les 4 TP ouverts à 1280 × 720 ; banc libre et TP conjugaison à 844 × 390 (téléphone couché).",
  "Non testé : les 4 TP menés jusqu'au bout, le glissement des composants au doigt."
 ],
 "props": [
  {
   "id": "BO-01",
   "t": "Énoncé caché à l'ouverture d'un TP",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 1280 × 720, le panneau du TP s'ouvre déjà défilé. TP lunette : la question « Où faut-il placer l'objet AB… ? » est au-dessus de la zone visible, on ne voit que les trois réponses. TP conjugaison : le texte de l'étape 1 commence 109 px trop bas. Les TP autocollimation et Bessel sont décalés aussi (14 et 42 px).",
   "prop": "Ne faire défiler le panneau que lorsqu'un bloc s'ajoute après une réponse, jamais à l'ouverture d'une étape.",
   "ou": "bo.js (defiler)",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "BO-02",
   "t": "TP perdu au rechargement",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Après une bonne réponse au TP conjugaison, un rechargement garde le TP choisi mais efface les réponses et les mesures. Le TP lunette compte 6 étapes et réutilise les mesures h et h′ : un téléphone qui recharge la page fait tout recommencer.",
   "prop": "Garder dans le navigateur l'étape atteinte, les mesures et la position des composants ; « Recommencer » efface tout.",
   "ou": "bo.js, tp.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "BO-03",
   "t": "Sur téléphone, le TP cache le banc",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 844 × 390, « Ouvrir le TP » recouvre le banc entier : l'élève ne peut pas lire l'étape et déplacer la lentille en même temps. Les réglages du banc, le zoom et les cases Faisceau et Rayons sont hors de l'écran, à droite de la barre d'outils, sans rien qui le signale.",
   "prop": "Panneau du TP sur la moitié droite de l'écran, banc à gauche ; cases Faisceau et Rayons remontées à côté du choix du TP.",
   "ou": "bo.js, bo.css",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "BO-04",
   "t": "Bonne réponse en premier dans le TP conjugaison",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les 6 questions à choix de ce TP désactivent le mélange, et la bonne réponse est la première à chaque fois : −25,0 cm ; 16,7 cm ; « C'est égal… » ; 1 ; 1/f′ ; Oui.",
   "prop": "Remettre le mélange, sauf pour Oui / Non.",
   "ou": "tp.js (melanger: false)",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
