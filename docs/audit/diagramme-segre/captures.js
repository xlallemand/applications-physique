// Captures avant / après de l'audit « diagramme-segre » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
const defi = async (p, k) => { await p.click('[data-o="defis"]'); await p.click(`[data-p="${k}"]`); await pause(p, 200); };
module.exports = [
  { n: '01', page: 'index.html', l: 390, faire: async p => { await pause(p, 400); for (let i = 0; i < 2; i++) await p.click('[data-d="b"]'); for (let i = 0; i < 3; i++) await p.click('[data-d="g"]'); await pause(p, 200); return p.locator('.tn-sim-scene').first(); } },
  { n: '02', page: 'index.html', l: 390, faire: async p => { await pause(p, 400); await p.click('[data-o="reglages"]'); await p.locator('[data-s="reglages"] .tn-note').scrollIntoViewIfNeeded(); return p.locator('.tn-sim-panneau').first(); } },
  { n: '03', page: 'index.html', l: 390, faire: async p => { await pause(p, 400); await defi(p, 2); await p.click('[data-go]'); await p.click('.tn-segre-act [data-a="des"]'); await pause(p, 1000); return p.locator('.tn-sim-corps').first(); } },
  { n: '05', page: 'index.html', l: 390, faire: async p => { await pause(p, 400); await p.evaluate(() => { let i = 0; Math.random = () => [.1, .4, .1, .3][i++ % 4]; }); await defi(p, 6); return p.locator('.tn-sim-panneau').first(); } },
];
