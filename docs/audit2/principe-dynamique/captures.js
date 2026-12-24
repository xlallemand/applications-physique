// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
const exo = async (p, t) => { await p.locator('.ph-ex-carte', { hasText: t }).first().click(); await p.waitForTimeout(300); };
module.exports = [{ n: '02', page: 'modules/module_5.html', l: 640, h: 900, faire: async p => {
  await exo(p, 'Exercice 10 p. 86'); return p.locator('.som-fiche-figs').first(); } }];
