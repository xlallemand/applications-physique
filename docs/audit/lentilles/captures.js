module.exports = [
  // 01 : ce que l'élève voit à l'ouverture du banc
  { n: '01', page: 'modules/module_2_simulation.html', l: 1280, h: 800, faire: async p => { await p.waitForTimeout(900); return p; } },
  // 02 : l'accueil (avant : que des entraînements)
  { n: '02', page: 'index.html', l: 800, faire: async p => { const b = p.locator('.som-accueil button').first(); if (await b.count()) await b.click(); await p.waitForTimeout(400); return p.locator('#accueil'); } },
  { n: '04', page: 'modules/module_2_simulation.html', l: 390, h: 844, faire: async p => p.locator('.lt-banc-cadre') },
];
