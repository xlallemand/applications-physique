// Audit de titrage-conductimetrique : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "titrage-conductimetrique",
 "titre": "Audit : titrage conductimétrique",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Excellente animation : les ions de la loupe, le tableau et la loi de Kohlrausch mènent pas à pas à l'allure de la courbe. Tout est juste ; les gains sont sur téléphone et dans l'exploitation de la courbe.</p><p><b>3 propositions</b> (TC-01 à TC-03). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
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
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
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
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
