// Captures avant / après de l'audit (docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '03', page: 'modules/module_2_rf.html', l: 390, h: 844, faire: async p => { await pause(p, 400); return p.locator('#mesurer .cc-rf-champs').first(); } },
];
