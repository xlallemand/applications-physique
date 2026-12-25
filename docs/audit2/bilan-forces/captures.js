// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
module.exports = [{ n: '02', page: 'modules/module_2_cours.html', l: 560, h: 900, faire: async p => {
  // tout le cours affiché ; la boule et le bâton frotté : les trois objets à distance, puis tous les objets de contact
  await p.getByRole('button', { name: 'Afficher tout le cours' }).first().click(); await p.waitForTimeout(300);
  await p.evaluate(async () => {
    const V = [...document.querySelectorAll('button')].filter(e => e.getClientRects().length), t = x => x.textContent.trim(), i = V.findIndex((x, k) => /^La Terre/.test(t(x)) && V.slice(0, k).some(y => /^La Terre/.test(t(y))));
    for (let k = i; k < i + 3; k++) V[k].click();
    let j = i + 3; while (!/^Afficher la réponse/.test(t(V[j]))) j++;
    for (let k = j + 1; k < V.length && !/^Valider/.test(t(V[k])); k++) { V[k].click(); V[k].dataset.vu = 1; }
  }); await p.waitForTimeout(200);
  return p.locator('[data-vu]').first().locator('xpath=ancestor::*[.//*[contains(@class,"bf-do")]][1]'); } }];
