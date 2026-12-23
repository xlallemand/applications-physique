// Captures avant / après de l'audit (docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '03', page: 'modules/module_2_simulation.html', l: 390, h: 780, faire: async p => { await pause(p, 300); return p.locator('body'); } },
];
