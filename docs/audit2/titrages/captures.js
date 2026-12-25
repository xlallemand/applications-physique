// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
const tout = async p => { await p.getByRole('button', { name: 'Afficher tout le cours' }).first().click(); await p.waitForTimeout(300); };
module.exports = [{ n: '03', page: 'modules/module_1a_cours.html', l: 390, h: 844, faire: async p => {
  await tout(p); const i = p.locator('.ti-esp-i:visible').first(); await i.click(); await p.waitForTimeout(200);
return i.locator('xpath=ancestor::*[contains(@class,"crs-partie") or contains(@class,"crs-item") or contains(@class,"crs-atoi")][1]'); } }];
