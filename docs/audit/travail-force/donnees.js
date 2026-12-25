// Audit de travail-force : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "travail-force",
 "titre": "Audit : travail d'une force",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>3 modifications réalisées</b>. Chaque modification a ses propres commits ; les plus anciennes peuvent demander une retouche si on les annule.</p><p>Contrôles : page ouverte sans erreur à 390 et 1280 px, l'exercice ajouté fait aux deux largeurs (deux mauvaises réponses, puis la bonne), typographie. Non testé : téléphone réel, Safari sur iPhone.</p><p>Compare les captures avant et après, puis choisis Valider, Modifier (avec un commentaire) ou Refuser, qui annule la modification. « Copier mes choix », puis colle le texte dans la conversation.</p>",
 "verifie": [
  "Lecture de toutes les questions, solutions et messages d'erreur du code (5 sections, 11 défis, exercices).",
  "Calculs numériques vérifiés : poids du skieur, randonneuse, luge, remorqueur.",
  "Sections Expression, Poids et Défis ouvertes à 390 px, page à 1280 px : aucune erreur JavaScript, aucun débordement.",
  "Sections terminées gardées dans le navigateur (vu dans le code). Non testé : parcours complet des 5 sections, tracé libre au doigt, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "TF-01",
   "t": "La bonne réponse est souvent la première",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les choix ne sont jamais mélangés : sur 17 questions à choix relevées dans le code, la bonne réponse est en tête 12 fois (allure de W = f(F), de W = f(AB), proportionnalité à α, chemins…).",
   "prop": "Mélanger les choix à l'affichage, sauf pour les listes ordonnées (signes, intervalles d'angles).",
   "ou": "tf.js (TF.question)",
   "page": "index.html",
   "commit": "7284eeb",
   "avant": "captures/01.jpg",
   "apres": "captures/01-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Les choix sont tirés dans un ordre au hasard à chaque ouverture ; seule la liste « Personnage 1, 2, 3, 4 » reste dans l'ordre. Les questions à lignes (angles, signes) et les menus dans les phrases ne changent pas.",
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "TF-02",
   "t": "Pas de travail des frottements",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Aucune question ne porte sur une force de frottement, alors que W = −f × AB est utilisé en Tle spé dans les bilans d'énergie, et que c'est l'exemple le plus courant de travail résistant.",
   "prop": "Un exercice de plus dans la section Défis : frottements de valeur constante f sur une piste, calcul de W avec α = 180°.",
   "ou": "app.js",
   "page": "index.html",
   "commit": "d75e4e7",
   "avant": "captures/02.jpg",
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Nouvel exercice 9 : un skieur, f = 35,0 N sur AB = 120 m, W = −4,20 × 10<sup>3</sup> J, avec un message pour le signe oublié et un pour α = 90°.",
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "TF-03",
   "t": "Légendes superposées sur la piste",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, section Poids : l'altitude « z<sub>A</sub> = 130 m », la lettre A et l'axe des altitudes se chevauchent ; « z<sub>B</sub> = 30 m » est écrit sur la piste.",
   "prop": "Sur petit écran, écrire seulement z<sub>A</sub> et z<sub>B</sub> près des points (les valeurs sont déjà sous les curseurs).",
   "ou": "scenes.js",
   "page": "index.html",
   "commit": "37a5b5b",
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Sur téléphone, z<sub>A</sub> et z<sub>B</sub> sans valeur, écrits à côté des points ; l'axe des altitudes est écarté de A pour que rien ne se chevauche.",
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
