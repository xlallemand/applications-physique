// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const l = 390, h = 820;
module.exports = [
  { n: '01', page: 'modules/module_5.html', l, h, faire: async p => { await p.waitForTimeout(300); await p.evaluate('startModule4Graded()'); await p.waitForTimeout(200); await p.click('text=/Afficher la solution|Abandonner/');
    while (await p.locator('[data-eps]').count()) await p.click('[data-eps]'); await p.waitForTimeout(700); return p; } },
  { n: '03', page: 'modules/module_7.html', l, h, faire: async p => { await p.waitForTimeout(300); await p.evaluate('startModule7Graded(); m7Idx = 9; renderModule7Question()'); await p.waitForTimeout(400); return p.locator('.ep-cadre'); } },
];
