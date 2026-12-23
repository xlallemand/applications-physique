// Captures avant / après de l'audit « lunette-astronomique » (voir docs/outils/audit/captures.js)
const { pause, tout } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '02', page: 'modules/module_3c_cours.html', l: 390, faire: async p => { await tout(p, false); await pause(p, 400); return p.locator('.la-dessin').first(); } },
  { n: '06', page: 'modules/module_3b_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.cours-exemple .la-demo').first(); } },
];
