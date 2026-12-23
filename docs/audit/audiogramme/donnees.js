// Audit de audiogramme : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "audiogramme",
 "titre": "Audit : passer un audiogramme",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Bonne mise en situation, simple à faire en classe avec des écouteurs. Il manque la suite : lire la courbe obtenue.</p><p><b>3 propositions</b> (AU-01 à AU-03). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture de la page et de tout le code : réglage, montée du niveau, détection des appuis trop tôt, tracé.",
  "Page ouverte à 390 px et 1280 px : aucune erreur JavaScript, aucun débordement.",
  "Non testé : le test lui-même à l'oreille (pas de son ici), les écouteurs, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "AU-01",
   "t": "La courbe n'est jamais interprétée",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À la fin : « Ta courbe du seuil d'audibilité passe par tes 8 points », et c'est tout. Rien sur les fréquences où l'oreille est la plus sensible, sur ce qui se trouve sous la courbe, ni sur l'effet du bruit ou de l'âge.",
   "prop": "Après le test : la courbe habituelle en gris, puis 3 questions avec correction (à quelle fréquence l'oreille est-elle la plus sensible ? un son de 20 dB à 50 Hz est-il entendu ? que montre une remontée du seuil vers 4 000 Hz ?).",
   "ou": "au.js, index.html",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "AU-02",
   "t": "Le son de 50 Hz n'est pas un son de 50 Hz",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le premier son est affiché à 50 Hz mais joué à 80 Hz, parce que les petits haut-parleurs rendent mal les graves. L'élève n'en est pas informé.",
   "prop": "Une note sous le test : « À 50 Hz, la plupart des haut-parleurs ne produisent presque aucun son : on joue ici un son de 80 Hz, corrigé ». Ou commencer le test à 80 Hz.",
   "ou": "au.js, index.html",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "refuser",
   "commentaire": ""
  },
  {
   "id": "AU-03",
   "t": "Dire que ce n'est pas un test médical",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Les sons sont calés sur le seuil habituel et sur le réglage de l'élève. Un mauvais résultat peut l'inquiéter, un bon le rassurer à tort ; l'encadré « Ici, c'est une simulation » ne parle que des deux oreilles.",
   "prop": "Ajouter : « Le résultat dépend de ton appareil et du bruit autour de toi : il ne dit rien de fiable sur ton audition ».",
   "ou": "index.html",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
