// Captures avant / après de l'audit « satellites-planetes » (voir docs/outils/audit/captures.js)
const { pause, reponses, tout, bloc, serie, exo } = require('../../outils/audit/scenes.js');
const sim = p => p.locator('.sp-sim').first();
const Q = 'modules/module_1_questions.html', Q2 = 'modules/module_2_questions.html', EX = 'modules/module_3.html';
module.exports = [
  // mauvais choix cliqué dans l'exercice 8
  { n: '01', page: EX, l: 600, faire: async p => { await exo(p, '8'); await p.locator('.ph-partie button', { hasText: /au centre de l.ellipse/ }).first().click(); await pause(p, 400); return p.locator('.ph-partie').first(); } },
  { n: '03', page: Q, l: 600, faire: async (p, v) => serie(p, v === 'avant' ? /Satellite géostationnaire/i : /Référentiel et bilan/i) },
  { n: '04', page: EX, l: 600, faire: async (p, v) => (v === 'avant' ? null : exo(p, 'D', { n: 0 })) },
  { n: '05', page: 'modules/module_2c_cours.html', faire: async p => { await tout(p, false); return bloc(p, '.cours-exemple', /35\s900\skm/); } },
  { n: '06', page: Q2, l: 600, faire: async p => serie(p, null, { fin: true }) },
  { n: '07', page: EX, l: 600, faire: async p => { await exo(p, '2', { n: 4 }); await p.reload(); await pause(p, 200); await p.locator('.ph-ex-carte[data-id="2"]').click(); await pause(p, 400); return p.locator('#app'); } },
  { n: '08', page: 'modules/module_2_simulation.html', l: 1100, h: 760, faire: async (p, v) => { await p.click('[data-o="per"]'); await p.click('[data-a="tout"]'); await p.click('[data-a="modele"]'); if (v !== 'avant') await p.click('[data-a="zoom"]'); await pause(p, 300); return sim(p); } },
  { n: '09', page: 'modules/module_2b_cours.html', faire: async (p, v) => { if (v === 'avant') return null; await tout(p, false); return bloc(p, '.cours-bloc', /programme Python/); } },
  { n: '10', page: Q2, l: 600, faire: async p => {
    // première question de la série, relancée jusqu'à tomber sur Saturne
    for (let i = 0; i < 40; i++) { await p.reload(); await p.locator('[data-a="go"]').click(); if (/Saturne/.test(await p.locator('.ph-question').innerText())) break; }
    await reponses(p, 1); await pause(p, 300); return p.locator('.ph-question'); } },
  { n: '11', page: 'modules/module_1_simulation.html', l: 1100, h: 760, faire: async (p, v) => {
    // altitude géostationnaire, référentiel terrestre, puis bouton « Essayer » du défi 5 (après : l'élève incline lui-même l'orbite)
    await p.locator('[data-a="hR"]').evaluate(e => { e.value = Math.round(e.max * Math.log(35900 / 200) / Math.log(400000 / 200)); e.dispatchEvent(new Event('input', { bubbles: true })); });
    await p.click('[data-o="defis"]'); await p.click('[data-p="4"]'); await p.click('[data-go]'); await pause(p, 200);
    if (v !== 'avant') { await p.click('[data-a="orb"] [data-k="incl"]'); await pause(p, 300); }
    await p.click('[data-o="defis"]'); if (v !== 'avant') await p.click('[data-p="4"]'); await pause(p, 300);
    return sim(p); } },
  { n: '13', page: 'modules/module_2a_cours.html', l: 390, faire: async p => { await tout(p, false); return p.locator('svg.sp-figure').first(); } },
  { n: '14', page: 'modules/module_1a_cours.html', faire: async p => { await tout(p, false); return p.locator('.cours-exemple').filter({ hasText: /ISS/ }).last(); } },
];
