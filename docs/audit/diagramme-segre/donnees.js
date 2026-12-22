// Audit de diagramme-segre : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "diagramme-segre",
 "titre": "Audit : diagramme de Segré",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Bon atelier, facile à manipuler. Un noyau qui n'existe pas est affiché et deux défis se valident sans que la question posée reçoive de réponse.</p><p><b>5 propositions</b> (SG-01 à SG-05). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture de tous les textes, questions et messages d'erreur du code.",
  "Types de radioactivité contrôlés pour une cinquantaine de noyaux connus (tritium, carbone 14, fluor 18, cobalt 60, iode 131, césium 137, famille de l'uranium 238…).",
  "Tous les noyaux radioactifs de Z = 1 à 14 passés en revue.",
  "Page ouverte à 390 px et à 1280 px, onglets Défis, Réglages et Bilan : aucune erreur JavaScript.",
  "Non contrôlé : le type de chacun des 975 noyaux radioactifs ; le glissement au doigt sur un vrai téléphone."
 ],
 "props": [
  {
   "id": "SG-01",
   "t": "Hélium 2 affiché comme radioactif β⁺",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La case Z = 2, N = 0 montre « <sup>2</sup>He » en orange (β<sup>+</sup>). Ce noyau n'existe pas : deux protons seuls ne restent pas liés. Il vient du remplissage automatique ; la liste des noyaux absents contient déjà <sup>5</sup>He et <sup>7</sup>He, mais pas <sup>2</sup>He.",
   "prop": "Ajouter <sup>2</sup>He à la liste des noyaux absents. Les données sont partagées : « Transformations nucléaires » est corrigée en même temps.",
   "ou": "transformations-nucleaires/modules/noyaux.js (ABSENTS)",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SG-02",
   "t": "Béryllium 7 marqué β⁺",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "<sup>7</sup>Be est orange (β<sup>+</sup>) et visible dès l'ouverture. En réalité il n'émet pas de positon : il se transforme en <sup>7</sup>Li par capture électronique, l'énergie disponible (0,86 MeV) étant inférieure aux 1,02 MeV nécessaires. L'équation « <sup>7</sup>Be → <sup>7</sup>Li + e<sup>+</sup> » écrite par l'application est donc fausse. D'autres noyaux sont dans ce cas (<sup>55</sup>Fe, <sup>49</sup>V, <sup>125</sup>I).",
   "prop": "Retirer <sup>7</sup>Be du diagramme simplifié, et préciser dans la note des Réglages que quelques noyaux orange se désintègrent en fait par capture électronique (hors programme).",
   "ou": "noyaux.js (FIXES), segre.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SG-03",
   "t": "Défis validés sans répondre à la question",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Défi 1 : « Touche le carbone 14. Est-il stable ? » est réussi dès que la case est touchée. Défi 3 : « Où va le noyau fils ? » est réussi dès qu'une désintégration β<sup>−</sup> est faite. L'élève ne répond jamais.",
   "prop": "Ajouter une vraie réponse après le geste : oui ou non pour le défi 1 ; un choix pour le défi 3 (une ligne plus haut et une colonne à gauche, ou l'inverse).",
   "ou": "segre.js (LISTE)",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SG-04",
   "t": "Légende des couleurs cachée dans les Réglages",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À l'ouverture, rien n'indique ce que veulent dire les cases noires, bleues, orange et jaunes : la légende n'est que dans l'onglet Réglages, alors que les défis parlent de cases bleues et de flèches jaunes.",
   "prop": "Mettre la légende sous le diagramme, sur une ligne, visible avec tous les onglets.",
   "ou": "segre.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  },
  {
   "id": "SG-05",
   "t": "Bonne réponse toujours en premier",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Défis 7 et 8 : la bonne réponse (« 8 α et 6 β<sup>−</sup> », « trop de neutrons ») est la première des trois et les choix ne sont jamais mélangés.",
   "prop": "Mélanger les choix à l'affichage.",
   "ou": "segre.js, sim.js",
   "page": "index.html",
   "commit": "",
   "avant": "",
   "apres": ""
  }
 ]
};
