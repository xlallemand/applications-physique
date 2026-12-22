// Audit de titrage-ph : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "titrage-ph",
 "titre": "Audit : TP : titrage pH-métrique du Destop",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>TP complet et rigoureux, de la dilution à la compatibilité, avec des diagnostics précis et aucune erreur de chimie relevée. Trois ajustements utiles, tous rapides.</p><p><b>5 propositions</b> (TP-01 à TP-05). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture des 7 pages, des choix proposés et des messages d'erreur dans le code.",
  "Calculs vérifiés : dilution, c<sub>0</sub>, c<sub>D</sub>, titre massique, écart-type avec n − 1, u(t) = σ/√n, compatibilité.",
  "Pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement de la page.",
  "Non testé : titrage versé goutte à goutte jusqu'au bout, tracé des tangentes au doigt, procédure dans Regressi, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "TP-01",
   "t": "Le résultat final n'est jamais écrit avec son incertitude",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Module 4 : on calcule la moyenne, σ, u(t), puis les deux compatibilités. L'écriture « t = … % avec u(t) = … % », arrondie en accord avec l'incertitude, n'est ni demandée ni montrée, alors que c'est la conclusion attendue d'un TP.",
   "prop": "Après u(t), une étape « Écris le résultat » : choisir le bon nombre de décimales parmi trois écritures, puis l'ajouter au compte rendu.",
   "ou": "module_4_incertitudes.html",
   "page": "modules/module_4_incertitudes.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "TP-02",
   "t": "Deux arrondis pour le même titre",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Avec V<sub>eq</sub> = 8,8 mL, le module 3 fait trouver t = 5,9 % (2 chiffres significatifs, comme V<sub>eq</sub>) ; le tableau du module 4 affiche 5,87 % pour le même élève.",
   "prop": "Une phrase sous le tableau : « on garde un chiffre de plus pour les calculs statistiques, on arrondit à la fin ».",
   "ou": "module_4_incertitudes.html",
   "page": "modules/module_4_incertitudes.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "TP-03",
   "t": "La bonne relation est toujours la première",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Module 1, facteur de dilution : F = V<sub>fiole</sub>/V<sub>pipette</sub> est toujours en tête, comme les bonnes réponses des deux relations à l'équivalence de la page suivante. Les cartes du module 3 sont, elles, mélangées.",
   "prop": "Mélanger aussi les choix du module 1.",
   "ou": "tph.js (TPH.qcm)",
   "page": "modules/module_1a_dilution.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "TP-04",
   "t": "Lecture sur téléphone",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, graduations de la burette à 6,5 px au simulateur ; volumes de la verrerie à 7,4 px.",
   "prop": "Agrandir ces textes sur petit écran (une graduation chiffrée sur deux).",
   "ou": "tph.js, assets/titrage.js",
   "page": "modules/module_2_titrage.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "TP-05",
   "t": "Espaces insécables",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "31 espaces manquantes à l'affichage, surtout dans les modules 3 et 4.",
   "prop": "Correction automatique des fichiers.",
   "ou": "module_3c_titre.html, module_4_incertitudes.html, tph.js",
   "page": "modules/module_3c_titre.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
