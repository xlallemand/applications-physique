// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const page = 'index.html', l = 1100, h = 760;
const onglet = async (p, k, o) => { await p.waitForTimeout(400); await p.click(`[data-sit="${k}"]`); await p.click(`[data-o="${o}"]`); };
module.exports = [
  { n: '01', page, l, h, faire: async p => { await onglet(p, 0, 'bilan'); return p.locator('.dil-sim'); } },
  { n: '05', page, l, h, faire: async p => { await onglet(p, 4, 'materiel');
    for (let i = 0; i < 2; i++) { for (const m of ['pipette-10', 'fiole-50']) { const b = p.locator(`[data-m="${m}"]`); if (await b.getAttribute('aria-pressed') === 'false') await b.click(); } await p.locator('[data-a="valMat"]').click(); }
    return p.locator('.dil-sim'); } },
];
