// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
const exo = async (p, t) => { await p.locator('.ph-ex-carte', { hasText: t }).first().click(); await p.waitForTimeout(300); };
module.exports = [{ n: '01', page: 'modules/module_5.html', l: 700, h: 900, faire: async p => {
  await exo(p, 'talkie');
  for (let k = 0; k < 8 && !await p.locator('svg', { hasText: 'Temps (en ms)' }).count(); k++) { await p.locator('button:visible', { hasText: /^Voir la correction/ }).first().click(); await p.waitForTimeout(80); }
  const s = p.locator('svg', { hasText: 'Temps (en ms)' }).first(); await s.scrollIntoViewIfNeeded(); return s; } }];
