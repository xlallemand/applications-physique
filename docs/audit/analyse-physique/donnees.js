// Audit de analyse-physique : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "analyse-physique",
 "titre": "Audit : méthodes physiques d'analyse",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>Les cours, les données et les corrections des 21 exercices sont justes, et chaque mauvaise réponse à choix a son explication. Trois défauts comptent : une question de la série 1 a deux réponses possibles et n'en accepte qu'une, plusieurs calculs refusent la valeur que l'application affiche elle-même comme bonne réponse, et une méthode juste est comptée fausse dans la série 4.</p><p><b>18 propositions</b> (AP-01 à AP-18). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture complète des 10 cours, des 4 séries, des 21 exercices, des 4 fiches, de l'atelier IR et du simulateur.",
  "22 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement de la page.",
  "Les 4 séries et les 21 exercices joués à 390 px, une fois juste, une fois avec toutes les mauvaises réponses à choix et une valeur fausse à chaque calcul.",
  "300 tirages de chaque série et des cours à calculs : la valeur donnée par « Afficher la réponse » est retapée telle quelle dans le champ (idem une fois pour chaque exercice).",
  "Atelier IR et simulateur au toucher à 390 px : 6 défis sur 7 dans l'atelier, les 7 dans le simulateur.",
  "Non testé : Safari sur iPhone, la liaison à entourer dans la molécule de l'atelier (contrôlée dans le code seulement), le glisser de la droite au doigt."
 ],
 "props": [
  {
   "id": "AP-01",
   "t": "Série 1, question 4 : deux réponses possibles, une seule acceptée",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "L'énoncé est le même pour la propanone gazeuse et pour l'ester : « La bande repérée est fine et forte, vers 1 740 cm<sup>−1</sup> ». La réponse attendue est tantôt « C=O d'un groupe carbonyle (1 700 – 1 740) », tantôt « C=O d'un ester (1 735 – 1 750) ». Les deux intervalles contiennent 1 740 et la molécule n'est pas donnée : l'élève ne peut pas trancher. Le cas sort dans 4 séries sur 10.",
   "prop": "Prendre la propanone liquide (1 715 cm<sup>−1</sup>) à la place de la propanone gazeuse et retirer « C=O d'un acide » des choix dans ce cas, ou donner la formule de la molécule dans l'énoncé.",
   "ou": "série 1, question « Attribuer une bande »",
   "page": "modules/module_1_questions.html"
  },
  {
   "id": "AP-02",
   "t": "La bonne réponse affichée par l'application est refusée quand on la tape",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "L'écart accepté est de 2 %, mais la réponse est affichée avec 2 chiffres significatifs : l'arrondi seul peut dépasser 2 %. Exemple : c = 1,1601 × 10<sup>−3</sup> mol·L<sup>−1</sup>, l'application affiche 1,2 × 10<sup>−3</sup> et refuse 1,2 × 10<sup>−3</sup>. Cas trouvés : la moitié des tirages du cours 3c (dernière question), environ 1 sur 6 dans le cours 3b et dans la série 3 (« Concentration par le calcul », « Dilution »).",
   "prop": "Accepter toujours la valeur arrondie au nombre de chiffres significatifs affiché, en plus de l'écart relatif. À corriger dans le moteur, pour tous les calculs à la fois.",
   "ou": "modules/ap.js (pNombre, pSci), cours 3b et 3c, série 3",
   "page": "modules/module_3c_cours.html"
  },
  {
   "id": "AP-03",
   "t": "Eau de puits : une méthode juste comptée fausse",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 4 : « Calculer l'absorbance d'une eau à 50 mg·L<sup>−1</sup>, puis comparer » est refusé. C'est pourtant une méthode correcte et plus courte (0,016 × 50 = 0,80, à comparer à A). Le cours 4 le reconnaît (« C'est possible, mais… ») et compte quand même une erreur.",
   "prop": "Remplacer ce choix par une vraie erreur (« Comparer directement A à 50 »), et présenter la comparaison des absorbances dans la solution, comme deuxième méthode.",
   "ou": "série 4 (Eau de puits), cours 4 (« À toi »)",
   "page": "modules/module_4_questions.html"
  },
  {
   "id": "AP-04",
   "t": "Série 4 : la moitié des points sans réfléchir, la conclusion jamais demandée",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La partie a) « Par quoi commences-tu ? » a la même bonne réponse dans les cinq problèmes. La partie b) demande « Conclus », mais aucun champ ne le permet : la conformité n'est jamais évaluée, alors que c'est la question posée. De plus, le sérum physiologique est conforme à tous les tirages.",
   "prop": "Garder la partie a) dans le premier problème seulement ; ajouter après le calcul une question « Conforme ? » avec l'écart relatif, et ajouter un tirage de sérum non conforme.",
   "ou": "série 4",
   "page": "modules/module_4_questions.html"
  },
  {
   "id": "AP-05",
   "t": "Antiseptique au diiode : conclusion ambiguë",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Pour A = 0,63, la solution affiche « 1,8 g·L<sup>−1</sup> pour 2,0 annoncés : non conforme » avec un critère de 10 %. Or l'écart entre 1,8 et 2,0 est exactement de 10 % ; l'application conclut avec 1,777, que l'élève ne voit pas. Un tirage sur trois.",
   "prop": "Remplacer A = 0,63 par 0,60 (1,7 g·L<sup>−1</sup>, écart de 15 %), sans ambiguïté.",
   "ou": "série 4, problème 5",
   "page": "modules/module_4_questions.html"
  },
  {
   "id": "AP-06",
   "t": "Questions complexes : un point en affichant toutes les corrections",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Exercices 16, 19 et 20 : toucher « Je ne sais pas par où commencer », puis « Voir la correction » à chaque étape, donne « C'est juste » et 1 point sur 2. Vérifié sur les trois.",
   "prop": "Compter 0 point si une étape a été corrigée, et écrire « Correction » au lieu de « C'est juste ».",
   "ou": "modules/exercices.js (complexe)",
   "page": "modules/module_5.html"
  },
  {
   "id": "AP-07",
   "t": "Exercices : la bonne réponse presque toujours en premier",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Dans les exercices, les choix ne sont pas mélangés : la bonne réponse est la première dans 43 questions sur 52. Dans la série 1, c'est aussi toujours le cas pour « Zone d'empreinte » et « Liaison hydrogène ».",
   "prop": "Mélanger les choix à chaque essai. Garder l'ordre de ta feuille seulement pour les exercices 1 et 4 (phrases à deux choix) et le QCM de l'exercice 11.",
   "ou": "modules/exercices.js, série 1",
   "page": "modules/module_5.html"
  },
  {
   "id": "AP-08",
   "t": "Atelier et simulateur cochés en ouvrant l'onglet Bilan",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Toucher « Bilan » dès l'arrivée coche la page dans le sommaire, sans aucun défi réussi. Dans le simulateur, le défi « Tracer la droite à la main » se valide aussi en touchant « Modéliser » puis ▶ une fois. Dans l'atelier, les inconnues A et B se trouvent en essayant toutes les molécules.",
   "prop": "Cocher la page quand au moins 4 défis sur 7 sont réussis. Pour la droite à la main, exiger que « Modéliser » n'ait pas été utilisé avant. Pour les inconnues, demander d'abord d'attribuer une bande utile.",
   "ou": "modules/atelier-ir.js, modules/sim-etalon.js",
   "page": "modules/module_1_simulation.html"
  },
  {
   "id": "AP-09",
   "t": "Atelier : la bulle de la table IR cache les onglets sur téléphone",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, toucher la ligne « C=O d'un groupe carbonyle » ouvre une bulle qui recouvre toute la rangée d'onglets, juste quand le message demande d'aller dans l'onglet Molécule. Toucher la bulle ne la ferme pas : il faut toucher ailleurs.",
   "prop": "Ouvrir la bulle sans jamais recouvrir les onglets, et la fermer quand on la touche.",
   "ou": "modules/atelier-ir.js (bulleLigne)",
   "page": "modules/module_1_simulation.html"
  },
  {
   "id": "AP-10",
   "t": "N–H, amide et C=C : dans la table, presque jamais travaillés",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "La table IR donne cinq lignes pour N–H, C=O d'amide et C=C, mais aucun spectre d'amine ou d'amide n'apparaît dans les cours, la série, l'atelier ou les exercices ; C=C n'est vu que dans l'exercice 8. Les bandes sont pourtant déjà prêtes dans le code. Amines et amides sont au programme de Terminale.",
   "prop": "Ajouter une amine, un amide et un alcène à l'atelier (inconnue C), et les faire entrer dans les tirages « Attribuer une bande » et « Prévoir un spectre ».",
   "ou": "modules/ir.js, atelier IR, série 1",
   "page": "modules/module_1_simulation.html"
  },
  {
   "id": "AP-11",
   "t": "Identifier une espèce avec un spectre UV-visible : absent",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le programme demande d'exploiter un spectre UV-visible, à partir de données tabulées, pour identifier une espèce chimique. Le module 2 traite la couleur et λ<sub>max</sub>, jamais l'identification.",
   "prop": "Ajouter au cours 2b une courte étape : lire λ<sub>max</sub>, comparer à un tableau de trois ou quatre espèces, conclure ; et une question du même type dans la série 2, à la place de « Pourquoi λ<sub>max</sub> ? », qui répète la question précédente.",
   "ou": "cours 2b, série 2, fiche 2",
   "page": "modules/module_2b_cours.html"
  },
  {
   "id": "AP-12",
   "t": "Conductance : enseignée, jamais calculée",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le cours 3c donne σ = k<sub>cell</sub> × G avec un exemple, mais aucun « À toi », aucune question de la série 3 et aucun exercice ne fait utiliser cette relation.",
   "prop": "Ajouter un « À toi » dans le cours 3c (σ à partir de G, puis G à partir de σ), et un tirage dans la série 3 à la place de la conversion seule.",
   "ou": "cours 3c, série 3",
   "page": "modules/module_3c_cours.html"
  },
  {
   "id": "AP-13",
   "t": "Lignes de calcul coupées sur téléphone",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, des lignes d'exemple sortent de leur cadre et il faut les faire glisser. Le plus gênant : cours 1b, « bande fine et forte vers 1 740 cm<sup>−1</sup> → C… », où la conclusion est cachée sur trois lignes. Aussi cours 1a (λ en cm, m, µm sur une ligne), 2b et 3b, et le tableau de la fiche 4 (703 px pour 328).",
   "prop": "Couper ces phrases en deux lignes (constat, puis conclusion), un calcul par ligne dans le cours 1a, et laisser les textes des tableaux passer à la ligne.",
   "ou": "cours 1a, 1b, 2b, 3b, fiche 4",
   "page": "modules/module_1b_cours.html"
  },
  {
   "id": "AP-14",
   "t": "« du éthanol », « du acide éthanoïque », « du butanone »",
   "type": "Présentation",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 1, question « Prévoir un spectre » : « On enregistre le spectre IR du éthanol liquide ». Faute dans 4 tirages sur 5.",
   "prop": "Écrire l'article avec chaque nom : « de l'éthanol », « de l'acide éthanoïque », « de la butanone », « du 3-hydroxybutanal ».",
   "ou": "série 1, question 10",
   "page": "modules/module_1_questions.html"
  },
  {
   "id": "AP-15",
   "t": "Spectres IR : titre de l'axe écrit sur la courbe",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Sur tous les spectres IR, « transmittance T (%) » est écrit à la hauteur de la ligne de base (96 %) : la courbe traverse le texte.",
   "prop": "Placer le titre au-dessus du cadre, à droite de la flèche de l'axe.",
   "ou": "modules/ir.js (svgIR)",
   "page": "modules/module_1b_cours.html"
  },
  {
   "id": "AP-16",
   "t": "Exercice en cours perdu au rechargement",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Recharger la page pendant un exercice ramène à la liste et tout est à refaire. L'exercice 19 compte 9 questions et 5 700 px de haut sur téléphone, l'exercice 11 en compte 11. Même chose pour une série commencée.",
   "prop": "Garder les questions déjà faites dans le navigateur et proposer « Reprendre à la question n ».",
   "ou": "module 5, modules/ap.js (serie)",
   "page": "modules/module_5.html"
  },
  {
   "id": "AP-17",
   "t": "Gaz parfait : aucun lien depuis ce chapitre",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le programme place PV = nRT dans la même partie que Beer-Lambert et Kohlrausch (déterminer une quantité de matière par une méthode physique). Le site la traite dans Thermodynamique et dans le simulateur Gaz parfait, sans lien ici.",
   "prop": "Ajouter à la fin du cours 3d un encadré avec un lien vers le cours de Thermodynamique (nouvelle fenêtre).",
   "ou": "cours 3d",
   "page": "modules/module_3d_cours.html"
  },
  {
   "id": "AP-18",
   "t": "Espaces insécables et nombres coupés",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La vérification signale 133 espaces manquantes à l'affichage autour de = et /. Les milliers sont aussi séparés par une espace ordinaire : à 390 px, « 1 725 » est coupé en « 1 » puis « 725 » dans les choix de la série 1.",
   "prop": "Lancer la correction automatique, mettre une espace insécable dans la fonction qui écrit les nombres (AP.fmt), puis revérifier les pages affichées.",
   "ou": "toute l'application, modules/ap.js (fmt)",
   "page": "modules/module_1_questions.html"
  }
 ]
};
