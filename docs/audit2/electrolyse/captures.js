// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
module.exports = [{ n: '01', page: 'modules/module_5.html', l: 560, h: 900, faire: async p => {
  await p.locator('.ph-ex-carte').nth(1).click(); await p.waitForTimeout(150);
  // exercice 2 : on va jusqu'au schéma, puis on affiche sa correction
  for (let k = 0; k < 8 && !await p.locator('.ely-schema-svg').count(); k++) { await p.locator('button:visible', { hasText: /^Voir la correction/ }).first().click(); await p.waitForTimeout(80); }
  const svg = p.locator('.ely-schema-svg').first(), partie = p.locator('.ph-partie').filter({ has: svg });
  await partie.locator('button', { hasText: /^Voir la correction/ }).click(); await p.waitForTimeout(150);
  return svg;
} }];
