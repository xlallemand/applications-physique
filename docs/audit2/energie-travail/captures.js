// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
// question voulue : la série est parcourue dans la page jusqu'au bon tirage, puis on tape la réponse bien arrondie
const cherche = async () => {
  const pause = ms => new Promise(r => setTimeout(r, ms)), voulue = () => { const q = window.ET.partieEnCours; if (!q || !/cinétique/.test((q.q || '') + (q.label || ''))) return null; const x = q.valeur; return q.type === 'sci' && Math.abs(+x.toPrecision(2) - x) / x > .031 ? x.toExponential(1).replace('.', ',').split('e+') : null; };
  const bout = re => [...document.querySelectorAll('button')].find(b => re.test(b.textContent.trim()) && b.offsetParent && !b.disabled);
  const go = document.querySelector('[data-niv]') || document.querySelector('[data-a="go"]');
  if (go) { go.click(); await pause(20); }
  for (let q = 0; q < 14; q++) {
    for (let k = 0; k < 12; k++) {
      const v = voulue(); if (v) return v;
      const b = bout(/^Afficher la réponse/); if (!b) break;
      b.click(); await pause(5);
    }
    const s = [...document.querySelectorAll('button')].find(b => /^Question suivante/.test(b.textContent)); if (!s) return null;
    s.disabled = false;                          // le bouton attend 450 ms
    s.click(); await pause(10);
  }
};
module.exports = [{ n: '01', page: 'modules/module_2_questions.html', l: 560, h: 900, faire: async p => {
  for (let essai = 0; essai < 40; essai++) {
    if (essai) await p.reload();
    const v = await p.evaluate(cherche);
    if (!v) continue;
    const partie = p.locator('.ph-partie').nth(await p.locator('.ph-partie').count() - 1), ch = partie.locator('input');
    for (let i = 0; i < v.length; i++) await ch.nth(i).fill(v[i]);
    await partie.locator('button', { hasText: /^Valider/ }).click(); await p.waitForTimeout(200);
    return partie;
  }
} }, { n: '02', page: 'modules/module_2c_cours.html', l: 560, h: 900, faire: async p => {
  await p.getByRole('button', { name: 'Afficher tout le cours' }).first().click(); await p.waitForTimeout(300);
  return p.locator('.et-sch', { hasText: 'α = 180°' }).first(); } }];
