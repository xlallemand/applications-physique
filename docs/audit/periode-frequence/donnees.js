// Audit de periode-frequence : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "periode-frequence",
 "titre": "Audit : période et fréquence d'un signal",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Très bonne application : progression claire du motif à l'oscilloscope, simulateur fidèle, erreurs bien expliquées. Peu de corrections : des situations impossibles dans la série, un vocabulaire trompeur sur les curseurs, et beaucoup d'espaces insécables.</p><p><b>5 propositions</b> (PF-01 à PF-05). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Code des quatre types de questions relu : périodes, conversions, fréquences et messages d'erreur justes.",
  "Série jouée 3 fois avec les réponses affichées : aucune incohérence.",
  "Exemples des deux fiches recalculés : justes.",
  "8 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; manipulations, oscilloscope et série regardés.",
  "Non testé : réglage des curseurs et de la règle au doigt, déroulé complet des modules 1 à 3."
 ],
 "props": [
  {
   "id": "PF-01",
   "t": "Des sons impossibles dans la série",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "L'instrument est tiré au hasard sans tenir compte de la période. On peut donc lire « un microphone placé devant un diapason » avec T = 20 ms, soit 50 Hz, ou une trompette à 50 Hz. Un élève qui compare avec le la₃ (440 Hz) ou avec le domaine audible est induit en erreur.",
   "prop": "Réserver les périodes hors du domaine de l'instrument au générateur (GBF).",
   "ou": "modules/series.js (axeGradue)",
   "page": "modules/module_4_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PF-02",
   "t": "« Curseurs horizontaux » : à l'écran, ce sont des traits verticaux",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La consigne et la fiche disent « Type : X : curseurs horizontaux, pour mesurer une durée ». Or les curseurs X sont deux traits verticaux, qu'on déplace horizontalement. En salle, l'élève cherche des lignes horizontales et choisit Y.",
   "prop": "« Type : X (deux traits verticaux, pour mesurer une durée sur l'axe horizontal) », et l'inverse pour Y.",
   "ou": "modules/module_3b_curseurs.html, fiche_3.html, simulation.js",
   "page": "modules/module_3b_curseurs.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PF-03",
   "t": "Série très répétitive",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Huit questions sur dix demandent la même suite : mesurer T, convertir en secondes, calculer f. Avec les cases du tableau, cela fait une trentaine de réponses, dont huit fois la même conversion. Rien ne vérifie si le motif est bien reconnu ni si un signal est périodique, alors que c'est le module 1.",
   "prop": "Garder quatre mesures complètes ; les autres questions portent sur une seule étape : reconnaître un signal périodique, trouver l'erreur dans un motif, choisir la bonne base de temps, comparer deux fréquences.",
   "ou": "modules/series.js (questionsSerie)",
   "page": "modules/module_4_questions.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PF-04",
   "t": "Pas de fiche pour le module 1",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Signal périodique, motif élémentaire, début et fin qui se correspondent : ces définitions sont dans la manipulation, mais la première fiche est celle du module 2. Les modules 2 et 3 en ont une, le 1 non.",
   "prop": "Une fiche courte avec un signal périodique, un signal non périodique et un motif surligné.",
   "ou": "modules/ (fiche_1.html), pf.js (PLAN)",
   "page": "modules/module_1_manip.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PF-05",
   "t": "75 espaces insécables manquent",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Surtout autour de = et de / : sur téléphone, « Δt = » est séparé de « t₂ − t₁ » dans la consigne de lecture directe. Les bulles ⓘ laissent aussi une virgule ou un point seul après une espace.",
   "prop": "Passer l'outil typographique et coller la bulle au mot qui précède.",
   "ou": "modules/*.html, *.js",
   "page": "modules/module_2_manip.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
