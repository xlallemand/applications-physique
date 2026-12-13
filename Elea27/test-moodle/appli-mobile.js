// Test local : application mobile (Équations en physique) dans UNE activité SCORM, élève neuf (jamais ouvert l'activité).
// Visite guidée (sans sauvegarde), pastilles, plein écran dans le lecteur Moodle, séance jouée (solutions affichées),
// suivi complété par le stockage du lanceur, « Quitter l'activité », retour : tout est retrouvé ;
// puis rapport « Objectifs » vu par l'enseignant « prof » (Prof1234!).
// Lancement : NODE_PATH=$(npm root -g) node appli-mobile.js <cm de l'activité> <dossier captures> [identifiant] [mot de passe]
//   (par défaut l'élève « eleve », Eleve1234!, créé par restaurer.php)
const { chromium } = require('playwright');
const BASE = 'http://localhost:8080';
const [CM, OUT, LOGIN = 'eleve', MDP = 'Eleve1234!'] = process.argv.slice(2);
const CLE = 'equations-physique-mobile-';

async function connecter(ctx, login, mdp) {
  const p = await ctx.newPage();
  await p.goto(BASE + '/login/index.php');
  await p.fill('#username', login); await p.fill('#password', mdp);
  await p.click('#loginbtn'); await p.waitForLoadState('networkidle');
  return p;
}
// cadres : lanceur (elea/lanceur.html) et page de l'application
async function cadres(p) {
  await p.waitForSelector('#scorm_object');
  await p.waitForTimeout(2500);
  const lanceur = p.frame({ url: /elea\/lanceur\.html/ });
  const app = p.frame({ url: /equations-physique-mobile\/(index|modules\/)/ });
  return { lanceur, app };
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const err = [];
  const p = await connecter(ctx, LOGIN, MDP);
  p.on('pageerror', e => err.push('page : ' + e));
  p.on('console', m => { if (m.type() === 'error') err.push('console : ' + m.text()); });
  await p.goto(BASE + '/mod/scorm/view.php?id=' + CM);
  let { lanceur, app } = await cadres(p);
  console.log('1. visite :', await app.locator('.tu-n').textContent(), '; pastille Sauvegarde visible :',
    await app.locator('a.pm-reg[href$="#sauvegarde"]').isVisible().catch(() => false));
  await p.screenshot({ path: OUT + '/m1-visite.png' });
  await app.click('[data-passer]');
  console.log('   accueil : zone Sauvegarde', await app.locator('.pm-annexes').textContent().then(t => /Sauvegarde/.test(t)), '; bouton plein écran', await app.locator('.elea-pe').count());

  // plein écran dans le lecteur Moodle
  await app.click('.elea-pe');
  await p.waitForTimeout(600);
  console.log('2. plein écran :', await lanceur.evaluate(() => !!document.fullscreenElement), await app.locator('.elea-pe').getAttribute('aria-label'));
  await p.screenshot({ path: OUT + '/m2-plein-ecran.png' });
  await app.click('.elea-pe');
  await p.waitForTimeout(600);
  console.log('   sorti :', !(await lanceur.evaluate(() => !!document.fullscreenElement)));

  // séance : 5 questions, solution affichée (0 point)
  await app.click('a.som-ligne[href$="seance.html"]');
  await p.waitForTimeout(1500);
  app = p.frame({ url: /modules\/seance\.html/ });
  await app.click('text=Commencer →');
  for (let q = 0; q < 5; q++) {
    await p.waitForTimeout(500);
    await app.locator('text=Afficher la solution').first().click();
    await p.waitForTimeout(700);
    await app.locator('button:has-text("Question suivante →"), button:has-text("Voir mon résultat →")').first().click();
  }
  await p.waitForTimeout(1500);
  console.log('3. fin de séance :', (await app.locator('.er-score').first().textContent()).trim());
  // suivi complété (comme après plusieurs séances) : MU1 12 justes, MU2 2 justes, AD1 5 dont une solution affichée
  await lanceur.evaluate(c => {
    const t = Date.now() - 86400000, l = n => Array.from({ length: n }, (_, i) => [t + i * 1000, 1]);
    const s = JSON.parse(ELEA.stockage.getItem(c + 'suivi'));
    s.r.MU1 = l(12); s.r.MU2 = l(2); s.r.AD1 = l(5); s.r.AD1[4][1] = 0;
    ELEA.stockage.setItem(c + 'suivi', JSON.stringify(s));
  }, CLE);
  await p.waitForTimeout(1500);
  const avant = await lanceur.evaluate(c => ELEA.stockage.getItem(c + 'suivi'), CLE);

  // quitter l'activité, revenir
  await p.goto(BASE + '/course/view.php?id=' + (await p.evaluate(() => M.cfg.courseId)));
  await p.waitForTimeout(1000);
  await p.screenshot({ path: OUT + '/m3-parcours.png', fullPage: true });
  await p.goto(BASE + '/mod/scorm/view.php?id=' + CM);
  ({ lanceur, app } = await cadres(p));
  const apres = await lanceur.evaluate(c => ELEA.stockage.getItem(c + 'suivi'), CLE);
  const A = JSON.parse(avant), B = JSON.parse(apres);
  console.log('4. retour : visite', await app.locator('.tu').count(), '; suivi retrouvé', Object.keys(A.r).every(k => B.r[k] && B.r[k].length === Math.min(10, A.r[k].length)),
    '; notes de séance', B.notes.length, '; classe', JSON.parse(await lanceur.evaluate(c => ELEA.stockage.getItem(c + 'reglages'), CLE)).classe);
  await p.screenshot({ path: OUT + '/m4-retour.png' });
  console.log('   erreurs élève :', err);

  // enseignant : rapport « Objectifs », score des objectifs affiché
  const ctxp = await b.newContext({ viewport: { width: 1600, height: 900 } });
  const pp = await connecter(ctxp, 'prof', 'Prof1234!');
  await pp.goto(BASE + '/mod/scorm/report.php?id=' + CM + '&mode=objectives');
  const cb = pp.locator('#id_objectivescore');
  if (await cb.count()) { await cb.check(); await pp.click('#id_submitbutton'); await pp.waitForLoadState('networkidle'); }
  await pp.screenshot({ path: OUT + '/m5-rapport-objectifs.png', fullPage: true });
  const entetes = await pp.locator('table th').allTextContents();
  const ligne = await pp.locator('table tbody tr', { hasText: LOGIN + '@' }).first().locator('td').allTextContents();
  console.log('5. rapport :', entetes.length, 'colonnes');
  entetes.forEach((h, i) => { if (/C\d|S\d|Grade|Note|Score/i.test(h)) console.log('   ', h.trim(), '→', (ligne[i] || '').trim()); });
  await pp.goto(BASE + '/grade/report/grader/index.php?id=' + (await pp.evaluate(() => M.cfg.courseId)));
  await pp.screenshot({ path: OUT + '/m6-carnet.png' });
  await b.close();
})();
