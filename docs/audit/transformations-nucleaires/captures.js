// Captures avant / après de l'audit « transformations-nucleaires » (voir docs/outils/audit/captures.js)
const { pause, tout, exo } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '03', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, '9', { n: 1 }); await p.getByText('Voir la correction').last().click(); await pause(p, 600); return p.locator('.ph-partie').last(); } },
  { n: '05', page: 'modules/fiche_2.html', l: 390, faire: async p => { await pause(p, 400); return p.locator('.cle').first(); } },
  { n: '06', page: 'modules/module_2b_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.tn-eqd-l').nth(-4); } },
  { n: '08', page: 'modules/module_5.html', l: 600, faire: async p => { await exo(p, '5', { n: 0 }); await p.locator('.ph-partie').last().locator('.ph-choix button', { hasText: '−' }).click(); await pause(p, 500); return p.locator('.ph-partie').last(); } },
];
