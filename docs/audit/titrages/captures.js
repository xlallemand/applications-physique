// Captures avant / après de l'audit « titrages » (voir docs/outils/audit/captures.js)
const { pause, tout, exo, bloc, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '02', page: 'modules/module_1_questions.html', l: 600, faire: p => serie(p, /(^|\n)[25]\s(×\s)?\d,\d/, { essais: 7 }) },
  { n: '03', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '12', { n: 6 }); return p.locator('.ph-solution', { hasText: '11,4' }).nth(1); } },
  { n: '04', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '5', { n: 2 }); await p.reload(); await pause(p, 300); await p.locator('.ph-ex-carte[data-id="5"]').click(); await pause(p, 500); return p.locator('.er-page'); } },
  { n: '06', page: 'modules/module_2a_cours.html', l: 390, faire: async (p, v) => { await tout(p, false); return p.locator(v === 'avant' ? '.crs-defile' : '.ti-bandes'); } },
  { n: '07', page: 'modules/module_2c_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.ti-dr-svg'); } },
];
