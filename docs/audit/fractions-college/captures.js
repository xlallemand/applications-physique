// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
const debut = async (p, aide) => { await p.waitForTimeout(500); await p.click('text=Commencer'); await p.waitForTimeout(500); if (aide) { await p.click('.fra-aides >> text=' + aide); await p.waitForTimeout(700); } return p; };
const l = 390, h = 844;
module.exports = [
  { n: '02', page: 'modules/seance.html#comp=AS2', l, h, faire: p => debut(p, 'Rappel') },
  { n: '03', page: 'modules/seance.html#comp=MD5', l, h, faire: (p, v) => v === 'avant' ? null : debut(p) },
  { n: '04', page: 'modules/seance.html#comp=MD2', l, h, faire: p => debut(p) },
];
