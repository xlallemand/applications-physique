// Captures avant / après du second audit (voir docs/outils/audit/captures.js)
'use strict';
module.exports = [{ n: '01', page: 'modules/module_5.html', l: 390, h: 844, faire: async p => {
  const n = await p.locator('.ph-ex-carte').count();
  for (let i = 0; i < n; i++) {
    if (i) { await p.reload(); await p.waitForTimeout(150); }
    await p.locator('.ph-ex-carte').nth(i).click(); await p.waitForTimeout(100);
    for (let k = 0; k < 12; k++) {
      const s = p.locator('svg').filter({ hasText: 'acétanilide' });
      if (await s.count()) return s.first();
      const b = p.locator('button:visible', { hasText: /^Voir la correction/ });
      if (!await b.count()) break;
      await b.first().click(); await p.waitForTimeout(60);
    }
  }
} }];
