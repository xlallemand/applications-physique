module.exports = [
  // 01 : la solution d'une question (avant : « Passer » seulement)
  { n: '01', page: 'modules/module_2.html', l: 900, faire: async p => { await p.click('text=Commencer'); const b = p.locator('.lg-voir-solution'); if (await b.count()) { await b.click(); await p.waitForTimeout(700); } return p.locator('[data-a="q"]'); } },
  // 02 : axe qui ne part pas de zéro, dans le cours
  { n: '02', page: 'modules/module_1.html', l: 700, faire: async p => { const d = p.locator('text=Afficher tout le cours').first(); if (await d.count()) await d.click(); await p.waitForTimeout(500); return p.locator('.cours-bloc').last(); } },
  { n: '05', page: 'modules/fiche_1.html', l: 390, h: 844, faire: async p => p.locator('.som-fiche > section').nth(1) },
];
