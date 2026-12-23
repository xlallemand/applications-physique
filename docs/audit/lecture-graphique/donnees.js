// Audit de lecture-graphique : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "lecture-graphique",
 "titre": "Audit : lecture graphique",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Bonne application : la méthode est claire, la règle fonctionne bien et les 20 graphiques sont justes. Il manque de la variété (toujours les mêmes graphiques, toujours des axes qui partent de zéro) et un corrigé quand l'élève passe une question.</p><p><b>5 propositions</b> (LG-01 à LG-05). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "19 des 20 questions résolues de bout en bout avec des distances calculées au millimètre : tableau accepté, calcul accepté, résultat à moins de 2 % de la valeur tracée, 3 points sur 3. La 20e (voix, valeur maximale) est seulement relue.",
  "Cours, fiche et exemples relus : mesures et calculs justes.",
  "5 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; entraînement et fiche regardés.",
  "Non testé : déplacement de la règle et des étiquettes au doigt (les étiquettes ont été placées par programme)."
 ],
 "props": [
  {
   "id": "LG-01",
   "t": "« Passer » ne montre pas la solution",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "L'élève qui ne trouve pas la bonne mesure n'a que « Passer » : 0 point et graphique suivant. Il ne voit jamais où il fallait placer la règle. Le cours, lui, montre « La règle bien placée ».",
   "prop": "« Afficher la solution » : règle bien placée, tableau rempli, calcul, puis « Question suivante ». Toujours 0 point.",
   "ou": "modules/lgtools.js (poserQuestion, lancerQuiz)",
   "page": "modules/module_2.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "LG-02",
   "t": "Tous les axes utiles partent de zéro",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Dans les 20 questions, la mesure se fait toujours depuis un zéro, ou entre deux maximums. L'élève ne rencontre jamais un axe qui commence à 20 °C ou à 400 nm, alors que c'est l'erreur classique : oublier d'ajouter la valeur de départ.",
   "prop": "Un « À toi » dans le cours et une question par entraînement : spectre gradué de 400 à 700 nm, courbe avec un axe qui commence à 20 °C.",
   "ou": "modules/lgtools.js, module_1, 2, 3.html",
   "page": "modules/module_3.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "LG-03",
   "t": "La grandeur cherchée est toujours déjà repérée",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Même dans l'entraînement 2, annoncé avec « moins d'aide », la période, l'amplitude ou le point à lire est dessiné en orange. L'élève n'a jamais à reconnaître une période sur l'ECG ou la voix, seulement à mesurer une flèche.",
   "prop": "Dans l'entraînement 2, retirer le repère orange ; le faire apparaître après une première erreur.",
   "ou": "modules/lgtools.js (reperageCible), module_3.html",
   "page": "modules/module_3.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "LG-04",
   "t": "Toujours les mêmes 10 graphiques",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Recommencer un entraînement redonne les mêmes courbes, les mêmes valeurs, dans le même ordre. Au deuxième passage, l'élève peut recopier ses mesures.",
   "prop": "Tirer au hasard la période, l'amplitude et le décalage dans une plage choisie pour chaque situation, et mélanger l'ordre.",
   "ou": "modules/module_2.html, module_3.html",
   "page": "modules/module_2.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "LG-05",
   "t": "Calcul de la fiche sur une seule ligne",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "« 3T = (13,4 × 40) / 15,4 = 34,8 ms donc T = 34,8 / 3 = 11,6 ms » : quatre égalités à la suite, coupées après « T = » sur téléphone. 9 espaces insécables manquent aussi.",
   "prop": "Un calcul par ligne, avec de vraies fractions comme dans le cours, et l'outil typographique.",
   "ou": "modules/fiche_1.html",
   "page": "modules/fiche_1.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
