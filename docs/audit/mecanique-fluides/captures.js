// Captures avant / après de l'audit « mecanique-fluides » (voir docs/outils/audit/captures.js)
const { pause, tout, exo } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '04', page: 'modules/module_2c_cours.html', l: 390, faire: async p => { await tout(p, false); await pause(p, 300); return p.locator('.cours-exemple').first(); } },
  { n: '06', page: 'modules/fiche_1.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('.som-defile').first(); } },
];
