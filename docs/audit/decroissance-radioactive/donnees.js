// Audit de decroissance-radioactive : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "decroissance-radioactive",
 "titre": "Audit : désintégration radioactive",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>4 modifications réalisées</b>. Chaque modification a ses propres commits ; les plus anciennes peuvent demander une retouche si on les annule.</p><p>Contrôles : page ouverte à 390 et 1280 px, les 5 questions faites avec toutes les erreurs, défi 1 avec une erreur, défi 6, rechargement de la page, typographie. En plus : le défi 6 ne se validait pas quand tous les noyaux avaient disparu avant 10 demi-vies (26 fois sur 40 avec 400 noyaux) ; il se valide maintenant dans tous les cas. Non testé : téléphone réel.</p><p>Compare les captures avant et après, puis choisis Valider, Modifier (avec un commentaire) ou Refuser, qui annule la modification. « Copier mes choix », puis colle le texte dans la conversation.</p>",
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
   "commit": "608819d",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Choix des 5 questions et du défi 1 mélangés à chaque ouverture de la page."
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
   "commit": "c8954a3",
   "avant": "captures/02.jpg",
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Une explication pour chacun des 10 mauvais choix des questions, et pour les deux mauvais choix du défi 1."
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
   "commit": "77556b8",
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Défis et questions réussis gardés dans le navigateur ; à la réouverture, le premier défi à faire est affiché. Il n'y a pas de bouton pour tout effacer."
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
   "commit": "df20f44",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "80 espaces corrigées dans le code ; contrôle de la page affichée : 0 manque."
  }
 ],
 "phase": "resultat"
};
