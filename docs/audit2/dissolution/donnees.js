window.AUDIT = {
 "dossier": "dissolution",
 "serie": "audit2",
 "titre": "Second audit : Dissolution d'un solide ionique",
 "date": "24 décembre 2026, branche TSpe",
 "resume": "<p>Rien relevé lors du second audit ni à la relecture des textes. La relecture du code du simulateur a donné la suite.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs.",
  "Code des simulateurs, animations et outils interactifs relu en entier (24 décembre 2026).",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "DS2-01",
   "t": "Calculs : « = » devant une valeur arrondie",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "Exemple : [Cl⁻] = 0,050 mol/L avec FeCl₃ : le simulateur écrivait c = 0,050 / 3 = 0,017 mol/L.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "ds.js, onglet Calculs",
   "page": "index.html",
   "commit": "c497bd9",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« ≈ » est écrit quand la valeur est arrondie.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "DS2-02",
   "t": "La conclusion contredisait la concentration donnée",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible, déjà fait",
   "constat": "Avec FeCl₃ et [Cl⁻] = 0,10 mol/L donnée au départ, la phrase finale annonçait 0,099 mol d'ions Cl⁻ dans 1 L (3 × 0,033, avec c déjà arrondie).",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "onglet Calculs, donnée de départ [ion]",
   "page": "index.html",
   "commit": "9817385",
   "avant": "captures/02.jpg",
   "apres": "captures/02-apres.jpg",
   "choix": "valider",
   "commentaire": "",
   "fait": "L'ion donné au départ garde sa valeur : 0,10 mol dans 1 L.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
