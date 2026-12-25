// Captures avant / après de l'audit « gaz-parfait » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
const chauffer = async p => { for (let k = 0; k < 4; k++) { const r = await p.locator('[data-act="theta"][data-sens="1"]').boundingBox(); await p.mouse.move(r.x + 12, r.y + 12); await p.mouse.down(); await pause(p, 250); await p.mouse.up(); } await pause(p, 200); };
module.exports = [
  { n: '01', page: 'index.html', l: 1280, faire: async p => { await pause(p, 400); return p.locator('.gp-scene').first(); } },
  { n: '02', page: 'index.html', l: 390, faire: async p => { await pause(p, 400); await p.click('[data-o="graphe"]'); await pause(p, 250); await chauffer(p); return p.locator('.gp-sim').first(); } },
  { n: '03', page: 'index.html', l: 390, faire: async p => { await pause(p, 400); return p.locator('.gp-fig').first(); } },
];
