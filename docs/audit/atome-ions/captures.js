// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_3_simulation.html', l: 390, faire: async p => p.locator('.at-sim') },
  { n: '02', page: 'modules/module_3_simulation.html', l: 1000, faire: async p => p.locator('.at-stab') },
  { n: '03', page: 'modules/fiche_4.html', l: 800, faire: async (p, v) => v === 'apres' ? p.locator('.er-page') : null },
  { n: '04', page: 'modules/module_1_simulation.html', l: 1100, faire: async p => p.locator('.at-sim-scene') },
  { n: '05', page: 'modules/module_4_questions.html', l: 600, faire: p => serie(p, /Cet ion/, { essais: 12 }) },
];
