// Audit de decroissance-radioactive : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "decroissance-radioactive",
 "titre": "Audit : désintégration radioactive",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Très bonne simulation : le tirage suit exactement la loi de décroissance et l'explication pour l'enseignant est juste. Le point faible est la partie questions.</p><p><b>4 propositions</b> (DR-01 à DR-04). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture de tous les textes, questions et messages d'erreur du code.",
  "Calcul de la probabilité p = 1 − e<sup>−λΔt</sup> et tableau « Pour l'enseignant » vérifiés.",
  "Simulation menée jusqu'au bout en modes Noyaux (1280 px) et Dés (390 px) : courbe conforme à la loi, aucune erreur JavaScript.",
  "Non testé : les six défis un par un, la lecture à la vitesse × 5 avec 10 000 noyaux sur un vieux téléphone."
 ],
 "props": [
  {
   "id": "DR-01",
   "t": "Bonne réponse toujours en premier",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les 5 questions à choix de l'onglet Questions ont toutes la bonne réponse en première position, et les choix ne sont jamais mélangés. Un élève qui touche toujours le premier bouton a tout juste. Même défaut pour le défi 1 sur l'activité (« est divisé par 2 environ »).",
   "prop": "Mélanger les choix à l'affichage.",
   "ou": "dr.js (QUESTIONS, défis)",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "DR-02",
   "t": "Mauvaise réponse : pas d'explication propre à l'erreur",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Dans les questions à choix, un choix faux renvoie seulement « Ce n'est pas ça : essaie une autre réponse. » L'explication n'apparaît qu'une fois la bonne réponse trouvée. Seul le calcul de la demi-vie a de vrais diagnostics.",
   "prop": "Écrire un message pour chaque mauvais choix (exemple, pour N<sub>0</sub> / (2n) : « après 3 demi-vies, on a divisé trois fois par 2, donc par 8 et pas par 6 »).",
   "ou": "dr.js (QUESTIONS)",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "DR-03",
   "t": "Questions effacées au rechargement",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Après une réponse juste puis un rechargement de la page, la question est de nouveau vierge ; les défis réussis ne sont pas gardés non plus.",
   "prop": "Garder les défis et les questions réussis dans le navigateur, comme le fait déjà « Gaz parfait ».",
   "ou": "dr.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "DR-04",
   "t": "Espaces insécables manquantes",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique relève 24 endroits où une espace ordinaire entoure « = » ou « / », ou précède une ponctuation double. Exemple : « = ln 2 / λ ≈ 3,8 lancers ».",
   "prop": "Corriger avec l'outil du dépôt puis relancer le contrôle des pages affichées.",
   "ou": "dr.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
