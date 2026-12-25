// Captures avant / après de l'audit « electrolyse » (voir docs/outils/audit/captures.js)
const { pause, tout, exo } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '05', page: 'modules/module_1_cours.html', l: 390, faire: async p => { await tout(p, false); await pause(p, 300); return p.locator('.cours-exemple .ely-demo').last(); } },
  { n: '06', page: 'modules/fiche_1.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('.ely-figure').first(); } },
];
