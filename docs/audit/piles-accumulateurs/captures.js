// Captures avant / après de l'audit « piles-accumulateurs » (voir docs/outils/audit/captures.js)
const { tout, exo, reprise, repondre } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_4_cours.html', l: 600, faire: async p => { await tout(p); return p.locator('.crs-partie', { hasText: 'Combien de cellules' }).first(); } },
  { n: '02', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, '7'); return repondre(p, /dans l'accumulateur/, '7'); } },
  { n: '05', page: 'modules/module_5.html', l: 600, faire: p => reprise(p, '14', 3) },
  { n: '06', page: 'modules/fiche_1.html', l: 390, faire: async p => p.locator('.er-card').last() },
];
