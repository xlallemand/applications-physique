// capture « après » de la proposition appliquée (voir docs/outils/audit/captures.js)
module.exports = [
  { n: '03', page: 'modules/seance.html#comp=AD1', l: 390, h: 844, faire: async p => { await p.waitForTimeout(500);
    const b = p.locator('button:has-text("Commencer"), button:has-text("C’est parti")').first(); if (await b.count()) await b.click();
    await p.waitForTimeout(500); await p.evaluate(() => scrollTo(0, document.querySelector('.pm-entete-q').getBoundingClientRect().top + scrollY - 66)); await p.waitForTimeout(200); return p; } },
];
