// Gestes communs pour docs/audit/DOSSIER/captures.js (voir captures.js) :
//   const { tout, serie, exo, bloc, reponses } = require('../../outils/audit/scenes.js');
'use strict';
const pause = (p, t) => p.waitForTimeout(t || 60);

// affiche toutes les réponses des questions visibles (max : nombre de réponses à afficher)
async function reponses(p, max = 80) {
  for (let k = 0; k < max; k++) {
    const a = p.locator('.ph-partie-aide button:visible, button:text-is("Afficher la réponse"):visible').first();
    if (!await a.count()) return;
    await a.evaluate(e => e.click());
    await pause(p, 30);
  }
}
// cours : tout afficher, réponses comprises (rep = false : sans les réponses)
async function tout(p, rep = true) {
  const t = p.locator('button:has-text("Afficher tout le cours")').first();
  if (await t.count()) { await t.click(); await pause(p, 400); }
  if (rep) await reponses(p);
}
// plus petit élément « sel » dont le texte correspond à motif
async function bloc(p, sel, motif) {
  const l = p.locator(sel).filter({ hasText: motif });
  return await l.count() ? l.last() : null;
}
// série : avance jusqu'à une question dont le texte correspond à motif (réponses affichées) ; fin = true : jusqu'à l'écran de fin ;
// faux = /texte/ : le choix correspondant est cliqué au lieu d'afficher la réponse ; brut = true : question laissée sans réponse
async function serie(p, motif, { fin = false, essais = 6, faux = null, brut = false } = {}) {
  for (let r = 0; r < essais; r++) {
    if (r) await p.reload();
    await p.locator('[data-a="go"], [data-niv]').first().click();
    for (let q = 0; q < 12; q++) {
      await pause(p);
      const c = p.locator('.ph-question');
      if ((faux || brut) && await c.count() && motif.test(await c.innerText())) {
        if (brut) return c;
        const b = c.locator('.ph-choix button').filter({ hasText: faux }).first();
        if (await b.count()) { await b.click(); await pause(p, 300); return c; }
      }
      await reponses(p);
      if (!await c.count()) break;                              // écran de fin : série suivante
      if (!fin && !faux && !brut && motif.test(await c.innerText())) return c;
      const s = p.locator('[data-a="suite"] button');
      if (!await s.count()) break;
      await pause(p, 420);
      await s.click();
    }
    if (fin) { await pause(p, 300); return p.locator('.er-card').first(); }
  }
  return null;
}
// exercice d'une feuille : ouvre l'exercice (sous : rang de la partie, s'il est découpé), affiche n corrections
async function exo(p, id, { sous = null, n = 0 } = {}) {
  await p.locator(`.ph-ex-carte[data-id="${id}"]`).click();
  await pause(p, 420);
  if (sous != null && await p.locator('[data-s]').count()) { await p.locator('[data-s]').nth(sous).click(); await pause(p, 420); }
  await reponses(p, n);
  await pause(p, 200);
  return p.locator('.ph-question');
}
// exercice commencé (n réponses affichées) puis page rechargée : la reprise proposée
async function reprise(p, id, n = 2) {
  await exo(p, id, { n });
  await p.reload(); await pause(p, 300);
  await p.locator(`.ph-ex-carte[data-id="${id}"]`).click(); await pause(p, 500);
  return p.locator('.er-page');
}
// question en cours (série, exercice ou « À toi » du cours) dont le texte correspond à motif : réponse tapée puis validée
async function repondre(p, motif, ...valeurs) {
  const l = p.locator('.ph-partie:visible, .crs-partie:visible').filter({ hasText: motif }), q = l.last();
  for (let k = 0; k < 30 && !await l.count(); k++) { await reponses(p, 1); await pause(p, 420); }   // questions précédentes : réponse affichée
  for (let k = 0; k < valeurs.length; k++) await q.locator('input').nth(k).fill(valeurs[k]);
  await q.locator('button:has-text("Valider")').click();
  await pause(p, 400);
  return q;
}
// exercice ou cours : mauvais choix (texte correspondant à faux) à la question dont le texte correspond à motif
async function choisir(p, motif, faux) {
  const l = p.locator('.ph-partie:visible, .crs-partie:visible').filter({ hasText: motif }), q = l.last();
  for (let k = 0; k < 30 && !await l.count(); k++) { await reponses(p, 1); await pause(p, 420); }
  await q.locator('button').filter({ hasText: faux }).first().click();
  await pause(p, 400);
  return q;
}
module.exports = { pause, reponses, tout, bloc, serie, exo, reprise, repondre, choisir };
