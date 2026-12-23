// Audit de gaz-parfait : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "gaz-parfait",
 "titre": "Audit : gaz parfait",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Très bonne application : simulateur complet, diagnostics précis (kelvins, litres, bars), limites du modèle montrées. Une grandeur est mal nommée.</p><p><b>4 propositions</b> (GP-01 à GP-04). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture de tous les textes, questions et messages d'erreur du code.",
  "Calculs vérifiés : masse volumique de l'air à 20 °C et 100 °C, volume molaire, vitesse affichée.",
  "Choix mélangés et défis réussis gardés (vu dans le code).",
  "Onglets Graphique, Défis, Questions et Bilan ouverts à 390 px ou 1280 px : aucune erreur JavaScript.",
  "Non testé : les 9 défis menés jusqu'au bout, le maintien des boutons au doigt sur un vrai téléphone."
 ],
 "props": [
  {
   "id": "GP-01",
   "t": "« Vitesse moyenne » qui n'est pas la moyenne",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La valeur affichée sous l'équation (502 m·s<sup>−1</sup> pour l'air à 20 °C) est calculée par √(3RT / M) : c'est la vitesse quadratique moyenne. La vraie vitesse moyenne vaut √(8RT / (πM)), soit 463 m·s<sup>−1</sup>.",
   "prop": "Garder le nom simple et changer la formule : vitesse moyenne ≈ 463 m·s<sup>−1</sup>. L'autre solution est de garder 502 et d'écrire « vitesse quadratique moyenne ».",
   "ou": "simulateur.js (ligne sous PV = nRT)",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "GP-02",
   "t": "Graphique presque caché sur téléphone",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "À 390 × 800, l'onglet Graphique n'a qu'environ 90 px visibles pour la courbe : la figure de l'enceinte occupe les 530 px du haut et deux rangées de boutons passent avant le graphique. L'élève ne voit pas les points se placer quand il chauffe.",
   "prop": "Sur téléphone, dans l'onglet Graphique, réduire l'enceinte (masquer pompe et ligne ρ) et mettre le choix du graphique dans une liste déroulante.",
   "ou": "simulateur.js, gp.css",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "GP-03",
   "t": "Étiquettes qui se chevauchent sur l'enceinte",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, le « −200 » du thermomètre touche la paroi de l'enceinte, et le mot « Air » est recouvert par les particules et les éclats des chocs. À 1280 px, l'aiguille du manomètre barre le « 1,2 » au réglage de départ.",
   "prop": "Décaler le thermomètre à droite, écrire le nom du gaz hors de l'enceinte, placer les nombres du manomètre à l'extérieur des graduations.",
   "ou": "simulateur.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "GP-04",
   "t": "Espaces insécables manquantes",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le contrôle automatique relève 47 endroits où une espace ordinaire entoure « = » ou « / », ou précède une ponctuation double. Exemples : « P / (RT) », « à 20 °C et 1 bar ».",
   "prop": "Corriger avec l'outil du dépôt puis relancer le contrôle des pages affichées.",
   "ou": "simulateur.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
