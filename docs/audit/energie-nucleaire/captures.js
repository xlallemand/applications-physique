// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_1a_cours.html', l: 600, faire: async p => { await tout(p); return p.locator('.er-card').filter({ hasText: 'Fission, fusion ou radio' }).locator('.cours-bloc').first(); } },
  { n: '02', page: 'modules/fiche_1.html', l: 600, faire: async p => p.locator('.er-card').nth(3) },
  { n: '05', page: 'modules/module_2b_cours.html', l: 600, faire: async p => { await tout(p); return p.locator('.er-card').nth(1); } },
];
