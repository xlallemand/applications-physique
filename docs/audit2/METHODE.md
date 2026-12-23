# Second audit : méthode

Même méthode que le premier audit : lire [docs/audit/METHODE.md](../audit/METHODE.md), en remplaçant partout `docs/audit/` par `docs/audit2/`.

- Commandes de suivi et de rapport précédées de `AUDIT=audit2` :

```bash
AUDIT=audit2 python3 docs/outils/audit/suivi.py
```

- Identifiants : préfixe du premier audit suivi de 2 (`CU2-01`), pour que les commits des deux audits ne se confondent pas.
- `commun/` : propositions qui touchent plusieurs applications (`GE2-01`…). Pas de dossier d'application derrière ce nom.
- Applications sans rapport : aucun défaut relevé (`"rapport": false` dans `suivi.js`).
- `docs/outils/audit/captures.js` écrit dans `docs/audit/` : pour le second audit, déplacer les images dans `docs/audit2/DOSSIER/captures/`. Les captures « avant » (`NN.jpg`) sont déjà là pour les défauts de figures.
- Le moteur des pages (`audit.js`, `audit.css`, `suivi-page.js`) reste dans `docs/audit/`, commun aux deux audits.
