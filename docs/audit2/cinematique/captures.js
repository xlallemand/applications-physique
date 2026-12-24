// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
const tout = async p => { await p.getByRole('button', { name: 'Afficher tout le cours' }).first().click(); await p.waitForTimeout(300); };
module.exports = [{ n: '01', page: 'modules/module_1_cours.html', l: 560, h: 900, faire: async p => {
  await tout(p); return p.locator('svg', { hasText: 'départ' }).first(); } }];
