# Second audit : méthode

Même méthode que le premier audit : lire [docs/audit/METHODE.md](../audit/METHODE.md), en remplaçant partout `docs/audit/` par `docs/audit2/`.

- Commandes de suivi et de rapport précédées de `AUDIT=audit2` :

```bash
AUDIT=audit2 python3 docs/outils/audit/suivi.py
```

- Identifiants : préfixe du premier audit suivi de 2 (`CU2-01`), pour que les commits des deux audits ne se confondent pas.
- `commun/` : propositions qui touchent plusieurs applications (`GE2-01`…). Pas de dossier d'application derrière ce nom.
- Applications sans rapport : aucun défaut relevé (`"rapport": false` dans `suivi.js`).
- `AUDIT=audit2 node docs/outils/audit/captures.js DOSSIER CHEMIN_AVANT` lit et écrit dans `docs/audit2/DOSSIER/`. Les captures « avant » (`NN.jpg`) sont déjà là pour les défauts de figures.
- Les 7 priorités hautes ont été appliquées seules (24/12/2026) : leur `fait`, leurs captures et leurs commits sont dans les rapports, qui restent à l'étape `choix` pour les autres propositions.
- Le moteur des pages (`audit.js`, `audit.css`, `suivi-page.js`) reste dans `docs/audit/`, commun aux deux audits.
- Audit complémentaire du 24/12/2026 : 24 propositions ajoutées à la suite des premières dans les mêmes rapports (`RA2-03`, `GE2-05`…), signalées dans le résumé de chaque rapport.
- Priorités hautes et moyennes (61 propositions) appliquées le 24/12/2026, commits `a035fee..`. Rapports sans basse restante : étape `a-verifier` ; les autres restent à l'étape `choix` pour leurs basses.
- Modifications à reporter sur les feuilles : `docs/corrections-papier-audit2.html` (Tle spé et TSTI2D).
- Relecture ligne à ligne des 85 applications terminée le 24/12/2026 : 30 erreurs corrigées (`relecture.json`), ajoutées aux rapports comme modifications à valider ; 9 remarques ajoutées comme propositions de priorité basse.
- Relecture en entier du code des simulateurs, animations et moteurs communs terminée le 24/12/2026 : 41 défauts corrigés (`relecture.json`, clé `simulateurs`), un commit chacun, ajoutés aux rapports comme modifications à valider ; dossiers créés pour 8 applications qui n'avaient aucun point. Le code de `equations-college`, `fractions-college`, `equations-physique-mobile` et `calcul-numerique` a été relu en entier ensuite : 14 défauts corrigés, dont 3 communs aux quatre (23 points dans leurs rapports). Le commit `5679733` porte « (DS2-01) » par erreur : c'est SG2-01.
- **Validation : document unique** `docs/a-valider/` (audits 1 et 2 réunis). Choix collés « Audits 1 et 2 : mes choix » : suivre [docs/a-valider/METHODE.md](../a-valider/METHODE.md).
