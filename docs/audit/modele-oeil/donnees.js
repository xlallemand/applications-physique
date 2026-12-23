// Audit de modele-oeil : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "modele-oeil",
 "titre": "Audit : modèle de l'œil",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Deux pages simples et justes, bien présentées. L'application montre bien l'accommodation et la correction, mais elle n'évalue presque rien.</p><p><b>3 propositions</b> (MO-01 à MO-03). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture de tous les textes, questions et messages d'erreur du code.",
  "Distances focales contrôlées pour l'œil normal et l'œil hypermétrope au repos (17,0 mm, rétine à 16,1 mm).",
  "Les 2 pages ouvertes à 390 px et 1280 px, onglets L'œil, Regarder et À essayer : aucune erreur JavaScript, aucun petit texte.",
  "Non testé : les 4 essais menés jusqu'à la validation, le déplacement de l'objet au doigt."
 ],
 "props": [
  {
   "id": "MO-01",
   "t": "Aucune question après la simulation",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Le module 2 se limite à quatre essais où l'élève règle un curseur jusqu'à l'image nette. Rien ne lui demande ce qu'il a compris : où se forme l'image chez un myope, quel verre choisir, ce qui change quand l'œil accommode.",
   "prop": "Ajouter une courte série de 6 questions, avec un message par erreur : place de l'image, type de verre, distance focale qui diminue quand l'œil accommode, presbytie.",
   "ou": "vision.js, nouvelle page",
   "page": "modules/module_2_simulation.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "MO-02",
   "t": "Essais réussis non gardés",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La page n'est cochée que si les quatre essais sont réussis dans la même visite ; un essai réussi est oublié quand on quitte la page.",
   "prop": "Garder chaque essai réussi dans le navigateur.",
   "ou": "vision.js",
   "page": "modules/module_2_simulation.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "MO-03",
   "t": "Titre coupé dans le bandeau du téléphone",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, le bandeau affiche « Simulateur : accommodation et correctio… ».",
   "prop": "Raccourcir le titre de la page : « Simulateur : accommoder, corriger ».",
   "ou": "mo.js (PLAN)",
   "page": "modules/module_2_simulation.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
