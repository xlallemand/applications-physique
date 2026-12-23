const h = 844, l = 390;
module.exports = [
  // énoncé avec le verre comme premier milieu, et loi sur téléphone
  { n: '03', page: 'modules/module_4_questions.html', l, h, faire: async (p, v) => {
      await p.evaluate(() => { let q; do { q = RF.GROUPES_SERIE.loi(); } while (!/passe (de le|du) verre/.test(q.enonce)); const z = document.querySelector('.er-page'); z.innerHTML = `<div class="er-card">${q.enonce}<div class="zq"></div></div>`; RF.question(z.querySelector('.zq'), { parties: q.parties }, { fin() {} }, 'serie'); });
      await p.waitForTimeout(400); return p.locator('.er-card'); } },
  { n: '04', page: 'modules/module_3c_manip.html', l: 600, h, faire: async (p, v) => { if (v === 'avant') return null;
      await p.evaluate(() => RF.utiliserEnCours.choisir('specialite')); for (let i = 0; i < 4; i++) { await p.locator('.rf-b-passer').click(); await p.waitForTimeout(200); }
      await p.waitForTimeout(400); return p.locator('.rf-totale'); } },
];
