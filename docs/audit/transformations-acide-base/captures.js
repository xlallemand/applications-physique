// Captures avant / après de l'audit « transformations-acide-base » (voir docs/outils/audit/captures.js)
const { pause, reponses, tout, exo, bloc, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_1_questions.html', l: 600, faire: p => serie(p, /Couples d'une réaction|deux couples|couples mis en jeu/i) },
  { n: '06', page: 'modules/module_3b_cours.html', l: 390, faire: async (p, v) => { await tout(p, false); return v === 'avant' ? p.locator('.er-card', { hasText: '3. Schémas de Lewis' }).last() : p.locator('.tab-lw-place').first(); } },
  { n: '07', page: 'modules/module_7.html', l: 600, faire: async p => { await exo(p, 'E13', { n: 2 }); await p.reload(); await pause(p, 300); await p.locator('.ph-ex-carte[data-id="E13"]').click(); await pause(p, 500); return p.locator('.er-page'); } },
  { n: '08', page: 'modules/module_2_manip.html', l: 390, faire: async p => { for (let k = 0; k < 40 && !/Détache/.test(await p.locator('[data-a="consigne"]').innerText()); k++) { await p.locator('[data-a="autre"]').click(); await pause(p, 80); } return p.locator('body'); } },
  { n: '09', page: 'modules/module_7.html', l: 600, faire: async p => { await exo(p, 'E13', { n: 6 }); return p.locator('.ph-partie').last(); } },
  { n: '10', page: 'modules/module_6c_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('[data-x="graphe"]'); } },
  { n: '14', page: 'modules/module_7.html', l: 600, faire: async p => { await exo(p, 'L3'); return p.locator('.er-card').first(); } },
];
