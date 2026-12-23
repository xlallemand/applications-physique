// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_3b_simulation.html', l: 600, faire: async p => p.locator('.el-doc-carte').first() },
  { n: '02', page: 'modules/fiche_1.html', l: 600, faire: async p => p.locator('.er-card').filter({ hasText: 'Deux conversions' }).first() },
  { n: '03', page: 'modules/fiche_3.html', l: 390, faire: async p => p.locator('#fig-spectre') },
  { n: '04', page: 'modules/module_3_questions.html', l: 600, faire: p => serie(p, /On considère un rayonnement/, { essais: 12, faux: /hertziennes/ }) },
  { n: '08', page: 'modules/module_1_simulation.html', l: 390, faire: async p => p.locator('#doc1') },
];
