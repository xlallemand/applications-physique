// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
module.exports = [{ n: '01', page: 'modules/module_7.html', l: 560, h: 900, faire: async p => {
  await p.locator('.ph-ex-carte').nth(5).click(); await p.waitForTimeout(150);
  // exercice 6 : on affiche les corrections jusqu'à la question « Équation de la réaction »
  const derniere = () => p.locator('.ph-partie').last();
  for (let k = 0; k < 8 && !/^Équation de la réaction/.test((await derniere().innerText()).trim()); k++) { await derniere().locator('button', { hasText: /^Voir la correction/ }).click(); await p.waitForTimeout(200); }
  const choix = derniere().locator('button').first();
  await choix.click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(200);
  // la question et ce qui suit (bilan affiché trop tôt dans la version d'origine)
  await derniere().evaluate(d => { [...d.parentNode.children].forEach(x => { if (x.matches('.ph-partie') && x !== d) x.style.display = 'none'; }); });
  return derniere().locator('xpath=ancestor::*[contains(@class, "ph-question") or contains(@class, "carte") or self::section or self::main][1]');
} }];
