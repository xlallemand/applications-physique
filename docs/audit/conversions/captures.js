// captures « après » des propositions appliquées (voir docs/outils/audit/captures.js)
// mauvaise réponse (conversion à l'envers) à une question donnée du niveau 3
const faux = async (p, code) => {
  await p.waitForTimeout(500); await p.evaluate(code);
  const v = await p.evaluate(() => { const q = exM.qs[0]; return [String(q.coeff).replace('.', ','), String(q.powIn - (q.from.exp - q.to.exp))]; });
  await p.fill('#inp-coeff', v[0]); await p.fill('#inp-exp', v[1]); await p.click('#verify-btn'); await p.waitForTimeout(500);
  return p.locator('#ex-container .callout-danger');
};
const Q = `exM.qs[0] = { coeff: 4.5, powIn: 3, from: pfx('m'), to: pfx(''), unit: 'A' }; renderEx();`;
module.exports = [
  { n: '01', page: 'index.html#niveau-3', l: 600, faire: p => faux(p, Q) },
  { n: '05', page: 'index.html#ex-sq', l: 600, faire: async p => { await p.waitForTimeout(500);
    await p.evaluate(`exSq.qs[0] = exSq.qs.find(q => q.type === 'vol' && q.toUnit === 'mL') || Object.assign(genQSqVol(), {}); let q; do { q = genQSqVol(); } while (q.toUnit !== 'mL' || q.fromUnit !== 'm³'); q.coeff = 2.4; if (q.ansCoeff) { q.ansCoeff = 2.4; } exSq.qs[0] = q; renderExSq();`);
    await p.fill('#sq-coeff', '2,4'); await p.fill('#sq-exp', '6'); await p.click('#sq-verify-btn'); await p.waitForTimeout(500); return p.locator('#exsq-container .callout-success'); } },
  { n: '08', page: 'index.html#astuces', l: 700, faire: async p => { await p.waitForTimeout(500); return p.locator('#screen-2 .cours-bloc').nth(2); } },
];
