// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
const tout = async p => { await p.getByRole('button', { name: 'Afficher tout le cours' }).first().click(); await p.waitForTimeout(300); };
const exo = async (p, t) => { await p.locator('.ph-ex-carte', { hasText: t }).first().click(); await p.waitForTimeout(300); };
module.exports = [
  { n: '01', page: 'modules/module_1a_cours.html', l: 640, h: 900, faire: async p => { await tout(p); return p.locator('svg', { hasText: 'signal en M' }).first(); } },
  { n: '02', page: 'modules/module_4.html', l: 640, h: 900, faire: async p => { await exo(p, 'Résolution de problème'); return p.locator('svg', { hasText: 'axe principal' }).first(); } }];
