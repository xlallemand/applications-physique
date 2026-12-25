// affiche une question précise de la nouvelle version (moteur series.js) : tirage remplacé par faire()
const poser = (p, num, q) => p.evaluate(([num, q]) => { const s = P10.SERIES[num]; P10.SERIES[num] = () => [eval(q), ...s().slice(1)]; showTraining(num); P10.SERIES[num] = s; }, [num, q]);
const Qst = '.ph-question', page = 'index.html', l = 600, h = 844;
module.exports = [
  { n: '01', page, l, h, faire: async (p, v) => { if (v === 'avant') return null; await poser(p, 1, 'P10.Q.extreme()'); await p.waitForTimeout(400); return p.locator(Qst); } },
  { n: '04', page, l, h, faire: async (p, v) => { if (v === 'avant') return null; await poser(p, 3, 'P10.Q.ordreCalcul()'); await p.waitForTimeout(400);
      const e = p.locator('.p10-source .p10-et'); await e.first().click(); await e.first().click(); return p.locator(Qst); } },
  { n: '05', page, l, h, faire: async (p, v) => {
      if (v === 'avant') { await p.evaluate(() => { showTraining(3); questions[0] = { type: 'input_exp', question: 'Calcule : 10<sup>2</sup> × 10<sup>3</sup> = 10<sup>?</sup>', answer: 5, explanation: '10<sup>2</sup> × 10<sup>3</sup> = 10<sup>2+3</sup> = 10<sup>5</sup><br>On additionne les exposants.' }; showQuestion(); document.getElementById('userAnswer').value = '6'; submitAnswer(); }); await p.waitForTimeout(400); return p.locator('#moduleContainer'); }
      await poser(p, 3, 'P10.Q.produit(2, 3)'); await p.waitForTimeout(400); await p.locator('.crs-champ').fill('6'); await p.locator('.crs-champ').press('Enter'); await p.waitForTimeout(400); return p.locator(Qst); } },
  { n: '06', page, l, h, faire: async (p, v) => { if (v === 'avant') return null; await poser(p, 4, 'P10.Q.produitSci(true)'); await p.waitForTimeout(400); await p.locator('.ph-partie-aide button').click(); await p.waitForTimeout(600); return p.locator(Qst); } },
];
