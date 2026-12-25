// Captures avant / après de l'audit « pile » (voir docs/outils/audit/captures.js)
const { pause } = require('../../outils/audit/scenes.js');
module.exports = [
  { n: '01', page: 'modules/module_1_pile.html', l: 390, faire: async (p, v) => {
    // étiquettes posées jusqu'à avoir au moins deux erreurs et une case vide (tirage différent à chaque rechargement)
    for (let k = 0; k < 25; k++) {
      await pause(p, 300);
      for (const [i, z] of [['d-plus', 'pol-l'], ['d-minus', 'pol-r'], ['d-i', 'electrons'], ['d-e', 'current'], ['d-cat', 'pont-left'], ['d-an', 'pont-right']]) {
        const a = p.locator(`.drag-item[data-id="${i}"]:not(.used)`), c = p.locator(`[id$="dz-${z}"]:not(.given)`);
        if (await a.count() && await c.count()) { await a.first().click(); await c.first().click(); }
      }
      await p.click('[data-act="checkSchema"]');
      const h = p.locator('[id$="-hints-schema"]'), t = await h.innerText();
      if (v === 'avant' ? /polarit|Bornes/i.test(t) : /corriger[\s\S]*(\n[\s\S]*){2}compléter/.test(t) && /borne/i.test(t.split('compléter')[0])) return h;
      await p.reload();
    }
  } },
  { n: '02', page: 'modules/module_1_pile.html', l: 390, faire: async p => { await pause(p, 300); await p.click('[data-act="showAnswer"]'); await pause(p, 600); await p.click('[data-act="nextQ"]'); await pause(p, 400); await p.evaluate(() => document.querySelectorAll('.pile-bloc').forEach((b, i) => { if (i) b.style.display = 'none'; })); return p.locator('.pile-app'); } },
  { n: '03', page: 'modules/fiche_1.html', l: 390, faire: async p => { await pause(p, 300); return p.locator('.ox-figure:visible').first(); } },
];
