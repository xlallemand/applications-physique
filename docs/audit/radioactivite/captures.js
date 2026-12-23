// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/fiche_2.html', l: 600, faire: async p => p.locator('.er-card').filter({ hasText: 'Rayonnement' }).last() },
  { n: '02', page: 'modules/module_1_cours.html', l: 700, faire: async p => { await tout(p); return p.locator('table').first(); } },
  { n: '04', page: 'modules/module_2b_cours.html', l: 600, faire: async p => { await tout(p); return p.locator('.er-card').nth(-2); } },
  { n: '08', page: 'modules/module_4b_cours.html', l: 390, faire: async p => { await tout(p); return p.locator('svg').first(); } },
];
