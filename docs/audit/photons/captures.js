// Captures avant / après de l'audit « photons » (voir docs/outils/audit/captures.js)
const { pause, tout, exo } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '09', page: 'modules/fiche_1.html', l: 390, faire: async p => { await pause(p, 400); return p.locator('svg[aria-label^="Trois cas"]').first(); } },
];
