// Audit de montage-electrique : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "montage-electrique",
 "titre": "Audit : réaliser un montage électrique",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Application aboutie, méthode claire et messages d'erreur utiles ; aucune erreur de physique relevée. Il manque surtout un lien avec le programme de terminale et la sauvegarde des situations réussies.</p><p><b>3 propositions</b> (ME-01 à ME-03). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture de tous les textes, questions et messages d'erreur du code.",
  "Les 5 pages ouvertes à 390 px et à 1280 px : aucune erreur JavaScript, aucun débordement.",
  "Sauvegarde des réussites relue dans le code.",
  "Non testé : le câblage complet des 12 montages, les 5 mesures au multimètre et les 4 branchements d'oscilloscope ; le tirage des fils au doigt sur un vrai téléphone."
 ],
 "props": [
  {
   "id": "ME-01",
   "t": "Aucun montage avec condensateur",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Le portail propose cette application dans le chapitre « Circuit RC » de terminale, mais aucun des 12 montages du simulateur ne contient de condensateur. Le dessin existe déjà pour les schémas (« schéma seulement » dans assets/montage.js), pas sur la table.",
   "prop": "Ajouter le condensateur et l'inverseur sur la table, puis un treizième montage : circuit RC avec un oscilloscope aux bornes du condensateur.",
   "ou": "me.js, assets/montage.js",
   "page": "modules/module_1b_simulateur.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "ME-02",
   "t": "Situations réussies oubliées en quittant la page",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le simulateur garde les montages réussis, mais pas les autres pages : la liste des schémas lus (6), des mesures (5) et des branchements d'oscilloscope (4) n'est qu'en mémoire. Un élève qui revient repart de la situation 1, et la page n'est cochée que si tout est fait en une seule fois.",
   "prop": "Enregistrer les situations réussies comme dans le simulateur et rouvrir la page sur la première situation à faire.",
   "ou": "me.js (module 2 et module 3)",
   "page": "modules/module_2_manip.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  },
  {
   "id": "ME-03",
   "t": "Schémas à choisir illisibles sur téléphone",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, les vignettes du choix de schéma ont des textes de 4 à 5 px (« 390 Ω », « G », « A », « M »).",
   "prop": "Sur téléphone, une seule vignette par ligne, ou des lettres plus grandes dans les vignettes.",
   "ou": "me.js, me.css",
   "page": "modules/module_1b_simulateur.html",
   "commit": "",
   "avant": "",
   "apres": "",
   "choix": "valider",
   "commentaire": ""
  }
 ]
};
