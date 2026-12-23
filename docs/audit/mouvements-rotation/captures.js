// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const { tout, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_4_questions.html', l: 600, faire: p => serie(p, /plaque signalétique/, { essais: 40 }) },
  { n: '07', page: 'modules/module_3b_cours.html', l: 390, faire: async p => { await tout(p); return p.locator('svg').nth(1); } },
];
