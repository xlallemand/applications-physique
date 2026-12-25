// Captures avant / après de l'audit « oxydoreduction-spe » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
const tout = async p => { await pause(p, 300); const b = p.getByText('Afficher tout le cours'); if (await b.count()) await b.first().click(); await pause(p, 300); };
module.exports = [
  { n: '01', page: 'modules/module_1c_cours.html', l: 390, faire: async p => { await tout(p); return p.locator('#etapes .er-card').first(); } },
  { n: '02', page: 'modules/fiche_2.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('#methode'); } },
  { n: '03', page: 'modules/module_2b_cours.html', l: 390, faire: async p => { await tout(p); return p.locator('.rev-fins').first(); } },
];
