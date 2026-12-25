// Captures avant / après de l'audit « audiogramme » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
// test passé en entier : appui 2 dB au-dessus du seuil habituel pour chaque son (environ 30 s)
const S0 = [45, 26, 14, 7, 2, 0, -3, 11];
const test = async p => {
  await p.click('#reg-jouer'); await pause(p, 150); await p.click('#reg-ok'); await p.click('#au-demarrer');
  for (let i = 0; i < 8; i++) {
    await p.waitForFunction(([n, s]) => document.getElementById('au-avance').textContent.startsWith('Son ' + n) && parseFloat(document.getElementById('au-L').textContent.replace('−', '-')) >= s, [i + 1, S0[i]], { timeout: 20000 });
    await p.locator('#au-entends').dispatchEvent('pointerdown', { button: 0 });
    await pause(p, 900);
  }
  await pause(p, 2400);
};
module.exports = [
  { n: '01', page: 'index.html', l: 390, faire: async p => { await test(p); return p.locator('.er-page'); } },
  { n: '03', page: 'index.html', l: 390, faire: async p => { await pause(p, 200); return p.locator('.callout-accent').first(); } },
];
