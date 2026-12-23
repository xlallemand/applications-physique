// Audit de forces-vitesse : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "forces-vitesse",
 "titre": "Audit : somme des forces et variation de la vitesse",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Application courte et juste : la série de 10 questions est variée et bien corrigée. Il manque surtout des schémas dans le cours, qui explique des vecteurs uniquement avec des phrases.</p><p><b>4 propositions</b> (FV-01 à FV-04). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Série jouée 4 fois en entier, réponses affichées puis mauvaises réponses essayées : tout est cohérent, chaque erreur reçoit une explication.",
  "Toutes les données relues : sommes de forces, sens de Σ F, bilans, 5 calculs de Δv. Tout est juste.",
  "4 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; accueil, cours et série regardés.",
  "Non testé : tracé de la flèche au doigt (essayé seulement par l'affichage de la réponse)."
 ],
 "props": [
  {
   "id": "FV-01",
   "t": "Aucun schéma dans les règles et les exemples",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "« On met les flèches bout à bout », « la diagonale du rectangle », « le skieur sur la pente » : le cours et la fiche ne décrivent ces figures qu'avec des mots. Les seuls dessins sont ceux des exercices, après coup.",
   "prop": "Trois figures avec l'outil de tracé déjà chargé : forces opposées, forces perpendiculaires (bout à bout et rectangle), skieur avec P, R_N, Σ F et Δv. Les reprendre dans la fiche.",
   "ou": "modules/module_2_cours.html, fiche_2.html",
   "page": "modules/module_2_cours.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "FV-02",
   "t": "Δv n'est jamais construit à partir de v₁ et v₂",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Le cours pose Δv = v₂ − v₁ sans jamais dessiner v₁ ni v₂. Aucune question ne part d'une chronophotographie ou d'un mouvement courbe, alors que le programme de 1re demande de tester la relation entre Δv et Σ F sur un mouvement réel. L'élève peut croire que Δv est la vitesse elle-même.",
   "prop": "Un « À toi » et une question : v₁ et v₂ donnés sur un quadrillage, tracer Δv, en déduire le sens de Σ F (exemple : virage, lancer d'une balle).",
   "ou": "modules/module_2_cours.html, module_2_questions.html",
   "page": "modules/module_2_cours.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "FV-03",
   "t": "Même indice pour toutes les mauvaises réponses",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Pour « Sens de la somme des forces » et « Bilan des forces », les mauvais choix donnent tous la même phrase. L'erreur la plus fréquente, croire que Σ F est toujours dans le sens du mouvement, n'est pas nommée.",
   "prop": "Une explication propre à ce choix : « La force n'indique pas le sens du mouvement mais celui de la variation de vitesse. »",
   "ou": "modules/module_2_questions.html (sens, bilan)",
   "page": "modules/module_2_questions.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "FV-04",
   "t": "Espaces insécables autour de =",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "12 espaces insécables manquent à l'écran. Sur téléphone, « (1 carreau = 1 N) » est coupé avant le signe =.",
   "prop": "Passer l'outil typographique.",
   "ou": "modules/*.html, index.html",
   "page": "modules/module_2_questions.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
