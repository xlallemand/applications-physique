# Audit des applications : méthode et reprise

Ce fichier suffit pour continuer l'audit dans une session neuve. L'avancement est dans `suivi.js` (page lisible : `index.html`), jamais ailleurs.

## Démarrer ou reprendre

1. `git fetch origin TSpe && git checkout TSpe && git pull --ff-only origin TSpe`. L'enseignant a demandé que tout ce travail soit fait **et poussé sur `TSpe`**, même si la session propose une autre branche. Pas de pull request.
2. `python3 docs/outils/audit/suivi.py` affiche où en est chaque application et la **prochaine action**.
3. Selon le message reçu :
   - **des choix collés du document unique** (« Audits 1 et 2 : mes choix ») : suivre [docs/a-valider/METHODE.md](../a-valider/METHODE.md) ;
   - **des choix collés** (« Audit DOSSIER : mes choix… ») : les enregistrer (étape 3 ou 5 ci-dessous), puis les appliquer ;
   - **« continue l'audit »** ou la consigne copiée du suivi : faire la prochaine action affichée ;
   - **une application nommée** : l'auditer, même si elle n'est pas la suivante.
4. Aller au bout de l'action sans redemander l'accord, puis s'arrêter : l'enseignant décide à partir du rapport. Ne jamais appliquer une proposition sans choix enregistré.

Une session peut s'arrêter à tout moment (limite du forfait) : **committer et pousser après chaque modification et après chaque application auditée**. Rien d'utile ne doit rester seulement dans la session.

## Étapes d'une application

| Étape (`suivi.js`) | Sens | Qui agit |
|---|---|---|
| `a-auditer` | rien de fait | Claude |
| `audit-en-cours` | rapport commencé | Claude |
| `choix` | rapport prêt | enseignant |
| `a-appliquer` | choix enregistrés | Claude |
| `a-verifier` | modifications faites, avant/après prêts | enseignant |
| `termine` | tout est validé | |

Changer d'étape : `python3 docs/outils/audit/suivi.py etape DOSSIER ETAPE`.

### 1. Auditer

- `suivi.py etape DOSSIER audit-en-cours --prefixe XX` (préfixe unique de 2 ou 3 lettres), commit et push.
- Lire `docs/charte-applications.md`, puis le code propre à l'application (moteurs partagés de `assets/` : seulement ce qui sert).
- Contrôles, lancés en parallèle : `node docs/outils/audit/pages.js DOSSIER`, `typo.py --egal DOSSIER`, `verif-typo.js --egal DOSSIER`, puis un parcours des séries et exercices avec de bonnes et de mauvaises réponses.
- À chercher en priorité, d'après `lois-newton` :
  - erreurs de physique ou de chimie, réponse fausse acceptée, réponse juste refusée, tolérances ;
  - bonne réponse toujours en premier, mauvaise réponse sans explication ;
  - chiffres significatifs perdus, calculs ou démonstrations sur une seule ligne ;
  - notions du programme absentes ou jamais évaluées ;
  - exercices trop longs, progression perdue au rechargement, défi validé sans rien faire ;
  - téléphone : texte coupé, panneau trop petit ; calculs inutiles en boucle.
- Vérifier chaque constat dans la page ou le code avant de l'écrire. Ne rien modifier dans l'application.

### 2. Écrire le rapport

- Créer `docs/audit/DOSSIER/` : `index.html` copié de `lois-newton/` (changer le titre) et `donnees.js` au même format (champs décrits en tête de `audit.js`), sans `phase`. Identifiants `XX-01`, `XX-02`…
- `resume` : bilan en deux phrases et nombre de propositions. `verifie` : ce qui a été contrôlé **et** ce qui ne l'a pas été.
- Chaque proposition : constat précis (page, question, valeur), changement exact proposé, coût. Pas de proposition de remplissage.
- `suivi.py etape DOSSIER choix --note "N propositions"`, commit, push, puis `rapport.py DOSSIER --copie FICHIER.html` et envoyer la copie autonome à l'enseignant.

### 3. Enregistrer les choix (premier tour)

- Coller le texte reçu, tel quel, dans un fichier temporaire, puis `suivi.py choix < fichier` : les choix et commentaires sont écrits dans `donnees.js` et l'étape devient `a-appliquer`. Un texte peut contenir plusieurs applications.
- Des propositions sans choix : l'étape ne change pas ; demander les choix manquants.
- **Commit et push avant toute modification**, puis noter ce commit : `suivi.py etape DOSSIER a-appliquer --depart HASH`. C'est la version « avant » des captures.

### 4. Appliquer

- **Un commit par proposition**, titre terminé par son identifiant entre parenthèses : `lois-newton : … (LN-07)`. Pousser après chacun. Une retouche est un nouveau commit avec le même identifiant, jamais une réécriture de l'historique.
- Reprise : les identifiants déjà faits se lisent avec `git log --format=%s DEPART..HEAD`.
- `modifier` : suivre le commentaire, qui l'emporte sur la proposition. `refuser` : ne rien faire.
- Code partagé (`assets/`, `bf.js`…) : tester aussi les autres applications qui l'utilisent (`grep -rl`).
- À la fin : relancer les contrôles de l'étape 1, `typo.py --corriger DOSSIER`, et `python3 docs/outils/index-recherche.py` si un `PLAN` a changé.
- Captures : écrire `docs/audit/DOSSIER/captures.js` (format en tête de `docs/outils/audit/captures.js`), créer la version d'origine avec `git worktree`, lancer l'outil, **regarder les images**.
- Remplir `fait` (ce qui a été réalisé, écarts avec la proposition) et `resume`, puis `rapport.py DOSSIER --phase resultat --copie FICHIER.html`, qui ajoute captures et commits.
- `suivi.py etape DOSSIER a-verifier --note "…"`, commit, push, envoyer la copie autonome.

### 5. Second tour

- Même commande `suivi.py choix`. Tout est validé sans commentaire : l'étape devient `termine`. Sinon elle redevient `a-appliquer`, et les choix sont dans `choix2` et `commentaire2` : `modifier` = retoucher, `refuser` = annuler (`git revert`, titre terminé par l'identifiant).
- Garder le même `depart`, refaire les captures concernées, puis `--phase resultat-2` (puis `-3`…) et retour à `a-verifier`.

## Consommation

- Forfait Pro : pas de sous-agents, pas de relecture inutile, commandes d'une minute au plus, contrôles en parallèle.
- Repère : `lois-newton` complet (audit et 18 modifications) a coûté environ 1 point de jauge hebdomadaire.
- Lots de `lot` applications (dans `suivi.js`), dans l'ordre de la liste ; pousser après chacune.
- L'enseignant donne sa jauge : `suivi.py jauge AVANT APRES "quoi"`. Ne pas la réclamer pour continuer.

## Fin de session

Pousser, envoyer le ou les rapports et la copie du suivi (`rapport.py --suivi FICHIER.html`), puis dire en quelques lignes ce qui est fait, ce qui n'est pas testé et ce qui attend l'enseignant.
