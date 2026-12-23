// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_1_simulation.html', l: 390, faire: async p => { await p.evaluate(() => { const c = window.CP.explorerEnCours; c.toucher(17); }); await p.waitForTimeout(300); return p.locator('.cp-sim-scene'); } },
  { n: '03', page: 'modules/fiche_1.html', l: 600, faire: async p => p.locator('.er-card').nth(1) },
  { n: '04', page: 'modules/module_3_questions.html', l: 600, faire: p => serie(p, /nombre de liaisons/i, { essais: 12 }) },
];
