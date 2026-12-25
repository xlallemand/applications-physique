window.AUDIT = {
 "dossier": "lewis",
 "serie": "audit2",
 "titre": "Second audit : Schémas de Lewis",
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
   "id": "LE2-01",
   "t": "« Recommencer » pendant l'animation laissait la molécule cassée",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible, déjà fait",
   "constat": "Un appui sur « Recommencer » pendant l'animation « Mettre en forme » laissait les atomes à la place de la molécule finie. Après un refus, le trait choisi restait aussi en surbrillance.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "module 1, atelier de construction",
   "page": "modules/module_1_manip.html",
   "commit": "4110d7c",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "L'animation s'arrête quand on recommence et la surbrillance s'efface après un refus.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "LE2-02",
   "t": "Une conclusion finissant par « et » était acceptée",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible, déjà fait",
   "constat": "La phrase « … règle de l'octet et » était comptée juste.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "module 2, phrase de conclusion",
   "page": "modules/module_2_manip.html",
   "commit": "138d50b",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Un message demande une raison après « et ».",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
