# Points à valider : document unique des deux audits

`index.html` réunit tout ce qui attend l'enseignant : modifications faites (audits 1 et 2, relecture ligne à ligne) et propositions de priorité basse. `donnees.js` est **produit** à partir de `docs/audit/*/donnees.js` et `docs/audit2/*/donnees.js` : ne jamais le modifier à la main.

L'enseignant a demandé un seul document : lui envoyer celui-ci, plus les rapports séparés.

## Reprendre avec des choix collés (« Audits 1 et 2 : mes choix »)

1. `git fetch origin TSpe && git checkout TSpe && git pull --ff-only origin TSpe`. Travailler et pousser sur `TSpe`, sans pull request.
2. Coller le texte tel quel dans un fichier temporaire, puis :

```bash
python3 docs/outils/audit/a-valider.py choix < choix.txt
```

3. Commit et push des choix **avant** toute modification. La commande affiche ce qu'il y a à faire (`À FAIRE`).
4. Appliquer, un commit par point, titre terminé par l'identifiant entre parenthèses, poussé tout de suite :
   - point « à choisir » validé : faire la proposition (le commentaire l'emporte), puis remplir `fait` dans `donnees.js` du rapport ;
   - modification faite, choix « modifier » ou commentaire : retoucher, mettre `fait` à jour ;
   - modification faite, choix « refuser » : l'annuler (`git revert`). Attention aux points marqués `depuis` : le second audit a retouché les mêmes lignes, ne pas l'annuler avec.
5. `python3 docs/outils/audit/rapport.py DOSSIER` (précédé de `AUDIT=audit2` pour le second audit) reprend les commits et les captures, puis `a-valider.py refait XX-NN …` : une retouche revient à valider, une annulation est close.
6. Copie autonome pour l'enseignant (images réduites, environ 20 Mo ; Pillow nécessaire) :

```bash
python3 docs/outils/audit/a-valider.py --copie FICHIER.html
```

Exercices de Tle spé ou TSTI2D modifiés : compléter aussi `docs/corrections-papier-audit2.html`.

## Champs ajoutés dans les rapports

- `depuis` : compatibilité. Ce que le second audit a changé sur les mêmes lignes qu'un point du premier (vérifié le 24/12/2026).
- `relecture` : erreur trouvée à la relecture ligne à ligne (liste complète dans `docs/audit2/relecture.json`).
- `annule` : modification refusée puis retirée.

Le reste de la méthode (captures, contrôles) est dans [docs/audit/METHODE.md](../audit/METHODE.md).
