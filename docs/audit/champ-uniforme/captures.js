// Captures avant / après de l'audit « champ-uniforme » (voir docs/outils/audit/captures.js)
const { pause, reponses, tout, bloc, serie, exo } = require('../../outils/audit/scenes.js');
const clic = (p, s) => p.evaluate(x => document.querySelector(x).click(), s);
const reg = (p, k, v) => p.evaluate(([a, b]) => { const i = document.querySelector(`[data-r="${a}"]`); i.value = b; i.dispatchEvent(new Event('input')); }, [k, v]);
const sim = p => p.locator('.cu-sim').first();
module.exports = [
  { n: '01', page: 'modules/module_4d_cours.html', faire: async p => { await tout(p); return bloc(p, '.crs-atoi, .ph-question, .cours-atoi', /t.*S/); } },
  { n: '02', page: 'modules/module_6.html', faire: async p => exo(p, '4', { n: 2 }) },
  { n: '03', page: 'modules/module_3d_cours.html', faire: async p => { await tout(p, false); return p.locator('.cours-exemple').nth(1); } },
  { n: '04', page: 'modules/module_2_questions.html', l: 600, faire: async p => {
    // première question : une mauvaise réponse
    await p.locator('[data-a="go"]').click(); await pause(p, 420);
    const b = await p.evaluate(() => CU.partieEnCours.bonne);
    for (const o of await p.locator('.ph-question button').all()) { const t = await o.evaluate(e => [e.dataset.id || e.dataset.o || e.dataset.v || '', e.textContent]); if (!/réponse/i.test(t[1]) && t[0] !== b) { await o.click(); break; } }
    return p.locator('.ph-question');
  } },
  { n: '05', page: 'modules/module_5a_cours.html', faire: async p => { await tout(p); return p.locator('.cours-bloc, .crs-bloc, .er-card').filter({ hasText: 'À retenir' }).last(); } },
  { n: '06', page: 'modules/module_4_questions.html', l: 600, faire: async p => serie(p, /[Vv]aleur (de l.|du champ)/) },
  { n: '07', page: 'modules/module_3_simulation.html', l: 1100, h: 760, faire: async p => { await reg(p, 'al', 90); for (let i = 0; i < 9; i++) await clic(p, '[data-a="pas"]'); return sim(p); } },
  { n: '08', page: 'modules/module_4_simulation.html', l: 1100, h: 760, faire: async p => { await p.click('[data-o="defis"]'); await p.click('[data-p="3"]'); await p.click('[data-go]'); await p.fill('.cu-masse input', '0,0091'); await clic(p, '[data-a="okM"]'); return sim(p); } },
  { n: '09', page: 'modules/module_3_simulation.html', l: 1100, h: 760, faire: async p => { await p.click('[data-o="defis"]'); await p.click('[data-p="2"]'); const g = p.locator('[data-go]'); if (await g.count()) await g.click(); for (let i = 0; i < 9; i++) await clic(p, '[data-a="pas"]'); await p.click('[data-o="defis"]'); return sim(p); } },
  { n: '10', page: 'modules/module_5_simulation.html', l: 1100, h: 760, faire: async p => { await clic(p, '[data-part="e"]'); await clic(p, '[data-pol="−"]'); for (let i = 0; i < 12; i++) await clic(p, '[data-a="pas"]'); return sim(p); } },
  { n: '11', page: 'modules/module_4d_cours.html', faire: async p => { await tout(p, false); return p.locator('.cours-exemple').nth(1); } },
  { n: '12', page: 'modules/module_3_questions.html', l: 600, faire: async (p, v) => (v === 'avant' ? null : serie(p, /mur/)) },
  { n: '13', page: 'modules/module_5_questions.html', l: 600, faire: async p => serie(p, /Applications|Oscilloscope|Louvre|Radioth|tube cath|CERN/) },
  { n: '14', page: 'modules/module_3_questions.html', l: 600, faire: async p => serie(p, null, { fin: true }) },
  { n: '15', page: 'modules/module_6.html', l: 600, faire: async (p, v) => { await exo(p, '5', { n: 2 }); await p.reload(); await pause(p, 200); await p.locator('.ph-ex-carte[data-id="5"]').click(); await pause(p, 400); return p.locator('#app'); } },
  { n: '16', page: 'modules/module_6.html', l: 600, faire: async p => { await exo(p, '13'); return p.locator('.ph-contexte'); } },
  { n: '17', page: 'modules/module_1_cours.html', faire: async p => {
    for (let r = 0; r < 12; r++) { if (r) await p.reload(); await tout(p); const b = await bloc(p, '.ph-solution, .crs-atoi-q, .ph-partie', /=\s1?t2\s\+\sC/); if (b) return b; }
    return null;
  } },
  { n: '19', page: 'modules/module_5b_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('.cu-appli').first(); } },
];
