window.AUDIT = {
 "dossier": "equations-en-physique",
 "serie": "audit2",
 "titre": "Second audit : Équations en physique",
 "date": "24 décembre 2026, branche TSpe",
 "resume": "<p>Rien relevé lors du second audit. La relecture ligne à ligne a donné la suite.</p>",
 "verifie": [
  "Toutes les pages ouvertes à 1280 px et 390 px : pas d'erreur JavaScript, de fichier absent ni de débordement.",
  "Cours, séries et exercices relus ligne à ligne (24 décembre 2026), textes et calculs.",
  "Code des simulateurs, animations et outils interactifs relu en entier (24 décembre 2026).",
  "<b>Pas contrôlé :</b> téléphone réel, Safari sur iPhone."
 ],
 "props": [
  {
   "id": "EQ2-01",
   "t": "Question sur ρ : deux réponses qui se prononcent pareil",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "Module 1, entraînement, question « Comment se prononce le symbole ρ ? » : les réponses « rho » et « ro » se prononcent de la même façon, et « ro » est comptée fausse.",
   "prop": "Erreur trouvée à la relecture ligne à ligne et corrigée tout de suite.",
   "ou": "module_3.html, ligne 748",
   "page": "modules/module_3.html",
   "commit": "47606b9",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« ro » est remplacé par « êta ».",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "EQ2-02",
   "t": "Entraînement du module 4 : renvoi au « module 8 », qui n'existe pas",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "L'introduction de l'entraînement du module 4 dit « comme vu au module 8 » : l'application n'a que quatre modules (reste de l'ancienne numérotation).",
   "prop": "Erreur trouvée à la relecture ligne à ligne et corrigée tout de suite.",
   "ou": "module_9.html, ligne 1516",
   "page": "modules/module_9.html",
   "commit": "47606b9",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "« comme vu au module 8 » devient « comme vu dans la méthode de ce module ».",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
