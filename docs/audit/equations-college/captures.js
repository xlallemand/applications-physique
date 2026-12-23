// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const page = 'modules/seance.html#comp=DE1', l = 390, h = 844;
const debut = async p => { await p.waitForTimeout(400); await p.click('text=Commencer'); await p.waitForTimeout(400); };
module.exports = [
  { n: '01', page, l, h, faire: async p => { await debut(p); await p.click('text=Rappel'); await p.waitForTimeout(900); } },
  { n: '02', page, l, h, faire: async p => { await debut(p); await p.click('text=Afficher la solution'); await p.waitForTimeout(700); return p.locator('.eq-q'); } },
  { n: '03', page, l, h, faire: async p => { await p.waitForTimeout(400); return p.locator('#zone .er-card').first(); } },
];
