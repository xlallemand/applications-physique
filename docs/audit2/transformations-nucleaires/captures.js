// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
const tout = async p => { await p.getByRole('button', { name: 'Afficher tout le cours' }).first().click(); await p.waitForTimeout(300); };
module.exports = [{ n: '02', page: 'modules/module_1a_cours.html', l: 390, h: 844, faire: async p => {
  await tout(p); const s = p.locator('.cours-bloc', { hasText: 'constitué de nucléons' }).first(); return s; } }];
