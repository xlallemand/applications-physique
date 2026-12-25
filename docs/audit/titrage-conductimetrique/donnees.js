// Audit de titrage-conductimetrique : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "titrage-conductimetrique",
 "titre": "Audit : titrage conductimétrique",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p><b>2 modifications réalisées</b>. Refusée, donc non appliquée : TC-01. Chaque modification a ses propres commits ; les plus anciennes peuvent demander une retouche si on les annule.</p><p>Contrôles : aucune erreur, trois titrages versés en entier jusqu'à 20 mL (mode Démonstration) à 360 et 390 px, un à 1280 px. Mode « À toi » : ouvert sans erreur, non refait en entier. Non testé : téléphone réel, Safari sur iPhone.</p><p>Compare les captures avant et après, puis choisis Valider, Modifier (avec un commentaire) ou Refuser, qui annule la modification. « Copier mes choix », puis colle le texte dans la conversation.</p>",
 "verifie": [
  "Lecture de tous les textes, des choix et des messages d'erreur des 4 titrages dans le code (bonnes réponses mélangées, mauvais choix tous expliqués).",
  "Conductivités molaires ioniques et sommes des coefficients directeurs vérifiées.",
  "Démonstration acide éthanoïque-soude jouée jusqu'à 18 mL à 390 px et 1280 px : aucune erreur JavaScript.",
  "Non testé : les 3 autres titrages joués en entier, mode « À toi » jusqu'au bout, plein écran, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "TC-01",
   "t": "On s'arrête avant l'exploitation de la courbe",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "V<sub>E</sub> est annoncé par l'animation (trait vertical à 10 mL). L'élève ne trace jamais les deux droites pour le trouver, et la concentration inconnue n'est jamais calculée.",
   "prop": "Une 6<sup>e</sup> étape « Exploitation » dans le mode « À toi » : V<sub>E</sub> masqué, l'élève prolonge les deux droites, lit l'abscisse du croisement, puis calcule c du bécher.",
   "ou": "tc.js",
   "page": "modules/module_1_animation.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "refuser",
   "commentaire": ""
  },
  {
   "id": "TC-02",
   "t": "Sur téléphone, on verse sans voir la courbe",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 px, le bouton « Verser 2 mL » est sous la loupe et la courbe se trouve plusieurs centaines de pixels plus bas : l'élève ne voit jamais le point s'ajouter pendant qu'il verse.",
   "prop": "Sur petit écran, un petit graphique σ = f(V) à la place du montage, à côté de la loupe ; le grand reste en dessous.",
   "ou": "tc.css, tc.js",
   "page": "modules/module_1_animation.html",
   "commit": "cf67eb0",
   "avant": "captures/02.jpg",
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Dès les premiers 2 mL versés, une petite courbe σ = f(V) prend la place du montage, avec la valeur de σ et V<sub>E</sub>. Le montage reste visible avant de verser. La grande courbe est toujours en dessous.",
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "TC-03",
   "t": "Montage illisible et tableau coupé à 390 px",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Graduations de la burette à 3,4 px ; dernière colonne λ du tableau coupée à droite.",
   "prop": "Retirer les graduations sur petit écran et n'y laisser que V et σ ; colonne λ plus étroite.",
   "ou": "tc.css",
   "page": "modules/module_1_animation.html",
   "commit": "03a050b 8d3f4bd",
   "avant": "captures/03.jpg",
   "apres": "captures/03-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "Sur téléphone, le montage ne porte plus que V et σ, en gros. Le tableau tient en entier dès 360 px.",
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
