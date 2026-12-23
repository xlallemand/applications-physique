// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '03', page: 'modules/fiche_1.html', l: 600, faire: async p => p.locator('.er-card').last() },
  { n: '05', page: 'modules/module_4.html', l: 390, faire: async p => { await p.click('[data-a="go"]'); await p.waitForTimeout(300); return p.locator('.av-ex'); } },
  { n: '08', page: 'modules/fiche_2.html', l: 600, faire: async p => p.locator('.er-card').last() },
  { n: '09', page: 'modules/module_3.html', l: 600, faire: async p => { await tout(p); return p.locator('.er-etape').nth(2).locator('.crs-calc').nth(1); } },
];
