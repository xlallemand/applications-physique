// Captures avant / après de l'audit « energie-travail » (voir docs/outils/audit/captures.js)
const { pause, reponses, tout, bloc, serie, exo } = require('../../outils/audit/scenes.js');
const clic = (p, s) => p.evaluate(x => document.querySelector(x).click(), s);
const sim = p => p.locator('.et-sim').first();
const Q = 'modules/module_1_questions.html', Q2 = 'modules/module_2_questions.html';
module.exports = [
  { n: '01', page: 'modules/module_4.html', l: 600, faire: async (p, v) => { const q = await exo(p, '9', v === 'avant' ? { n: 40 } : { sous: 1 }); return v === 'avant' ? p.locator('.ph-partie').last() : q; } },
  { n: '02', page: Q, l: 600, faire: async p => serie(p, /avec\sla\sverticale/) },
  { n: '03', page: 'modules/module_2c_cours.html', faire: async (p, v) => { if (v === 'avant') return null; await tout(p, false); return p.locator('.cours-exemple').filter({ hasText: /pente enneigée/ }).last(); } },
  { n: '05', page: Q, l: 600, faire: async (p, v) => serie(p, v === 'avant' ? /Chemin suivi/i : /Force perpendiculaire ou non/i) },
  { n: '06', page: 'modules/module_1d_cours.html', faire: async p => { await tout(p, false); return p.locator('.cours-bloc').nth(1); } },
  { n: '08', page: Q2, l: 600, faire: async p => serie(p, /Vitesse après une chute|passe de v/i) },
  { n: '09', page: 'modules/module_3_simulation.html', l: 1100, h: 760, faire: async p => { await p.click('[data-o="defis"]'); await p.click('[data-p="1"]'); await p.click('[data-go]'); for (let i = 0; i < 200; i++) await clic(p, '[data-a="pas"]'); await p.click('[data-o="defis"]'); return sim(p); } },
  { n: '10', page: Q, l: 600, faire: async p => serie(p, null, { fin: true }) },
  { n: '11', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '5', { n: 2 }); await p.reload(); await pause(p, 200); await p.locator('.ph-ex-carte[data-id="5"]').click(); await pause(p, 400); return p.locator('#app'); } },
  { n: '12', page: 'modules/module_4.html', l: 600, faire: async p => exo(p, '7', { n: 1 }) },
  { n: '13', page: Q2, l: 600, faire: async p => serie(p, /distance d.arrêt/i) },
  { n: '15', page: 'modules/module_4.html', l: 600, faire: async p => { await exo(p, '8', { n: 2 }); return p.locator('.ph-partie').nth(1); } },
  { n: '16', page: 'modules/module_2c_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.et-sch').nth(4); } },
];
