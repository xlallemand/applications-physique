const M = 'modules/module_';
// première question de la série, puis « Afficher la réponse » (nouvelle version seulement)
const debut = async (p, v) => { await p.locator(v === 'avant' ? 'button:visible' : '[data-a="go"]').first().click(); await p.waitForTimeout(500); };
module.exports = [
  { n: '01', page: M + '5.html', l: 600, h: 844, faire: async (p, v) => { if (v === 'avant') return null; await debut(p, v); return p.locator('.ph-question'); } },
  { n: '03', page: M + '2.html', l: 600, h: 844, faire: async (p, v) => { if (v === 'avant') return null; await debut(p, v); await p.locator('.ph-partie-aide button').click(); await p.waitForTimeout(500); return p.locator('.ph-question'); } },
  { n: '05', page: M + '6.html', l: 600, h: 844, faire: async (p, v) => { if (v === 'avant') return null; await debut(p, v);
      // une question à proportionnalité inverse, méthode au choix
      for (let i = 0; i < 9 && !await p.evaluate(() => PT.questionEnCours.methodes && PT.questionEnCours.S.inverse); i++) {
        const m = p.locator('.pt-methodes button'); if (await m.count()) await m.first().click();
        for (let k = 0; k < 3; k++) { await p.locator('.ph-partie-aide button').first().click(); const s = p.locator('.ph-partie-suite button'); if (await s.count()) await s.click(); else break; }
        await p.waitForTimeout(500); await p.locator('[data-a="suite"] button').click(); await p.waitForTimeout(450);
      }
      await p.locator('.pt-methodes button').first().click(); await p.waitForTimeout(500); return p.locator('.ph-question'); } },
  { n: '07', page: 'modules/fiche_2.html', l: 600, h: 844, faire: async p => p.locator('.er-page') },
];
