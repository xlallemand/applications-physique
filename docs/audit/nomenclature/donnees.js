// Audit de nomenclature : constats et propositions (format : docs/audit/audit.js)
window.AUDIT = {
 "dossier": "nomenclature",
 "titre": "Audit : nomenclature",
 "date": "22/12/2026, branche TSpe",
 "resume": "<p>L'application est très solide : 464 noms fabriqués par le moteur ont été confirmés par un logiciel de nomenclature indépendant, et aucune réponse juste n'a été refusée. Les défauts qui comptent : dans les séries notées, les outils donnent la réponse avant la validation (nom en direct, groupes entourés tout seuls), les séries de 20 questions sont perdues au rechargement et l'isomérie de constitution n'est traitée nulle part sur le site.</p><p><b>16 propositions</b> (NO-01 à NO-16). Choisis Valider, Modifier (avec un commentaire) ou Refuser, puis « Copier mes choix » et colle le texte dans la conversation. Rien n'a été modifié dans l'application.</p>",
 "verifie": [
  "Lecture complète des 12 cours, des 3 séries, des 8 ateliers, des 9 exercices, des 3 fiches et des flashcards.",
  "29 pages ouvertes à 1280 px et 390 px : aucune erreur JavaScript, aucun débordement de la page.",
  "465 noms (toutes les molécules de l'application et des molécules tirées au hasard dans les 10 familles) comparés à OPSIN, logiciel libre de nomenclature : 464 identiques ; le dernier, « méthylpropane », est juste, c'est OPSIN qui le lit mal sans numéro.",
  "89 noms justes, faux ou mal écrits essayés sur 25 molécules : les variantes correctes (butan-2-one et butanone) sont acceptées, chaque erreur a son explication.",
  "Les 3 séries jouées à 390 px, une fois juste, une fois avec des erreurs. Les molécules à dessiner, à convertir ou à compléter en H y ont été passées avec « Afficher la réponse ».",
  "L'outil « nommer » avec toutes ses aides, au toucher, 5 molécules dans chacune des 10 familles : 50 sur 50. Dessin d'une chaîne au doigt : correct.",
  "Exercices : exercice 2 parcouru avec les corrections, exercice 9 (lignes 1 à 7) pour le rechargement ; les autres contrôlés dans le code.",
  "Non testé : les vidéos YouTube, Safari sur iPhone, les conversions guidées faites en entier au doigt."
 ],
 "props": [
  {
   "id": "NO-01",
   "t": "Le nom de la molécule dessinée s'affiche pendant les questions notées",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Dans les questions « Du nom à la formule » des séries 2 et 3, et dans les exercices 6 et 7, le nom de ce que l'élève dessine s'affiche en direct sous l'éditeur (« Ta molécule : 3-méthylpentane »). Il suffit de modifier le dessin jusqu'à lire le nom demandé, puis de valider : 2 points sans connaître la méthode.",
   "prop": "Masquer le nom en direct dans les séries. Le garder dans le cours et dans l'atelier (où il se règle déjà). Dans les exercices 6 et 7, le masquer aussi et ne l'afficher qu'après une première erreur.",
   "ou": "séries 2 et 3, exercices 6 et 7",
   "page": "modules/module_2_questions.html"
  },
  {
   "id": "NO-02",
   "t": "Les groupes s'entourent tout seuls avant la validation",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Dès que tous les atomes d'un groupe sont touchés, un cadre rose apparaît autour, avant « Valider ». Un élève qui touche tous les atomes voit donc les groupes se dessiner ; il n'a plus qu'à libérer les autres atomes. C'est la question classique du bac, et elle revient 7 fois dans la série 3.",
   "prop": "Dans les séries et les exercices, ne marquer que les atomes touchés et n'entourer les groupes qu'après « Valider ». Garder le cadre immédiat dans le cours, comme aide.",
   "ou": "outil « entourer » (assets/orga-dessin.js, partagé avec Nomenclature 1re : option à ajouter, sans changer cette application)",
   "page": "modules/module_3_entourer.html"
  },
  {
   "id": "NO-03",
   "t": "Séries de 20 questions, perdues au rechargement",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "Les trois séries ont 20 questions, contre 10 dans la charte. La série 1 demande 8 dessins et 2 conversions, la série 3 une trentaine de réponses. Si la page est rechargée ou fermée (appel, changement d'application sur téléphone), tout est perdu, sans note.",
   "prop": "Passer à 10 questions par série, en gardant la variété (une seule question par type, 3 dessins au plus), et proposer « Reprendre à la question n » après un rechargement.",
   "ou": "séries 1 à 3, modules/nom.js (serie)",
   "page": "modules/module_1_questions.html"
  },
  {
   "id": "NO-04",
   "t": "Isomérie de constitution absente du site",
   "type": "Pédagogie",
   "prio": "haute",
   "cout": "élevé (plus de 100 000 tokens)",
   "constat": "Le programme de Terminale demande de représenter des isomères de constitution à partir d'une formule brute ou semi-développée, en topologique. Aucune application du site ne traite cette notion ; ici, l'exercice 8 de ta feuille est écarté avec la mention « isomères, hors de cette application ».",
   "prop": "Ajouter un cours court « Isomères de constitution » (définition, méthode pour les trouver tous à partir d'une formule brute), un atelier où l'élève dessine tous les isomères de C₄H₁₀, C₅H₁₂, C₃H₈O… (l'éditeur sait déjà comparer deux molécules), deux questions de série et l'exercice 8.",
   "ou": "nouveau sous-module, série 1 ou 3, module 4",
   "page": "modules/module_4.html"
  },
  {
   "id": "NO-05",
   "t": "« Trouver l'erreur » : une bonne réponse fausse",
   "type": "Erreur",
   "prio": "haute",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Pour le 3-éthyl-4-méthylhexane nommé « 4-éthyl-3-méthylhexane », la réponse attendue est « l'ordre alphabétique n'est pas respecté ». Or éthyl est bien écrit avant méthyl : l'erreur est la numérotation, partie du mauvais bout. L'élève qui répond juste est compté faux. Le cas sort dans 1,6 % des tirages, deux questions par série.",
   "prop": "Ranger ce cas avec « la numérotation part du mauvais bout » : utiliser le type d'erreur déjà fourni par nomsFaux au lieu de le deviner dans le texte de l'explication.",
   "ou": "série 2, question « Trouver l'erreur »",
   "page": "modules/module_2_questions.html"
  },
  {
   "id": "NO-06",
   "t": "Règle utilisée mais jamais enseignée : deux chaînes de même longueur",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À longueur égale, l'outil exige la chaîne qui porte le plus de ramifications (3-éthyl-2-méthylpentane). Cette règle n'est ni dans le cours 2b, ni dans la fiche 2 : elle n'apparaît que dans une bulle ⓘ et dans le message d'erreur. Elle intervient dans 1 alcane fabriqué sur 6, et dans une molécule de la question « chaîne la plus longue ».",
   "prop": "L'ajouter à l'étape 1 du cours 2b avec un exemple dessiné (les deux chaînes de 5 C côte à côte) et une ligne dans la fiche 2.",
   "ou": "cours 2b, fiche 2",
   "page": "modules/module_2b_cours.html"
  },
  {
   "id": "NO-07",
   "t": "Ateliers cochés en affichant les réponses",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Vérifié sur « Entourer les groupes » : une erreur puis « Afficher la réponse », 9 fois de suite, et l'atelier est coché dans le sommaire avec sa carte « À retenir ». Les 6 autres ateliers à tâches utilisent le même compteur.",
   "prop": "Ne compter que les molécules réussies (avec ou sans erreur), pas celles dont la réponse a été affichée.",
   "ou": "modules/nom.js (atelier)",
   "page": "modules/module_3_entourer.html"
  },
  {
   "id": "NO-08",
   "t": "Même molécule plusieurs fois dans une série",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 2 : sur 300 tirages, 9 séries sur 10 redemandent au moins une fois un nom déjà travaillé (nommer puis dessiner le 3-éthylpentane, par exemple). La réponse a déjà été affichée. Série 1 : 18 % des séries reposent exactement la même question sur les liaisons d'un atome.",
   "prop": "Retirer au sort tant que le nom ou la question est déjà dans la série.",
   "ou": "séries 1 et 2 (tirage)",
   "page": "modules/module_2_questions.html"
  },
  {
   "id": "NO-09",
   "t": "« Développée (formule de Lewis) » : deux représentations confondues",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le cours 1b, la fiche 1 et une flashcard disent que la formule développée est la formule de Lewis et qu'elle montre les doublets non liants. La formule développée montre tous les atomes et toutes les liaisons ; les doublets non liants appartiennent au schéma de Lewis.",
   "prop": "Écrire : « Développée : tous les atomes et toutes les liaisons. Avec les doublets non liants en plus, c'est le schéma de Lewis. » Garder les dessins avec doublets, légendés « schéma de Lewis ». À refuser si c'est le vocabulaire que tu as choisi en classe.",
   "ou": "cours 1b, fiche 1, flashcard « Les trois écritures »",
   "page": "modules/module_1b_cours.html"
  },
  {
   "id": "NO-10",
   "t": "Alcanes cycliques : la formule C<sub>n</sub>H<sub>2n+2</sub> ne marche plus",
   "type": "Erreur",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Le cours 2a donne C<sub>n</sub>H<sub>2n+2</sub> pour tout alcane. Le cours 2d présente ensuite les « alcanes cycliques » sans dire que leur formule est C<sub>n</sub>H<sub>2n</sub> : le cyclohexane est C₆H₁₂, pas C₆H₁₄. Aucune question ne le fait remarquer.",
   "prop": "Cours 2a : préciser « à chaîne ouverte ». Cours 2d et fiche 2 : ajouter « 2 H de moins, C<sub>n</sub>H<sub>2n</sub> » avec l'exemple du cyclohexane, et un « À toi » : écrire la formule brute du cyclopentane.",
   "ou": "cours 2a et 2d, fiche 2",
   "page": "modules/module_2d_cours.html"
  },
  {
   "id": "NO-11",
   "t": "« À toi » : la famille est connue d'avance",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Cours 3b : la molécule 1 est toujours un aldéhyde, la molécule 2 toujours une cétone. Cours 3c : la première est toujours un acide, la deuxième un ester, puis un amide. L'ordre est celui du titre : nommer la famille ne demande plus de regarder la molécule.",
   "prop": "Tirer l'ordre au hasard et, dans le cours 3c, mélanger les trois familles aux deux étapes.",
   "ou": "cours 3b et 3c",
   "page": "modules/module_3b_cours.html"
  },
  {
   "id": "NO-12",
   "t": "Exercices 2, 3 et 9 : très longs, sans reprise",
   "type": "Pédagogie",
   "prio": "moyenne",
   "cout": "moyen (50 000 à 100 000 tokens)",
   "constat": "L'exercice 2 fait enchaîner 9 molécules à redessiner, entourer et nommer : 27 étapes, environ 12 400 px de haut sur téléphone une fois terminé. Le score n'est gardé qu'à la toute fin ; recharger la page ramène à la liste et tout est à refaire (vérifié sur l'exercice 9).",
   "prop": "Garder chaque lettre terminée dans le navigateur et reprendre à la première lettre non faite ; replier les lettres terminées.",
   "ou": "module 4",
   "page": "modules/module_4.html"
  },
  {
   "id": "NO-13",
   "t": "Questions « Familles proches » : deux choix seulement",
   "type": "Pédagogie",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La série 3 pose deux questions avec deux réponses possibles : une chance sur deux au hasard, et 1 point garanti au second essai.",
   "prop": "Proposer quatre familles, dont celle qui est confondue, chacune avec son explication.",
   "ou": "série 3",
   "page": "modules/module_3_questions.html"
  },
  {
   "id": "NO-14",
   "t": "Fautes d'accord dans les énoncés",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "Série 3 : « À quelle famille appartient le acide pentanoïque ? », « le butanone », « le propan-2-amine ». Consignes des 2 ateliers du module 2 : « les alcanes arrivent au hasard, une après l'autre ».",
   "prop": "Écrire « À quelle famille appartient cette molécule : acide pentanoïque ? » et « l'un après l'autre » pour les alcanes.",
   "ou": "série 3, ateliers du module 2",
   "page": "modules/module_3_questions.html"
  },
  {
   "id": "NO-15",
   "t": "Numéros de la chaîne trop petits sur téléphone",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "À 390 px, les numéros des C descendent à 7 px dans le cours 2b, 8 px dans le cours 3e et 9 à 10 px dans les cours 2c et 3d et la fiche 3. Ce sont eux que l'élève doit lire pour comprendre le nom.",
   "prop": "Fixer une taille minimale de 11 px à l'écran pour les numéros ; laisser défiler les plus longues molécules dans leur cadre.",
   "ou": "assets/orga-dessin.js (dessinHTML), cours 2b, 2c, 3d, 3e",
   "page": "modules/module_2b_cours.html"
  },
  {
   "id": "NO-16",
   "t": "Espaces insécables autour de = et /",
   "type": "Présentation",
   "prio": "basse",
   "cout": "faible (20 000 à 40 000 tokens)",
   "constat": "La vérification typographique signale 34 espaces manquantes à l'affichage : badges « COURS 1 / 3 », « Liaisons = doublets liants », « amide ≠ amine ».",
   "prop": "Lancer la correction automatique, puis revérifier les pages affichées.",
   "ou": "toute l'application",
   "page": "modules/fiche_1.html"
  }
 ]
};
