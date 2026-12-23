// Audit de spectres-etoiles : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "spectres-etoiles",
 "titre": "Audit : spectres et étoiles",
 "date": "23/12/2026, branche TSpe",
 "resume": "<p>Très belles séries : spectres réalistes, vraies raies, progression bien réglée, système d'aides intéressant. Il manque un cours et une fiche ; quelques énoncés sont à corriger.</p><p><b>6 propositions</b> (SE-01 à SE-06). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Code des quatre modules relu : types de spectres, raies des éléments et températures justes.",
  "300 séries générées par module sans anomalie ; une série de chaque module jouée jusqu'à la note finale, avec des erreurs.",
  "5 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement.",
  "Non testé : règle coulissante au doigt sur un vrai téléphone, aides de toutes les questions."
 ],
 "props": [
  {
   "id": "SE-01",
   "t": "Aucun cours ni fiche : on commence directement par la note",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "élevé (100 000 à 200 000 tokens)",
   "constat": "Les quatre modules ne contiennent que des questions notées. Les définitions (émission, absorption, continu, de raies, rôle des couches superficielles) ne sont lisibles que dans les aides, qui coûtent ½ point dès la deuxième utilisation. L'élève qui révise n'a rien à lire.",
   "prop": "Un cours court pour les modules 1 à 3 (notion, exemple, « À toi ») en reprenant les textes et les spectres des aides, et une fiche par module.",
   "ou": "modules/ (nouveaux fichiers), sp.js (PLAN)",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SE-02",
   "t": "« La lumière de le Soleil », « de Aldébaran »",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Dans la mission astronome, le nom de l'étoile est collé après « de ». On lit « le spectre de le Soleil », « les couches superficielles de Arcturus », « de Antarès ». Quatre étoiles sur onze sont touchées, dans presque toutes les questions.",
   "prop": "Ajouter à chaque étoile sa forme avec l'article : « du Soleil », « d'Antarès », « de Véga ».",
   "ou": "modules/banque.js (ETOILES, module4)",
   "page": "modules/module_4.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SE-03",
   "t": "Les tubes du plafond ne sont pas des tubes au néon",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "L'énoncé parle « des tubes au néon du plafond » dont la lumière « vient directement du gaz excité ». Ce sont des tubes fluorescents à vapeur de mercure : la lumière blanche vient surtout de la poudre qui recouvre le verre. Un élève au spectroscope ne verra pas le spectre du néon.",
   "prop": "Prendre une enseigne lumineuse au néon (rouge).",
   "ou": "modules/banque.js (SITU_EA)",
   "page": "modules/module_1.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SE-04",
   "t": "Des étoiles à 900 °C ou 1 300 °C",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La question « classer quatre étoiles » utilise l'échelle des filaments. On obtient des étoiles à 900 °C, 1 300 °C ou 1 800 °C, alors que les moins chaudes sont vers 2 000 à 2 500 °C et que le module annonce des valeurs proches du réel.",
   "prop": "Une échelle réservée aux étoiles, à partir de 2 500 °C.",
   "ou": "modules/banque.js (ECHELLE, module2)",
   "page": "modules/module_2.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SE-05",
   "t": "Module 1 : 20 questions, les autres 10",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La série est deux fois plus longue que les autres et que ce que prévoit la charte. Les douze premières questions n'ont que deux choix et un seul essai : une erreur d'inattention coûte 2 points sans deuxième chance.",
   "prop": "10 questions : 2 émission / absorption, 2 continu / raies, 2 types, 2 sources, 2 correspondances.",
   "ou": "modules/banque.js (module1)",
   "page": "modules/module_1.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SE-06",
   "t": "Correction maladroite quand il n'y a qu'un élément",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "« L'étoile contient : élément y. Toutes leurs raies se retrouvent… » : la lettre Y devient minuscule et la phrase reste au pluriel.",
   "prop": "« L'étoile contient l'élément Y : toutes ses raies… ».",
   "ou": "modules/banque.js (qElements)",
   "page": "modules/module_3.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
