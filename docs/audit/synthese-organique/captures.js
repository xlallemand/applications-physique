// Captures avant / après de l'audit « synthese-organique » (voir docs/outils/audit/captures.js)
const { pause, tout } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_2b_cours.html', l: 390, faire: async p => { await tout(p, false); await pause(p, 300); return p.locator('.cours-exemple').first(); } },
  { n: '09', page: 'modules/module_2a_cours.html', l: 390, faire: async p => { await tout(p, false); await pause(p, 300); return p.locator('.sor-figs2').first(); } },
];
