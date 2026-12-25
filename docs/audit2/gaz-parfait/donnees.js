window.AUDIT = {
 "dossier": "gaz-parfait",
 "serie": "audit2",
 "titre": "Second audit : Gaz parfait : PV = nRT",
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
   "id": "GP2-01",
   "t": "Défis : « Essayer » pouvait valider un autre défi",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible, déjà fait",
   "constat": "La mise en place d'un défi (« Essayer ») était comptée comme un geste de l'élève. Exemple : « Essayer » sur le défi 4, puis sur le défi 2, et le défi « Agrandis l'enceinte » était coché sans rien faire. De même, préparer la montgolfière cochait le volume molaire.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "simulateur.js, défis",
   "page": "index.html",
   "commit": "aae5b1c",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Les défis ne comparent plus que les états obtenus par l'élève après le dernier « Essayer ».",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
