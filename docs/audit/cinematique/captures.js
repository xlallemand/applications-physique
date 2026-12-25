// Captures avant / après de l'audit « cinematique » (voir docs/outils/audit/captures.js)
const { pause, reponses, tout, exo, bloc, serie } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_4c_cours.html', l: 390, faire: async (p, v) => { await tout(p, false); return v === 'avant' ? p.locator('.er-card', { hasText: 'À retenir' }).last() : p.locator('.cin-tab-rect'); } },
  { n: '03', page: 'modules/module_6.html', l: 600, faire: async p => { await exo(p, '15'); return p.locator('.ph-contexte'); } },
  { n: '04', page: 'modules/module_6.html', l: 600, faire: async p => { await exo(p, '7', { n: 3 }); await p.reload(); await pause(p, 300); await p.locator('.ph-ex-carte[data-id="7"]').click(); await pause(p, 500); return p.locator('.er-page'); } },
  { n: '05', page: 'modules/module_4b_questions.html', l: 600, faire: p => serie(p, /\+ [−-]\d|j − |i − \d/, { essais: 14 }).then(r => r || p.locator('.er-page')) },
  { n: '06', page: 'modules/module_4b_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.cours-exemple').nth(1); } },
  { n: '07', page: 'modules/module_6.html', l: 600, faire: async p => { await exo(p, '13', { n: 4 }); return p.locator('.ph-partie').nth(3); } },
  { n: '08', page: 'modules/module_4b_cours.html', l: 390, faire: async p => p.locator('[data-x="anim"]') },
  { n: '09', page: 'modules/module_1_cours.html', l: 700, faire: async p => { await tout(p, false); return p.locator('.cin-fig').last(); } },
  { n: '11', page: 'index.html', l: 600, faire: async p => { await p.locator('#cin-b3').click(); await pause(p, 300); return p.locator('.cin-module').nth(2); } },
];
