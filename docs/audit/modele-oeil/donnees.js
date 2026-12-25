// Audit de modele-oeil : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "modele-oeil",
 "titre": "Audit : modèle de l'œil",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>3 modifications réalisées</b>. Chaque modification a ses propres commits ; les plus anciennes peuvent demander une retouche si on les annule.</p><p>Contrôles : série de questions faite quatre fois en entier (390 et 1280 px), avec réponses justes, fausses et affichées ; quatre essais du simulateur réussis, page rechargée entre deux ; pages de « Lentille convergente », qui renvoient ici, ouvertes sans erreur ; typographie. Non testé : un téléphone réel.</p><p>Compare les captures avant et après, puis choisis Valider, Modifier (avec un commentaire) ou Refuser, qui annule la modification. « Copier mes choix », puis colle le texte dans la conversation.</p>",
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
   "commit": "5018c15",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Nouvelle page « Questions » après le simulateur : 6 questions, note ramenée sur 20, un message par erreur. Place de l'image, défaut à reconnaître sur un schéma, type de verre, objet qui se rapproche, distance focale, presbytie. Myope et hypermétrope changent d'un tirage à l'autre. La page compte dans l'avancement du portail : un élève qui avait tout fait passe de 2/2 à 2/3.",
   "choix2": "valider",
   "commentaire2": ""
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
   "commit": "b4bde89",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Chaque essai réussi reste coché à la visite suivante ; la page est faite quand les quatre le sont, même en plusieurs fois.",
   "choix2": "valider",
   "commentaire2": ""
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
   "commit": "0f40fb4 262b09a",
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "« Simulateur : accommoder, corriger » tient dans le bandeau à 390 px. L'ancien titre reste dans le menu de « Lentille convergente », qui renvoie vers cette page.",
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
