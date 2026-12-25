window.AUDIT = {
 "dossier": "nomenclature",
 "serie": "audit2",
 "titre": "Second audit : Nomenclature",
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
   "id": "NO2-01",
   "t": "Cours 2a : préciser « à chaîne ouverte »",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "« Un alcane a pour formule brute CₙH₁₂ » : sans préciser la chaîne ouverte, le cyclohexane C₆H₁₂ convient aussi (les alcanes cycliques sont vus au cours 2d).",
   "prop": "Erreur trouvée à la relecture ligne à ligne et corrigée tout de suite.",
   "ou": "Module 2, cours 1, « Combien de C ? »",
   "page": "modules/module_2a_cours.html",
   "commit": "4397933",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "Énoncé complété : « Un alcane à chaîne ouverte a pour formule brute… ».",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  },
  {
   "id": "NO2-02",
   "t": "Double appui sur un C à effacer : le message de fin s'affichait deux fois",
   "type": "Erreur",
   "prio": "basse",
   "cout": "faible, déjà fait",
   "constat": "Pendant le quart de seconde où un C s'efface, un second appui sur le dernier C affichait deux fois « Tous les C sont effacés ». « Afficher la réponse » ou « Recommencer » à ce moment laissait l'effacement agir sur le nouveau dessin.",
   "prop": "Erreur trouvée à la relecture du code des simulateurs et corrigée tout de suite.",
   "ou": "module 1, atelier « changer d'écriture » (assets/orga-dessin.js, aussi utilisé par Nomenclature de 1re)",
   "page": "modules/module_1_conversion.html",
   "commit": "5f5a814",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": "",
   "fait": "L'effacement en cours est ignoré s'il est déjà fait ou si le dessin a changé. Double appui essayé dans la page : un seul message.",
   "relecture": true,
   "choix2": "valider",
   "commentaire2": ""
  }
 ],
 "phase": "resultat"
};
