// Audit de proportionnalite : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "proportionnalite",
 "titre": "Audit : proportionnalité",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Cours clair, trois méthodes bien montrées et beaucoup de contextes de physique-chimie. Le point faible, ce sont les séries : la bonne réponse est presque toujours la première, les questions ne changent jamais et la correction n'explique pas.</p><p><b>7 propositions</b> (PN-01 à PN-07). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Code des six séries relu en entier : classements directe / inverse / aucune et réponses justes.",
  "Exemples des cours et des trois fiches recalculés : justes.",
  "13 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; séries et fiches regardées sur téléphone.",
  "Séries essayées sans Internet.",
  "Non testé : glisser-déposer au doigt sur un vrai téléphone."
 ],
 "props": [
  {
   "id": "PN-01",
   "t": "La bonne réponse est presque toujours la première",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les choix ne sont jamais mélangés. Vérification du module 2 : la première réponse est la bonne aux 5 QCM. Entraînement du module 3 : 3 sur 3. Vérification du module 3 : 5 sur 7. Un élève qui touche toujours le premier bouton a presque tout juste.",
   "prop": "Mélanger les choix à l'affichage (sauf la liste fixe directe / inverse / aucune).",
   "ou": "module_5.html, module_8.html, module_9.html",
   "page": "modules/module_5.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PN-02",
   "t": "Les séries sont toujours identiques",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Aucun tirage au hasard : mêmes énoncés, mêmes valeurs, même ordre à chaque essai. Au deuxième passage, l'élève récite ; la meilleure note gardée ne mesure plus rien.",
   "prop": "Une réserve de 15 à 20 situations par série avec des valeurs tirées au hasard, et 10 questions par essai.",
   "ou": "module_2, 3, 5, 6, 8 et 9.html",
   "page": "modules/module_3.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PN-03",
   "t": "Pas d'explication après une erreur",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Dans les séries du module 1, une seule question sur dix-neuf est expliquée. Pour les autres, la bonne case devient verte, sans dire pourquoi : l'élève qui croit que l'aire d'un carré est proportionnelle au côté ne saura pas ce qui cloche. Même chose dans les QCM du module 2.",
   "prop": "Une phrase par situation : le rapport ou le produit qui reste constant, ou un contre-exemple chiffré (côté 2 → aire 4 ; côté 4 → aire 16).",
   "ou": "module_2.html, module_3.html, module_5.html",
   "page": "modules/module_2.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PN-04",
   "t": "Tous les points même après plusieurs erreurs",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Dans les calculs à construire, on corrige les cases rouges autant de fois qu'on veut et on reçoit quand même tous les points. En essayant au hasard, on finit à 20 / 20.",
   "prop": "Points complets au premier essai, moitié après une erreur, 0 si la réponse est affichée, comme dans les applications plus récentes.",
   "ou": "module_5.html, module_6.html, module_9.html",
   "page": "modules/module_6.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PN-05",
   "t": "La proportionnalité inverse disparaît de l'entraînement",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Le cours et la fiche du module 2 donnent les formules du cas inverse, mais aucun des 9 calculs de l'entraînement ne l'utilise. De plus, toutes les situations donnent une valeur pour 1 unité (« 150 Wh pour 1 kg ») : le retour à l'unité n'a alors rien à calculer.",
   "prop": "Remplacer trois situations : deux inverses (Boyle-Mariotte, durée et vitesse) et une sans le 1 (60 Wh pour 0,4 kg).",
   "ou": "module_6.html",
   "page": "modules/module_6.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PN-06",
   "t": "Sans Internet, la mise en page des séries se défait",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Six pages chargent une partie de leur style (Tailwind) sur un site extérieur. Hors connexion, ou si le réseau du lycée bloque ce site, les marges disparaissent et le texte touche le bord des cadres. Le reste du portail n'en dépend pas.",
   "prop": "Remplacer ces styles par ceux du portail. Même réglage à faire dans conversions, equations-en-physique et puissances-10.",
   "ou": "module_2, 3, 5, 6, 8 et 9.html",
   "page": "modules/module_5.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PN-07",
   "t": "Fiche 2 : calculs coupés en fin de ligne",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Une cinquantaine d'espaces insécables manquent, dont une trentaine dans la fiche 2. Sur téléphone, on lit « k = 60 / » puis « 0,4 = 150 Wh/kg », et la formule « (b / a) × c » est coupée en deux. Plusieurs calculs sont sur la même ligne.",
   "prop": "Passer l'outil typographique et mettre un calcul par ligne.",
   "ou": "fiche_1.html, fiche_2.html, fiche_3.html",
   "page": "modules/fiche_2.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
