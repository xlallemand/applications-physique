// Audit de fractions-college : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "fractions-college",
 "titre": "Audit : les fractions (collège)",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Très bonne application, même moteur que les équations : le correcteur a accepté toutes les solutions justes et refusé toutes les fausses. Il reste des captures d'écran oubliées dans le dossier, et une aide qui cache le calcul sur téléphone.</p><p><b>4 propositions</b> (FR-01 à FR-04). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "15 compétences × 3 niveaux × 200 tirages : chaque ligne des solutions détaillées redonnée au correcteur, toutes acceptées, et la dernière toujours reconnue comme réponse finale.",
  "Environ 26 000 réponses fausses essayées (opposé, numérateur décalé de 1, fraction retournée) : toutes refusées, avec une explication.",
  "Règles, méthodes, exemples et pièges des fiches relus : justes.",
  "4 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; séance, rappel et solution regardés.",
  "Non testé : barrer deux nombres au doigt avec « Simplifier », installation, usage hors connexion, sauvegarde."
 ],
 "props": [
  {
   "id": "FR-01",
   "t": "Huit captures d'écran oubliées dans le dossier",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "modules/ contient 8 images de mise au point (ed.png, pc-q1.png, tel-q1-aides.png…), 1,5 Mo au total. Aucune page ne les utilise : elles alourdissent le dépôt et tout téléchargement du site pour rien.",
   "prop": "Les supprimer.",
   "ou": "modules/*.png",
   "page": "modules/seance.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "FR-02",
   "t": "Sur téléphone, l'aide ouverte cache le calcul",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Comme dans les équations : à 390 × 844 px, « Rappel » ou « Exemple » s'ouvrent au-dessus du calcul, et le pavé collé en bas recouvre la suite. L'élève lit la règle sans voir le calcul à faire.",
   "prop": "Même solution que pour EG-01, à appliquer aux deux applications ensemble.",
   "ou": "modules/seance.js, fra.css",
   "page": "modules/seance.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "FR-03",
   "t": "Il manque « prendre une fraction d'un nombre »",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Les cinq familles couvrent le calcul sur les fractions, mais jamais leur sens : les trois quarts de 20, la part que représente 5 sur 20. C'est pourtant ce qui sert ensuite en physique-chimie (proportions, rendement, pourcentage massique).",
   "prop": "Une compétence de niveau 1 : « Prendre une fraction d'une quantité », avec 3/4 × 20.",
   "ou": "modules/competences.js",
   "page": "modules/fiches.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "FR-04",
   "t": "Consigne trop longue pour « Simplifier avant de multiplier »",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La consigne fait 7 lignes sur téléphone et mélange l'objectif, le mode d'emploi de deux touches et la forme du résultat. Elle revient à chaque question de cette compétence.",
   "prop": "Garder « Calcule en simplifiant avant de multiplier. » ; le mode d'emploi va dans le premier indice et dans le rappel, où il est déjà.",
   "ou": "modules/competences.js (MD2)",
   "page": "modules/seance.html#comp=MD2",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
