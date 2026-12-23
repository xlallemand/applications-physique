// Audit de puissances-10 : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "puissances-10",
 "titre": "Audit : puissances de 10",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Cours et fiches justes et bien découpés. Les entraînements, plus anciens, n'ont pas suivi : bonne réponse toujours en premier, un faux calcul accepté, un appui sur « Valider » sans réponse compté faux.</p><p><b>7 propositions</b> (PX-01 à PX-07). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Trois cours et trois fiches lus : justes.",
  "Code des quatre générateurs relu ; 30 séries tirées par module pour compter la place de la bonne réponse.",
  "Tolérance testée sur toutes les réponses en écriture scientifique ; validation sans réponse testée.",
  "Page ouverte à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement ; essai sans Internet.",
  "Non testé : glisser-déposer au doigt sur un vrai téléphone."
 ],
 "props": [
  {
   "id": "PX-01",
   "t": "La bonne réponse est toujours la première",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Modules 1, 3 et 4 : sur 90 séries tirées, la bonne réponse des QCM est la première à chaque fois. Seules trois questions du module 2 sont mélangées.",
   "prop": "Mélanger les choix de tous les QCM.",
   "ou": "index.html (generateTraining1 à 4)",
   "page": "index.html#training-4",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PX-02",
   "t": "Des réponses fausses acceptées",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "En écriture scientifique, la tolérance sur a est mal réglée. Par exemple, écrire 5,84 ou 5,82 au lieu de 5,83 est compté juste ; de même 3,01 au lieu de 3. Selon la valeur, l'écart de 0,01 est accepté ou refusé.",
   "prop": "Exiger la valeur exacte : ici, on ne fait que déplacer la virgule.",
   "ou": "index.html (submitAnswer)",
   "page": "index.html#training-2",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PX-03",
   "t": "Valider sans avoir répondu compte faux",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Un appui sur « Valider » avec une case vide ou aucun choix coché donne « Incorrect », affiche la réponse et fait perdre le point. La touche Entrée, elle, ne valide pas.",
   "prop": "Sans réponse, un message « Écris ta réponse » et rien de compté ; Entrée valide.",
   "ou": "index.html (submitAnswer)",
   "page": "index.html#training-1",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PX-04",
   "t": "Séries de 20 questions, dont beaucoup se répètent",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "La charte prévoit 10 questions. Ici, 20, avec par exemple dix fois « additionne ou soustrais deux exposants » au module 3. La question de classement est la même au module 1 et au module 3, avec les mêmes cinq puissances à chaque essai.",
   "prop": "10 questions par série, une ou deux par type, et des nombres à classer tirés au hasard.",
   "ou": "index.html (generateTraining1 à 4)",
   "page": "index.html#training-3",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PX-05",
   "t": "Le message d'erreur ne vise pas l'erreur",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "L'élève n'a qu'un essai et reçoit toujours le même texte. Répondre 10⁶ à 10² × 10³ (exposants multipliés), ou oublier le signe moins, donne la même correction qu'une réponse au hasard.",
   "prop": "Deux essais, avec un indice selon l'erreur : exposants multipliés, signe oublié, virgule déplacée dans le mauvais sens.",
   "ou": "index.html (submitAnswer)",
   "page": "index.html#training-3",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PX-06",
   "t": "Corrections serrées et nombres sans espaces",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "« 10⁴ = 10000 », « 5×10³=5 000 ; 2,5×10⁴=25 000 » sur une seule ligne : les calculs s'enchaînent sans espace autour des signes, et les grands nombres sont écrits d'un bloc. Le cours, lui, est bien présenté.",
   "prop": "Un calcul par ligne, espaces autour de × et =, groupes de trois chiffres.",
   "ou": "index.html (generateTraining1 et 4)",
   "page": "index.html#training-4",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "PX-07",
   "t": "Sans Internet, la mise en page des entraînements se défait",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Une partie du style (Tailwind) vient d'un site extérieur. Hors connexion, les marges disparaissent et le bouton « Valider » devient minuscule, difficile à toucher sur téléphone.",
   "prop": "Remplacer ces styles par ceux du portail.",
   "ou": "index.html",
   "page": "index.html#training-1",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
