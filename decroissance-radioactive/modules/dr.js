/* ============================================================
   Désintégration radioactive — simulateur sur un écran (objet DR)

   Simulation noyau par noyau : à chaque itération (1 itération = 1 s),
   chaque noyau non désintégré a la probabilité p de se désintégrer
   pendant cette seconde.
     λ : constante radioactive (s⁻¹), probabilité de désintégration par
         unité de temps ; la probabilité pendant Δt = 1 s est
         p = 1 − e^(−λ Δt) (p ≈ λ quand λ est petit) : ainsi la simulation
         suit exactement la loi N(t) = N₀ e^(−λt), sans biais.
     Mode « dés » : chaque noyau est un dé lancé à chaque seconde ; il se
         désintègre quand il tombe sur le 6 (face colorée) : λ = 1/6 s⁻¹.
         Même calcul de p que ci-dessus : le 6 sort avec la probabilité
         1 − e^(−1/6) ≈ 0,154, pas 1/6, pour que N(t) suive la loi avec λ = 1/6.
     L'élève ne voit que λ ; ce calcul est expliqué dans la seule remarque
     « Pour l'enseignant » (bas de l'onglet Réglages, repliée).
   Figure : grille des noyaux (canvas ; N₀ = 10 000 : grille agrégée,
   1 case = 25 noyaux) et graphique en SVG : N(t) (points, courbe
   théorique et son équation écrite en lettres puis avec les valeurs, lecture
   de t½, N₀/2ⁿ, tirages superposés et leur moyenne) ou activité A(t)
   (histogramme des désintégrations par seconde, λN).
   Panneau à onglets : Réglages, Graphique, Défis (« À essayer », cochés
   tout seuls, dans n'importe quel ordre), Questions, Bilan.

   Tirages : générateur pseudo-aléatoire à graine ; « Recommencer » rejoue
   le même tirage, « Nouveau tirage » en tire un autre (même réglage).
   Ouverture enregistrée par SOM.menu('accueil') (page ↗ d'autres applications).
   API (tests) : DR.st, DR.iterer(), DR.terminer(), DR.nouveauTirage(),
   DR.recommencer(), DR.regler({ N0, lam, des }), DR.simuler(N0, lam, seed) → N(t).
   ============================================================ */
const DR = (function () {
  'use strict';

  const NB = ' ';                                   // espace insécable
  const LN2 = Math.log(2);

  /* ---------- Écriture des nombres ---------- */
  function fmt(v, cs) {                                  // cs chiffres significatifs, virgule
    if (!isFinite(v)) return '—';
    let s = Number(v).toPrecision(cs || 3);
    if (s.indexOf('e') >= 0) s = String(Number(s));
    return s.replace('.', ',').replace('-', '−');
  }
  const fx = (v, d) => v.toFixed(d).replace('.', ',').replace('-', '−');
  const grad = v => String(Number(v.toPrecision(6))).replace('.', ',');   // graduation : 0 ; 2,5 ; 10
  const ent = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB);   // 10 000
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const couleur = nom => getComputedStyle(document.documentElement).getPropertyValue(nom).trim() || '#16181d';
  const info = (h, l) => (window.BULLE ? window.BULLE.info(h, l) : '');

  /* ---------- Générateur pseudo-aléatoire à graine (mulberry32) ---------- */
  function hasard(graine) {
    let a = graine >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // copie mélangée d'une liste (choix des questions)
  function melanger(l) {
    const a = l.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // défis (numéros) et questions (identifiants) réussis, gardés dans le navigateur
  const CLE = 'decroissance-radioactive-reussites';
  const memoire = { defis: [], reps: [] };
  try { const o = JSON.parse(localStorage.getItem(CLE) || '{}'); ['defis', 'reps'].forEach(k => { if (Array.isArray(o[k])) memoire[k] = o[k]; }); } catch (e) { /* pas de stockage */ }
  function garder(k, v) {
    if (memoire[k].includes(v)) return;
    memoire[k].push(v);
    try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch (e) { /* pas de stockage */ }
  }
  const nouvelleGraine = () => (Math.random() * 4294967296) >>> 0;

  /* ============================================================
     CADRE D'UNE PAGE SUR UN ÉCRAN (repris de transformations-nucleaires/modules/sim.js)
     ============================================================ */
  function cadre(zone, cfg) {
    zone.innerHTML = `<div class="dr-sim">
      <div class="er-card dr-sim-tete">
        <div class="dr-sim-titre"><span class="er-badge">${cfg.badge}</span><h2 class="er-titre">${cfg.titre}</h2></div>
        <span data-plein></span>
      </div>
      <div class="dr-sim-corps">
        <div class="er-card dr-sim-scene">
          <div class="dr-sim-bande">${cfg.bande}</div>
          <div class="dr-sim-fig" data-a="fig"></div>
          <div class="dr-sim-msg" data-a="msg" aria-live="polite"></div>
        </div>
        <aside class="er-card dr-sim-panneau" aria-label="Réglages">
          <div class="dr-sim-onglets" role="tablist">${cfg.onglets.map(o => `<button type="button" role="tab" data-o="${o.id}" aria-selected="false">${o.nom}</button>`).join('')}</div>
          <div class="dr-sim-blocs">${cfg.sections.map(s => `<section class="dr-sim-bloc" data-s="${s.id}">${s.html}</section>`).join('')}</div>
        </aside>
      </div></div>`;
    const $ = a => zone.querySelector(`[data-a="${a}"]`);
    const mq = matchMedia('(max-width: 899px)');
    let courant = cfg.onglets[0].id;
    function onglet(id) {
      const o = cfg.onglets.find(x => x.id === id) || cfg.onglets[0];
      courant = o.id;
      zone.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', b.dataset.o === o.id ? 'true' : 'false'));
      zone.querySelectorAll('[data-s]').forEach(s => s.classList.toggle('actif', o.sections.indexOf(s.dataset.s) !== -1));
      if (cfg.surOnglet) cfg.surOnglet(o.id);
    }
    zone.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => onglet(b.dataset.o); });
    const placer = () => {
      // bouton plein écran : dans l'en-tête sur ordinateur, au bout des onglets sur téléphone (l'en-tête y est caché)
      const pe = zone.querySelector('.pe-bouton');
      if (pe) (mq.matches ? zone.querySelector('.dr-sim-onglets') : zone.querySelector('.dr-sim-tete')).appendChild(pe);
    };
    setTimeout(placer, 0);
    if (mq.addEventListener) mq.addEventListener('change', placer); else mq.addListener(placer);
    onglet(courant);
    function message(h, type) {
      const m = $('msg');
      if (!h) { m.innerHTML = ''; return; }
      const cls = type === 'refus' ? 'callout-danger' : type === 'ok' ? 'callout-success' : 'callout-accent';
      m.innerHTML = `<div class="${cls} dr-sim-msg-in">${h}</div>`;
    }
    return { $, zone, onglet, message, fig: $('fig'), tel: () => mq.matches, courant: () => courant };
  }

  /* ---------- Défis « À essayer » ---------- */
  function defis(zone, liste, opts) {
    opts = opts || {};
    zone.innerHTML = `<div class="dr-defis-puces" role="tablist" aria-label="Défis">${liste.map((d, i) => `<button type="button" role="tab" class="dr-puce" data-p="${i}" aria-selected="false" aria-label="Défi ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="dr-defi-t" data-a="defiTexte"></div><div class="dr-defis-bilan" data-a="bilanDefis" aria-live="polite"></div>`;
    const faits = liste.map((d, i) => memoire.defis.includes(i)), puces = Array.from(zone.querySelectorAll('.dr-puce'));
    let choisi = 0, marque = false;
    function choisir(i) {
      choisi = i;
      puces.forEach((p, k) => p.setAttribute('aria-selected', k === i ? 'true' : 'false'));
      const d = liste[i];
      const zt = zone.querySelector('[data-a="defiTexte"]');
      zt.innerHTML = `<p>${faits[i] ? '<b class="dr-ok">✓ Réussi :</b> ' : ''}${d.t}</p>${!faits[i] && d.preparer ? '<button type="button" class="btn-small dr-essayer" data-go>Essayer</button>' : ''}`;
      const go = zone.querySelector('[data-go]');
      if (go) go.onclick = () => d.preparer();
      if (opts.apres) opts.apres(i, zt, faits[i]);
    }
    puces.forEach((p, i) => { p.onclick = () => choisir(i); });
    choisir(Math.max(0, faits.indexOf(false)));
    function verifier(etat) {
      const nouveaux = [];
      liste.forEach((d, i) => {
        if (!faits[i] && d.ok(etat)) { faits[i] = true; garder('defis', i); nouveaux.push(i); }
        puces[i].classList.toggle('fait', faits[i]);
        puces[i].setAttribute('aria-label', `Défi ${i + 1}${faits[i] ? ', réussi' : ''}`);
      });
      // des défis réussis : le suivant pas encore fait est montré
      if (nouveaux.length) {
        const der = nouveaux[nouveaux.length - 1], suivant = faits.findIndex((f, i) => !f && i > der);
        choisir(suivant >= 0 ? suivant : faits.indexOf(false) >= 0 ? faits.indexOf(false) : der);
        if (opts.surReussite) opts.surReussite(nouveaux);
      } else if (opts.maj) opts.maj(choisi, zone.querySelector('[data-a="defiTexte"]'));
      if (faits.every(Boolean)) {
        zone.querySelector('[data-a="bilanDefis"]').innerHTML = opts.bilan ? `<div class="callout-success dr-sim-msg-in">${opts.bilan}</div>` : '';
        if (!marque) { marque = true; window.SOM.marquer({ fait: true }, 'index'); }
      }
    }
    return { verifier, faits, choisir, choisi: () => choisi };
  }

  /* ============================================================
     SIMULATION
     ============================================================ */
  const st = {
    N0: 400, regle: 'lam', lam: 0.1, des: 0, symb: false, vitesse: 1,   // réglages
    vue: 'N', theo: true, lnN: true, lect: false, demi: false, garder: false,   // graphique
    graine: nouvelleGraine(), t: 0, vivant: null, face: null, juste: [], N: [], A: [], sig1: null,
    tirages: [], sel: null, lecture: false,
    // mémoire des défis
    t12mes: {}, ecarts: {}, attente4: null, deuxTirages: false, vuA: false, lu: false, dix: false,
    reps: Object.fromEntries(memoire.reps.map(id => [id, true])),      // questions réussies
  };
  let rng = hasard(st.graine);
  const LAM_DE = 1 / 6;                                 // mode « dés » : une face colorée sur six
  const lamEff = () => (st.des ? LAM_DE : st.lam);
  const proba = () => 1 - Math.exp(-lamEff());          // probabilité pendant Δt = 1 s (voir l'en-tête)
  const t12 = () => LN2 / lamEff();
  const agregat = () => (st.N0 > 1000 ? 25 : 1);        // nombre de noyaux par case
  const cleLam = () => lamEff().toFixed(4);

  // nouvelle simulation (t = 0) avec la graine courante
  function depart() {
    st.vivant = new Uint8Array(st.N0).fill(1);
    st.face = new Uint8Array(st.N0);
    st.t = 0; st.juste = []; st.N = [st.N0]; st.A = [0]; st.sig1 = null; st.sel = null;
    st.t12exp = null;
    rng = hasard(st.graine);
  }

  // une itération (1 s) : chaque noyau restant se désintègre avec la probabilité p
  function pas() {
    const n = st.N[st.t];
    if (n === 0) return false;
    const p = proba(), j = [];
    for (let i = 0; i < st.N0; i++) {
      if (!st.vivant[i]) continue;
      const oui = rng() < p;
      // dé : le 6 si le noyau se désintègre, sinon une face de 1 à 5
      if (st.des) st.face[i] = oui ? 6 : 1 + Math.floor(rng() * 5);
      if (oui) { st.vivant[i] = 0; j.push(i); }
    }
    st.juste = j; st.t++;
    st.N.push(n - j.length); st.A.push(j.length);
    if (st.t === 1) st.sig1 = j.slice(0, 60).join(',');
    // demi-vie mesurée : premier passage sous N₀/2 (interpolation linéaire)
    if (st.t12exp == null && st.N[st.t] <= st.N0 / 2) {
      const a = st.N[st.t - 1], b = st.N[st.t];
      st.t12exp = st.t - 1 + (a - st.N0 / 2) / Math.max(1, a - b);
      const k = cleLam();
      st.t12mes[k] = st.t12mes[k] || {};
      st.t12mes[k][st.N0] = st.t12exp;
    }
    // défi 6 : 10 demi-vies atteintes, ou plus aucun noyau avant (il n'en restera pas davantage après)
    if ((st.t >= 10 * t12() || st.N[st.t] === 0) && st.N0 >= 400) st.dix = true;
    if (st.vue === 'A' && st.t >= 10) st.vuA = true;
    return true;
  }

  // simulation complète, sans affichage (tirages superposés, tests)
  function simuler(N0, lam, graine) {
    const r = hasard(graine), p = 1 - Math.exp(-lam), N = [N0];
    let n = N0;
    while (n > 0 && N.length < 4000) {
      let d = 0;
      for (let i = 0; i < n; i++) if (r() < p) d++;
      n -= d; N.push(n);
    }
    return N;
  }

  /* ---------- Tirages superposés : moyenne et écart à t½ ---------- */
  const valeur = (N, k) => (k < N.length ? N[k] : N[N.length - 1] === 0 ? 0 : undefined);
  function series() {
    const s = st.tirages.map(x => x.N);
    if (st.garder && st.t > 0) s.push(st.N);
    return s;
  }
  function moyenne() {
    const s = series();
    if (s.length < 2) return null;
    const m = [];
    for (let k = 0; k < 4000; k++) {
      let somme = 0;
      for (const N of s) { const v = valeur(N, k); if (v === undefined) return m; somme += v; }
      m.push(somme / s.length);
      if (somme === 0) return m;
    }
    return m;
  }
  // valeurs de N à t = t½ (théorique) pour chaque tirage qui l'a atteint
  function aT12() {
    const th = t12(), k = Math.floor(th), f = th - k, r = [];
    series().forEach(N => {
      const a = valeur(N, k), b = valeur(N, k + 1);
      if (a !== undefined && b !== undefined) r.push(a + (b - a) * f);
    });
    return r;
  }

  /* ============================================================
     PAGE
     ============================================================ */
  function monter(zone) {
    const SEG = (id, opts, aria) => `<div class="dr-seg" role="group" aria-label="${aria}" data-seg="${id}">${opts.map(([v, l, al]) => `<button type="button" data-v="${v}" aria-pressed="false"${al ? ` aria-label="${al}"` : ''}>${l}</button>`).join('')}</div>`;
    const COCHE = (id, l) => `<label class="dr-cocher"><input type="checkbox" data-c="${id}"> <span>${l}</span></label>`;
    const EXP = t => `e<sup>${t}</sup>`;

    const bande = `<div class="dr-compteurs" data-a="compteurs"></div>
      <div class="dr-boutons">
        <button type="button" class="btn-primary" data-b="pas"><span class="dr-long">Itération suivante</span><span class="dr-court">+${NB}1${NB}s</span></button>
        <button type="button" class="btn-secondary dr-lire" data-b="lire">▶ Lecture</button>
        <button type="button" class="btn-secondary" data-b="fin" aria-label="Terminer toutes les itérations"><span class="dr-long">Terminer</span><span class="dr-court">Fin</span></button>
        <button type="button" class="btn-secondary" data-b="zero" aria-label="Recommencer (rejoue le même tirage)">↺<span class="dr-long">${NB}Recommencer</span></button>
        <button type="button" class="btn-secondary" data-b="tirage" aria-label="Nouveau tirage (même réglage, autre hasard)"><span class="dr-long">Nouveau tirage</span><span class="dr-court">Tirage</span></button>
      </div>`;

    const reglages = `
      <div><p class="dr-lab">Nombre initial de noyaux N<sub>0</sub></p>
        ${SEG('N0', [['100', '100'], ['200', '200'], ['400', '400'], ['1000', '1' + NB + '000'], ['10000', '10' + NB + '000']], 'Nombre initial de noyaux')}</div>
      <div><p class="dr-lab">Mode</p>
        ${SEG('des', [['0', 'Noyaux'], ['1', 'Dés']], 'Mode : noyaux ou dés')}</div>
      <div data-a="blocLam">
        <div class="dr-ligne"><span class="dr-lab">Régler</span>${SEG('regle', [['lam', 'λ'], ['demi', 't<sub>1/2</sub>']], 'Grandeur réglée')}</div>
        <label class="dr-reglage"><span class="dr-reglage-l"><span data-a="nomCurseur">Constante radioactive λ</span><b data-a="valCurseur"></b></span>
          <input type="range" data-a="curseur" min="0.02" max="0.7" step="0.01" value="0.1" aria-label="Constante radioactive λ"></label>
        <div class="dr-ligne"><span class="dr-lab">Valeurs types</span>${SEG('typ', [['0.1', 'λ' + NB + '=' + NB + '0,1'], ['0.2', '0,2'], ['0.5', '0,5']], 'Valeurs types de λ')}</div>
      </div>
      <div class="dr-valeurs" data-a="valeurs"></div>
      <div><p class="dr-lab">Noyaux</p>${SEG('symb', [['0', 'Couleurs'], ['1', '<sup>14</sup>C' + NB + '→' + NB + '<sup>14</sup>N']], 'Aspect des noyaux')}</div>
      <div><p class="dr-lab">Vitesse de la lecture</p>${SEG('vit', [['0.5', '×' + NB + '0,5'], ['1', '×' + NB + '1'], ['2', '×' + NB + '2'], ['5', '×' + NB + '5']], 'Vitesse de la lecture')}</div>
      <details class="dr-prof"><summary>Pour l'enseignant : calcul des probabilités</summary>
        <p>L'élève voit seulement λ, « probabilité de désintégration par unité de temps ». Le simulateur, lui, ne tire pas au sort avec la probabilité λ à chaque seconde.</p>
        <p><b>Le problème.</b> La probabilité λ${NB}Δt n'est valable que si Δt est très petite devant 1/λ. Or le simulateur avance par pas de Δt = 1${NB}s. Avec p = λ, il resterait :</p>
        <p class="dr-prof-l">après 1${NB}s : N<sub>0</sub>${NB}(1 − λ)</p>
        <p class="dr-prof-l">après n secondes : N<sub>0</sub>${NB}(1 − λ)<sup>n</sup></p>
        <p>et non N<sub>0</sub>${NB}${EXP('−λn')} : la décroissance serait trop rapide. Pour λ = 0,5${NB}s<sup>−1</sup>, la demi-vie serait de 1${NB}s, au lieu de ln${NB}2 / λ ≈ 1,39${NB}s.</p>
        <p><b>Le calcul exact.</b> On coupe la seconde en k durées très courtes Δt / k. Pendant chacune, le noyau « survit » avec la probabilité 1 − λ${NB}Δt / k. Un noyau ne vieillit pas : ces probabilités se multiplient.</p>
        <p class="dr-prof-l">P(survivre pendant Δt) = (1 − λ${NB}Δt / k)<sup>k</sup></p>
        <p class="dr-prof-l">→ ${EXP('−λΔt')} quand k tend vers l'infini</p>
        <p class="dr-prof-l"><b>p = 1 − ${EXP('−λΔt')}</b></p>
        <p>C'est cette probabilité p que le simulateur utilise à chaque seconde. En moyenne, N(t) suit alors exactement N<sub>0</sub>${NB}${EXP('−λt')}, quel que soit λ.</p>
        <table class="dr-prof-t"><thead><tr><th>λ (s<sup>−1</sup>)</th><th>p pendant 1${NB}s</th></tr></thead>
          <tbody><tr><td>0,02</td><td>0,0198</td></tr><tr><td>0,1</td><td>0,0952</td></tr><tr><td>0,2</td><td>0,181</td></tr><tr><td>0,5</td><td>0,393</td></tr></tbody></table>
        <p>p est proche de λ quand λ est petit ; l'écart grandit avec λ.</p>
        <p><b>Mode « Dés ».</b> λ = 1/6${NB}s<sup>−1</sup>, donc le 6 sort avec la probabilité p = 1 − ${EXP('−1/6')} ≈ 0,154, un peu moins souvent qu'avec un vrai dé (1/6 ≈ 0,167).</p>
        <p>Avec de vrais dés en classe, p = 1/6 par lancer :</p>
        <p class="dr-prof-l">λ = −ln(1 − 1/6) ≈ 0,182 par lancer</p>
        <p class="dr-prof-l">t<sub>1/2</sub> = ln${NB}2 / λ ≈ 3,8 lancers</p>
        <p>contre 4,2${NB}s dans le simulateur.</p>
      </details>`;

    const graphique = `
      <div class="dr-ligne"><span class="dr-lab">Graphique</span>${SEG('vue', [['N', 'N(t)'], ['A', 'Activité A(t)']], 'Grandeur représentée')}</div>
      <div data-a="optN">
        ${COCHE('theo', 'Courbe théorique N<sub>0</sub>' + NB + EXP('−λt'))}
        ${COCHE('lect', 'Lecture de t<sub>1/2</sub> (N<sub>0</sub>/2 reporté sur la courbe)')}
        ${COCHE('demi', 'N<sub>0</sub>/2<sup>n</sup> après n demi-vies')}
      </div>
      <div data-a="optA">
        ${COCHE('lnN', 'λN (activité attendue)')}
        <p class="dr-p">Chaque barre : nombre de noyaux désintégrés pendant une seconde, c'est-à-dire l'activité A en becquerels (Bq).</p>
      </div>
      <div>${COCHE('garder', 'Garder les tirages précédents (superposés)')}
        <div class="dr-ligne" data-a="blocTirages"><button type="button" class="btn-small" data-b="cinq">+${NB}5 tirages</button>
          <button type="button" class="btn-small" data-b="effacer">Effacer les tirages</button></div>
        <p class="dr-p" data-a="ecart"></p></div>`;

    const bilan = `<div class="dr-bilan">
      <div class="cle"><p><b>Désintégration spontanée et aléatoire.</b> On ne peut pas prévoir quand un noyau donné va se désintégrer, ni lequel se désintègre : on connaît seulement une probabilité. Un noyau ne vieillit pas : sa probabilité de se désintégrer ne dépend pas de son âge.</p></div>
      <div class="cle"><p><b>Constante radioactive λ</b> (s<sup>−1</sup>) : probabilité de désintégration d'un noyau par unité de temps. Elle ne dépend que du type de noyau.</p></div>
      <div class="cle"><p><b>Activité</b> : A${NB}=${NB}−dN/dt${NB}=${NB}λN, en becquerels (1${NB}Bq${NB}=${NB}1 désintégration par seconde) : elle est proportionnelle au nombre de noyaux restants.</p></div>
      <div class="cle"><p><b>Loi de décroissance</b> : N(t)${NB}=${NB}N<sub>0</sub>${NB}${EXP('−λt')} ${info(`N(t) est la solution de l'équation différentielle dN/dt${NB}+${NB}λN${NB}=${NB}0 qui vaut N<sub>0</sub> à t${NB}=${NB}0.`, 'Équation différentielle')}</p>
        <p>Pour un grand nombre de noyaux, la décroissance suit cette loi ; pour peu de noyaux, le hasard s'en écarte davantage.</p></div>
      <div class="cle"><p><b>Demi-vie</b> t<sub>1/2</sub> : durée au bout de laquelle la moitié des noyaux présents s'est désintégrée. t<sub>1/2</sub>${NB}=${NB}ln${NB}2${NB}/${NB}λ ; elle ne dépend pas de N<sub>0</sub>.</p>
        <p>Après n demi-vies, il reste N<sub>0</sub>${NB}/${NB}2<sup>n</sup> noyaux : après 10 demi-vies, environ un millième.</p></div>
    </div>`;

    const C = cadre(zone, {
      badge: 'Simulateur', titre: 'Désintégration radioactive, noyau par noyau', bande,
      onglets: [{ id: 'reglages', nom: 'Réglages', sections: ['reglages'] }, { id: 'graphe', nom: 'Graphe', sections: ['graphe'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] }, { id: 'questions', nom: 'Questions', sections: ['questions'] }, { id: 'bilan', nom: 'Bilan', sections: ['bilan'] }],
      sections: [{ id: 'reglages', html: reglages }, { id: 'graphe', html: graphique }, { id: 'defis', html: '<div data-a="defis"></div>' },
        { id: 'questions', html: '<div data-a="questions" class="dr-bilan"></div>' }, { id: 'bilan', html: bilan }],
      surOnglet: id => { if (id === 'bilan') window.SOM.marquer({ fait: true }, 'index'); },
    });
    const $ = C.$;
    const q = s => zone.querySelector(s);
    const qa = s => Array.from(zone.querySelectorAll(s));

    // figure : grille des noyaux (canvas) et graphique (SVG)
    C.fig.innerHTML = `<div class="dr-vue">
      <div class="dr-cases"><div class="dr-leg" data-a="legCases"></div><div class="dr-canvas-z"><canvas data-a="cv" role="img" aria-label="Grille des noyaux"></canvas></div></div>
      <div class="dr-graphe"><div class="dr-leg" data-a="legGraphe"></div><div class="dr-svg-z"><div class="dr-svg-in" data-a="svgz"></div><div class="dr-equation" data-a="equation"></div></div></div></div>`;
    const cv = $('cv'), svgz = $('svgz');

    /* ---------- Grille des noyaux (canvas) ---------- */
    let flash = { on: false, phase: 0 };       // clignotement des noyaux qui viennent de se désintégrer
    let geomCases = null;
    function dessinerCases() {
      const z = cv.parentNode, W = z.clientWidth, H = z.clientHeight;
      if (W < 10 || H < 10) return;
      const dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const ag = agregat(), n = Math.ceil(st.N0 / ag);
      const cols = Math.max(2, Math.round(Math.sqrt(n * W / H))), rows = Math.ceil(n / cols);
      const gap = n > 400 ? 1 : n > 150 ? 2 : 3;
      const cote = Math.max(1, Math.min((W - gap * (cols - 1)) / cols, (H - gap * (rows - 1)) / rows));
      const x0 = (W - (cols * cote + gap * (cols - 1))) / 2, y0 = (H - (rows * cote + gap * (rows - 1))) / 2;
      geomCases = { cols, cote };
      const PERE = couleur('--accent'), FILS = couleur('--paper-3'), JAUNE = couleur('--osc-ch1'), FACE = couleur('--encours');
      const ENCRE = couleur('--ink'), ENCRE2 = couleur('--ink-2'), BLANC = couleur('--sheet');
      const juste = new Set(st.juste);
      const rayon = Math.min(cote * 0.18, 5);
      const carre = (x, y, f) => { c.fillStyle = f; c.beginPath(); if (c.roundRect) c.roundRect(x, y, cote, cote, rayon); else c.rect(x, y, cote, cote); c.fill(); };
      const police = getComputedStyle(document.body).fontFamily;
      for (let k = 0; k < n; k++) {
        const x = x0 + (k % cols) * (cote + gap), y = y0 + Math.floor(k / cols) * (cote + gap);
        if (ag > 1) {
          // case agrégée : la hauteur colorée est la part des noyaux restants
          let vivants = 0, vient = false;
          for (let i = k * ag; i < Math.min(st.N0, (k + 1) * ag); i++) { vivants += st.vivant[i]; if (juste.has(i)) vient = true; }
          carre(x, y, FILS);
          const h = cote * vivants / ag;
          if (h > 0) { c.fillStyle = PERE; c.fillRect(x, y + cote - h, cote, h); }
          if (vient && flash.on && flash.phase % 2 === 0) { c.strokeStyle = JAUNE; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, cote - 2, cote - 2); }
          continue;
        }
        const vivant = st.vivant[k] === 1, vient = juste.has(k);
        const clignote = vient && flash.on && flash.phase % 2 === 0;
        if (st.des && cote >= 14) {
          // dé : face tirée (points), faces colorées en orange
          const f = st.face[k];
          carre(x, y, vivant ? BLANC : vient ? (clignote ? JAUNE : FACE) : FILS);
          c.strokeStyle = vivant ? PERE : vient ? FACE : FILS; c.lineWidth = 1.5;
          c.beginPath(); if (c.roundRect) c.roundRect(x + .75, y + .75, cote - 1.5, cote - 1.5, rayon); else c.rect(x + .75, y + .75, cote - 1.5, cote - 1.5); c.stroke();
          if (f && (vivant || vient)) points(c, x, y, cote, f, vivant ? ENCRE : BLANC);
          continue;
        }
        carre(x, y, vivant ? PERE : clignote ? JAUNE : FILS);
        if (vient && !vivant && !flash.on) { c.strokeStyle = JAUNE; c.lineWidth = Math.max(1.5, cote * 0.1); c.strokeRect(x + 1, y + 1, cote - 2, cote - 2); }
        if (st.symb && cote >= 20) {
          c.fillStyle = vivant ? BLANC : ENCRE2;
          c.font = `700 ${Math.round(cote * 0.36)}px ${police}`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(vivant ? '¹⁴C' : '¹⁴N', x + cote / 2, y + cote / 2 + 1);
        }
      }
    }
    // points d'un dé
    function points(c, x, y, cote, f, coul) {
      const P = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.27, .27], [.5, .5], [.73, .73]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]],
        5: [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]], 6: [[.27, .25], [.73, .25], [.27, .5], [.73, .5], [.27, .75], [.73, .75]] }[f];
      c.fillStyle = coul;
      const r = Math.max(1.1, cote * 0.075);
      P.forEach(([u, v]) => { c.beginPath(); c.arc(x + u * cote, y + v * cote, r, 0, 2 * Math.PI); c.fill(); });
    }

    /* ---------- Graphique (SVG) ---------- */
    function pasRond(etendue, n) {
      const brut = etendue / n, p = Math.pow(10, Math.floor(Math.log10(brut))), r = brut / p;
      return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * p;
    }
    let geom = null;
    // étiquette de la figure : le halo blanc est dessiné d'abord, à part, sinon celui d'un caractère cache le précédent
    const etiq = (x, y, cls, h) => `<text class="${cls} dr-halo" x="${x}" y="${y}" aria-hidden="true">${h}</text><text class="${cls}" x="${x}" y="${y}">${h}</text>`;
    const N0T = 'N<tspan font-size="75%" dy="4">0</tspan><tspan dy="-4" dx="1.5">';   // N₀ en SVG, suivi du texte à fermer par </tspan>
    function dessinerGraphe() {
      // projection (assets/projection.js) : repère réduit de k, donc textes et traits agrandis de k
      const k = window.PROJ ? PROJ.k() : 1;
      const W = svgz.clientWidth / k, H = svgz.clientHeight / k;
      if (W < 40 || H < 40) return;
      const tel = C.tel();
      const m = { g: tel ? 44 : 52, d: 14, h: 20, b: tel ? 36 : 40 };
      const th = t12(), lam = lamEff();
      const base = Math.max(4 * th, st.t, 8);
      const pasX = pasRond(base, tel ? 5 : 8), xMax = Math.ceil(base / pasX) * pasX;
      let yMax;
      if (st.vue === 'N') yMax = st.N0;
      else yMax = Math.max(lam * st.N0 * 1.2, ...st.A, 1);
      const pasY = pasRond(yMax, 5);
      yMax = Math.ceil(yMax / pasY - 1e-9) * pasY;
      const X = t => m.g + t / xMax * (W - m.g - m.d), Y = v => H - m.b - v / yMax * (H - m.b - m.h);
      geom = { X, Y, xMax, yMax, m, W, H };
      let s = '';
      // quadrillage et graduations
      for (let v = 0; v <= xMax + 1e-9; v += pasX) s += `<line class="dr-grille" x1="${X(v)}" y1="${m.h}" x2="${X(v)}" y2="${H - m.b}"/><text class="dr-grad" x="${X(v)}" y="${H - m.b + 16}" text-anchor="middle">${grad(v)}</text>`;
      for (let v = 0; v <= yMax + 1e-9; v += pasY) s += `<line class="dr-grille" x1="${m.g}" y1="${Y(v)}" x2="${W - m.d}" y2="${Y(v)}"/><text class="dr-grad" x="${m.g - 5}" y="${Y(v) + 4}" text-anchor="end">${ent(v)}</text>`;
      // axes avec leur flèche (pointe dans l'axe du trait)
      s += `<path class="dr-axe" d="M${m.g} ${H - m.b}H${W - 4}M${m.g} ${H - m.b}V4"/>`;
      s += `<path class="dr-axe-p" d="M${W - 2} ${H - m.b}l-8 -4v8z"/><path class="dr-axe-p" d="M${m.g} 2l-4 8h8z"/>`;
      s += `<text class="dr-axe-nom" x="${W - 4}" y="${H - 3}" text-anchor="end">t (s)</text>`;
      s += `<text class="dr-axe-nom" x="${m.g + 9}" y="12">${st.vue === 'N' ? 'N' : 'A (Bq)'}</text>`;
      const chemin = (f, t0, t1, nb) => { let d = ''; for (let i = 0; i <= nb; i++) { const t = t0 + (t1 - t0) * i / nb; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(f(t)).toFixed(1); } return d; };
      const ligne = N => N.map((v, k) => (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
      if (st.vue === 'N') {
        // tirages précédents et moyenne
        st.tirages.forEach(x => { s += `<path class="dr-autre" d="${ligne(x.N.slice(0, Math.ceil(xMax) + 1))}"/>`; });
        const moy = moyenne();
        if (moy && moy.length > 1) s += `<path class="dr-moy" d="${ligne(moy.slice(0, Math.ceil(xMax) + 1))}"/>`;
        if (st.theo) s += `<path class="dr-theo" d="${chemin(t => st.N0 * Math.exp(-lam * t), 0, xMax, 160)}"/>`;
        // points de la simulation
        s += `<path class="dr-trait" d="${ligne(st.N)}"/>`;
        if (st.t <= 150) s += st.N.map((v, k) => `<circle class="dr-pt" cx="${X(k).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${tel ? 2.2 : 2.8}"/>`).join('');
        // N₀/2ⁿ après n demi-vies
        if (st.demi) {
          for (let n = 1; n <= 10; n++) {
            const tn = n * th, v = st.N0 / Math.pow(2, n);
            if (tn > xMax || Y(v) > H - m.b - 3) break;
            s += `<path class="dr-niv" d="M${m.g} ${Y(v)}H${X(tn)}V${H - m.b}"/>`;
            // au-delà de la 3e demi-vie, les étiquettes se chevaucheraient au bas de la courbe ; N₀/2 est déjà écrit par la lecture de t½
            if (Y(v) < H - m.b - 20 && !(n === 1 && st.lect)) s += etiq(X(tn) + 5, Y(v) - 5, 'dr-niv-t', `${N0T}/2</tspan>${n > 1 ? `<tspan font-size="75%" dy="-6">${n}</tspan>` : ''}`);
          }
        }
        // lecture de t½
        if (st.lect) {
          const y2 = Y(st.N0 / 2);
          if (st.t12exp != null) {
            const xt = X(st.t12exp);
            s += `<path class="dr-lect" d="M${m.g} ${y2}H${xt}V${H - m.b}"/><circle class="dr-sel-p" cx="${xt}" cy="${y2}" r="4"/>`;
            s += etiq(xt + 6, H - m.b - 9, 'dr-lect-t', `t<tspan font-size="75%" dy="4">1/2</tspan><tspan dy="-4"> ≈ ${fmt(st.t12exp, 2)} s</tspan>`);
          } else s += `<path class="dr-lect" d="M${m.g} ${y2}H${W - m.d}"/>`;
          s += etiq(st.t12exp != null ? X(st.t12exp) + 9 : m.g + 6, y2 - 7, 'dr-lect-t', `${N0T}/2</tspan>`);
        }
      } else {
        // activité : barres (désintégrations pendant chaque seconde) et λN
        const lb = Math.max(1, X(1) - X(0) - (X(1) - X(0) > 5 ? 1.5 : 0));
        for (let k = 1; k <= st.t && k <= xMax; k++) s += `<rect class="dr-barre" x="${X(k - 1).toFixed(1)}" y="${Y(st.A[k]).toFixed(1)}" width="${lb.toFixed(1)}" height="${(Y(0) - Y(st.A[k])).toFixed(1)}"/>`;
        if (st.theo) s += `<path class="dr-theo" d="${chemin(t => lam * st.N0 * Math.exp(-lam * t), 0, xMax, 160)}"/>`;
        if (st.lnN && st.t > 0) s += `<path class="dr-ln" d="${st.N.map((v, k) => (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(lam * v).toFixed(1)).join('')}"/>`;
      }
      // point choisi au doigt ou à la souris
      if (st.sel != null && st.sel <= st.t) {
        const v = st.vue === 'N' ? st.N[st.sel] : st.A[st.sel];
        s += `<path class="dr-sel" d="M${X(st.vue === 'N' ? st.sel : st.sel - 0.5)} ${m.h}V${H - m.b}"/><circle class="dr-sel-p" cx="${X(st.vue === 'N' ? st.sel : st.sel - 0.5)}" cy="${Y(v)}" r="4"/>`;
      }
      svgz.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W * k}" height="${H * k}" role="img" aria-label="${st.vue === 'N' ? 'Nombre de noyaux restants en fonction du temps' : 'Activité : désintégrations par seconde en fonction du temps'}">${s}</svg>`;
    }
    // toucher le graphique : valeurs au point le plus proche
    svgz.addEventListener('pointerdown', ev => {
      if (!geom) return;
      const r = svgz.getBoundingClientRect(), x = (ev.clientX - r.left) * geom.W / r.width;
      const u = (x - geom.m.g) / (geom.W - geom.m.g - geom.m.d) * geom.xMax;
      const t = st.vue === 'A' ? Math.ceil(u) : Math.round(u);        // activité : la barre k va de k − 1 à k
      if (t < 0 || t > st.t) { st.sel = null; C.message(''); dessinerGraphe(); return; }
      st.sel = st.vue === 'A' ? Math.max(1, t) : t;
      const k = st.sel, lam = lamEff();
      C.message(st.vue === 'N'
        ? `t${NB}=${NB}${k}${NB}s : N${NB}=${NB}${ent(st.N[k])} noyaux (loi : N<sub>0</sub>${NB}${EXP('−λt')}${NB}≈${NB}${ent(st.N0 * Math.exp(-lam * k))}).`
        : `Entre t${NB}=${NB}${k - 1}${NB}s et t${NB}=${NB}${k}${NB}s : ${st.A[k]} désintégrations, A${NB}≈${NB}${st.A[k]}${NB}Bq (λN${NB}≈${NB}${fmt(lam * (st.N[k - 1] + st.N[k]) / 2, 3)}${NB}Bq).`);
      dessinerGraphe();
    });

    /* ---------- Légendes, compteurs, panneau ---------- */
    function legendes() {
      const ag = agregat();
      $('legCases').innerHTML = (st.des
        ? `<span><i class="dr-l-pere" style="background:var(--sheet);box-shadow:inset 0 0 0 1.5px var(--accent)"></i>dé (noyau père)</span><span><i class="dr-l-face"></i>6 : se désintègre</span><span><i class="dr-l-fils"></i>désintégré</span>`
        : `<span><i class="dr-l-pere"></i>${st.symb ? '<sup>14</sup>C (père)' : 'non désintégré'}</span><span><i class="dr-l-flash"></i>se désintègre</span><span><i class="dr-l-fils"></i>${st.symb ? '<sup>14</sup>N (fils)' : 'désintégré'}</span>`)
        + (ag > 1 ? `<span>1 case${NB}=${NB}${ag} noyaux</span>` : '');
      $('legGraphe').innerHTML = st.vue === 'N'
        ? `<span><s></s>simulation</span>${st.theo ? '<span><s class="dr-s-theo"></s>courbe théorique</span>' : ''}${st.tirages.length ? `<span><s class="dr-s-autre"></s>autres tirages</span>` : ''}${moyenne() ? `<span><s class="dr-s-moy"></s>moyenne</span>` : ''}`
        : `<span><i class="dr-l-barre"></i>A (désintégrations par seconde)</span>${st.lnN ? `<span><s class="dr-s-ln"></s>λN</span>` : ''}${st.theo ? '<span><s class="dr-s-theo"></s>courbe théorique</span>' : ''}`;
      // équation de la courbe théorique, en lettres puis avec les valeurs de N₀ et de λ
      const lam = lamEff(), l = fmt(lam, lam < 0.1 ? 2 : st.des ? 3 : 2), expo = EXP(`−${l}${NB}t`);
      $('equation').innerHTML = !st.theo ? '' : st.vue === 'N'
        ? `<span>N(t) = N<sub>0</sub>${NB}${EXP('−λt')}</span><span>N(t) = ${ent(st.N0)} × ${expo}</span>`
        : `<span>A(t) = λN<sub>0</sub>${NB}${EXP('−λt')}</span><span>A(t) = ${fmt(lam * st.N0, 3)} × ${expo}</span>`;
    }
    function compteurs() {
      const n = st.N[st.t];
      $('compteurs').innerHTML = `<span>t${NB}=${NB}<b>${st.t}${NB}s</b></span><span>N${NB}=${NB}<b>${ent(n)}</b> restants</span><span><b>${ent(st.N0 - n)}</b> désintégrés</span>`
        + (st.t > 0 ? `<span>A${NB}=${NB}<b>${st.A[st.t]}${NB}Bq</b>${C.tel() ? '' : ' (dernière seconde)'}</span>` : '');
      const fini = n === 0;
      q('[data-b="pas"]').disabled = fini;
      q('[data-b="fin"]').disabled = fini;
      q('[data-b="lire"]').disabled = fini || reduit();
    }
    function valeurs() {
      const lam = lamEff(), th = t12();
      $('valeurs').innerHTML = st.des
        ? '<p>Chaque noyau est un dé, lancé toutes les secondes : il se désintègre quand il tombe sur le 6.</p>' : '';
      $('valeurs').innerHTML += `<p class="dr-grand">λ = <b>${st.des ? '1/6 ≈ ' : ''}${fmt(lam, 3)}${NB}s<sup>−1</sup></b></p>
        <p class="dr-grand">t<sub>1/2</sub> = ln${NB}2 / λ = <b>${fmt(th, 3)}${NB}s</b></p>`;
      const cur = $('curseur');
      if (st.regle === 'lam') {
        cur.min = 0.02; cur.max = 0.7; cur.step = 0.01; cur.value = st.lam;
        $('nomCurseur').innerHTML = 'Constante radioactive λ'; cur.setAttribute('aria-label', 'Constante radioactive λ');
        $('valCurseur').innerHTML = `${fmt(st.lam, 2)}${NB}s<sup>−1</sup>`;
      } else {
        cur.min = 1; cur.max = 35; cur.step = 0.5; cur.value = Math.round(LN2 / st.lam * 2) / 2;
        $('nomCurseur').innerHTML = 'Demi-vie t<sub>1/2</sub>'; cur.setAttribute('aria-label', 'Demi-vie');
        $('valCurseur').innerHTML = `${fmt(LN2 / st.lam, 3)}${NB}s`;
      }
      $('blocLam').style.display = st.des ? 'none' : '';
    }
    function segments() {
      const val = { N0: String(st.N0), des: String(st.des), regle: st.regle, symb: st.symb ? '1' : '0', vit: String(st.vitesse), vue: st.vue, typ: String(st.lam) };
      qa('[data-seg]').forEach(g => g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === val[g.dataset.seg] ? 'true' : 'false')));
      qa('[data-c]').forEach(c => { c.checked = !!st[c.dataset.c]; });
      $('optN').style.display = st.vue === 'N' ? '' : 'none';
      $('optA').style.display = st.vue === 'A' ? '' : 'none';
      $('blocTirages').style.display = st.garder ? '' : 'none';
    }
    function panneauGraphe() {
      const v = aT12();
      if (st.garder && v.length >= 2) {
        const mi = Math.min(...v), ma = Math.max(...v), rel = (ma - mi) / (st.N0 / 2);
        $('ecart').innerHTML = `${series().length} tirages. À t${NB}=${NB}t<sub>1/2</sub>${NB}=${NB}${fmt(t12(), 3)}${NB}s, N va de ${ent(mi)} à ${ent(ma)} (N<sub>0</sub>/2${NB}=${NB}${ent(st.N0 / 2)}) : écart de <b>${Math.round(rel * 100)}${NB}%</b> de N<sub>0</sub>/2.`;
        if (v.length >= 5) st.ecarts[st.N0] = rel;
      } else $('ecart').innerHTML = st.garder ? 'Fais « Nouveau tirage » ou « +' + NB + '5 tirages » pour superposer des tirages.' : '';
    }

    function tout() {
      legendes(); compteurs(); valeurs(); segments(); panneauGraphe();
      dessinerCases(); dessinerGraphe();
      D.verifier(st);
    }

    /* ---------- Actions ---------- */
    let minuteur = null, jeton = 0;
    function clignoter() {
      if (reduit() || !st.juste.length) { flash.on = false; dessinerCases(); return; }
      const mien = ++jeton;
      flash = { on: true, phase: 0 };
      const suite = () => {
        if (mien !== jeton) return;
        flash.phase++;
        if (flash.phase >= 4) flash.on = false;
        dessinerCases();
        if (flash.on) setTimeout(suite, 110);
      };
      dessinerCases();
      setTimeout(suite, 110);
    }
    function iterer() {
      if (!pas()) { pause(); return; }
      st.sel = null;
      if (st.attente4 != null && st.t === 1 && st.sig1 !== st.attente4) { st.deuxTirages = true; C.message('Ce ne sont pas les mêmes noyaux qui se sont désintégrés : on ne peut pas prévoir lequel se désintègre.', 'ok'); }
      if (st.attente4 != null && st.t >= 1) st.attente4 = null;
      tout(); clignoter();
      if (st.N[st.t] === 0) { pause(); C.message(`Tous les noyaux se sont désintégrés au bout de ${st.t}${NB}s.`); }
    }
    function terminer() {
      pause();
      while (st.N[st.t] > 0 && st.t < 4000) pas();
      st.juste = []; flash.on = false; st.sel = null;
      tout();
    }
    function lire() {
      if (minuteur) { pause(); return; }
      if (reduit()) return;
      q('[data-b="lire"]').textContent = '❚❚ Pause';
      const boucle = () => { iterer(); if (minuteur) minuteur = setTimeout(boucle, 700 / st.vitesse); };
      minuteur = setTimeout(boucle, 0);
    }
    function pause() {
      if (minuteur) clearTimeout(minuteur);
      minuteur = null;
      const b = q('[data-b="lire"]');
      if (b) b.textContent = '▶ Lecture';
    }
    function recommencer() {
      pause(); depart(); jeton++; flash.on = false;
      C.message('Même tirage rejoué : à chaque itération, ce sont les mêmes noyaux qui se désintègrent.');
      tout();
    }
    function nouveauTirage() {
      pause();
      if (st.t >= 1) st.attente4 = st.sig1;
      if (st.garder && st.t > 0) st.tirages.push({ N: st.N.slice() });
      st.graine = nouvelleGraine(); depart(); jeton++; flash.on = false;
      C.message(st.attente4 != null ? 'Nouveau tirage, même réglage : fais une itération et compare les noyaux qui se désintègrent.' : '');
      tout();
    }
    // changement de réglage : nouvelle simulation, tirages effacés
    function regler(o) {
      pause();
      if (o.N0 != null) st.N0 = o.N0;
      if (o.lam != null) st.lam = Math.min(0.7, Math.max(0.0198, o.lam));
      if (o.des != null) st.des = o.des;
      st.tirages = []; st.attente4 = null;
      st.graine = nouvelleGraine(); depart(); jeton++; flash.on = false;
      C.message('');
      tout();
      if (questions) questions.maj();
    }
    function cinqTirages() {
      for (let i = 0; i < 5; i++) st.tirages.push({ N: simuler(st.N0, lamEff(), nouvelleGraine()) });
      tout();
    }

    q('[data-b="pas"]').onclick = () => { pause(); iterer(); };
    q('[data-b="lire"]').onclick = lire;
    q('[data-b="fin"]').onclick = terminer;
    q('[data-b="zero"]').onclick = recommencer;
    q('[data-b="tirage"]').onclick = nouveauTirage;
    q('[data-b="cinq"]').onclick = cinqTirages;
    q('[data-b="effacer"]').onclick = () => { st.tirages = []; tout(); };
    qa('[data-seg]').forEach(g => g.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        const v = b.dataset.v;
        switch (g.dataset.seg) {
          case 'N0': regler({ N0: Number(v) }); break;
          case 'des': regler({ des: Number(v) }); break;
          case 'typ': regler({ lam: Number(v) }); break;
          case 'regle': st.regle = v; tout(); break;
          case 'symb': st.symb = v === '1'; tout(); break;
          case 'vit': st.vitesse = Number(v); tout(); break;
          case 'vue': st.vue = v; st.sel = null; C.message(''); if (v === 'A' && st.t >= 10) st.vuA = true; tout(); break;
        }
      };
    }));
    qa('[data-c]').forEach(c => { c.onchange = () => { st[c.dataset.c] = c.checked; tout(); }; });
    // curseur λ ou t½ (nouvelle simulation au relâchement)
    const cur = $('curseur');
    cur.addEventListener('input', () => {
      const v = Number(cur.value);
      const lam = st.regle === 'lam' ? v : LN2 / v;
      $('valCurseur').innerHTML = st.regle === 'lam' ? `${fmt(v, 2)}${NB}s<sup>−1</sup>` : `${fmt(v, 3)}${NB}s`;
      const [bl, bt] = $('valeurs').querySelectorAll('b');
      bl.innerHTML = `${fmt(lam, 3)}${NB}s<sup>−1</sup>`; bt.innerHTML = `${fmt(LN2 / lam, 3)}${NB}s`;
    });
    cur.addEventListener('change', () => { const v = Number(cur.value); regler({ lam: st.regle === 'lam' ? v : LN2 / v }); });

    /* ---------- Défis « À essayer » ---------- */
    const mesures = () => {
      const m = st.t12mes[cleLam()] || {};
      const k = Object.keys(m).map(Number).sort((a, b) => a - b);
      return k.length ? k.map(n => `N<sub>0</sub>${NB}=${NB}${ent(n)} : ${fmt(m[n], 2)}${NB}s`).join(' ; ') : 'aucune';
    };
    const QA = { q: 'Quand N est divisé par 2, le nombre de désintégrations par seconde :', o: [['a', 'est divisé par 2 environ'], ['b', 'reste le même'], ['c', 'double']], bonne: 'a',
      d: { b: 'Compare la hauteur des barres au début et quand il ne reste que la moitié des noyaux : elle a changé.', c: 'S\'il reste moins de noyaux, il ne peut pas y avoir plus de désintégrations par seconde : compare la hauteur des barres.' } };
    QA.o = melanger(QA.o);
    const LISTE = [
      { t: `Affiche l'<b>activité A(t)</b> avec λN et fais au moins 10 itérations (N<sub>0</sub>${NB}≥${NB}400). ${QA.q}`, q: QA, ok: e => e.vuA && e.N0 >= 400 && e.reps.qa,
        preparer: () => { st.vue = 'A'; st.lnN = true; regler({ N0: 1000 }); C.onglet('graphe'); C.message('Lance la lecture et regarde les barres suivre λN.'); } },
      { t: `<b>Lis t<sub>1/2</sub></b> sur la courbe N(t) (quand N${NB}=${NB}N<sub>0</sub>/2), puis compare à ln${NB}2${NB}/${NB}λ.`, lire: true, ok: e => e.lu,
        preparer: () => { st.vue = 'N'; regler({ N0: 1000 }); C.message('Avance jusqu\'à ce qu\'il reste moins de la moitié des noyaux ; « Lecture de t½ » (onglet Graphe) aide à lire.'); } },
      { t: () => `Montre que la <b>demi-vie ne dépend pas de N<sub>0</sub></b> : avec le même λ, mesure t<sub>1/2</sub> pour deux valeurs de N<sub>0</sub>. Mesures : ${mesures()}.`,
        ok: e => Object.values(e.t12mes).some(m => Object.keys(m).length >= 2),
        preparer: () => { st.vue = 'N'; st.lect = true; regler({ N0: 400 }); C.message('Termine cette simulation, puis change N₀ et recommence.'); } },
      { t: `Fais une itération, puis <b>« Nouveau tirage »</b> et encore une itération : les mêmes noyaux se désintègrent-ils ? (« ↺ Recommencer » rejoue le même tirage.)`, ok: e => e.deuxTirages,
        preparer: () => { regler({ N0: 100 }); C.message('Fais une itération et repère les noyaux qui se désintègrent.'); } },
      { t: `Garde les tirages : fais au moins 5 tirages avec N<sub>0</sub>${NB}≤${NB}200, puis 5 avec N<sub>0</sub>${NB}≥${NB}1${NB}000. L'<b>écart à la loi diminue-t-il</b> quand N<sub>0</sub> est grand ?`,
        ok: e => Object.keys(e.ecarts).some(n => n <= 200) && Object.keys(e.ecarts).some(n => n >= 1000),
        preparer: () => { st.garder = true; st.vue = 'N'; regler({ N0: 100 }); C.onglet('graphe'); C.message('« +5 tirages » superpose cinq tirages complets.'); } },
      { t: `Avec N<sub>0</sub>${NB}≥${NB}400, avance jusqu'à <b>10 demi-vies</b> : que reste-t-il ?`, ok: e => e.dix,
        preparer: () => { st.vue = 'N'; st.demi = true; regler({ N0: 1000 }); C.message('Lance la lecture ou « Terminer », et regarde N après 10 demi-vies.'); } },
    ];
    LISTE.forEach(d => { if (typeof d.t === 'function') { const f = d.t; Object.defineProperty(d, 't', { get: f }); } });
    const D = defis($('defis'), LISTE, {
      bilan: 'Tous les défis sont réussis : ouvre le « Bilan ».',
      surReussite: ii => {
        const msgs = { 0: 'Les barres suivent λN : l\'activité est proportionnelle au nombre de noyaux restants, A' + NB + '=' + NB + 'λN.',
          2: 'Même demi-vie (au hasard près) : t½ ne dépend pas de N₀.',
          4: `Plus N<sub>0</sub> est grand, plus les tirages restent proches de la loi.`,
          5: `Après 10 demi-vies il reste N<sub>0</sub>${NB}/${NB}2<sup>10</sup>${NB}≈${NB}N<sub>0</sub>${NB}/${NB}1${NB}000 : presque plus rien.` };
        ii.forEach(i => { if (msgs[i]) C.message(msgs[i], 'ok'); });
      },
      apres: (i, zt, fait) => {
        const d = LISTE[i];
        if (fait) return;
        if (d.q && !st.reps.qa) {
          const box = document.createElement('div');
          box.className = 'dr-seg'; box.style.flexDirection = 'column'; box.style.alignItems = 'stretch';
          box.innerHTML = d.q.o.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="false" style="text-align:left">${l}</button>`).join('');
          zt.appendChild(box);
          box.querySelectorAll('button').forEach(b => {
            b.onclick = () => {
              if (b.dataset.v === d.q.bonne) { st.reps.qa = true; garder('reps', 'qa'); C.message(st.vuA ? 'Juste.' : 'Juste. Affiche maintenant l\'activité pendant au moins 10 itérations.', 'ok'); D.verifier(st); }
              else { b.disabled = true; C.message(`Ce n'est pas ça. ${d.q.d[b.dataset.v]}`, 'refus'); }
            };
          });
        }
        if (d.lire) {
          const box = document.createElement('div');
          box.className = 'dr-champ';
          box.innerHTML = `<label>t<sub>1/2</sub> lu${NB}≈ <input type="text" inputmode="decimal" autocomplete="off" aria-label="Demi-vie lue, en secondes"></label> s <button type="button" class="btn-small">Valider</button>`;
          zt.appendChild(box);
          const inp = box.querySelector('input');
          const valider = () => {
            const v = Number(inp.value.replace(',', '.').replace(/\s/g, ''));
            if (!isFinite(v) || !inp.value.trim()) { C.message('Écris la valeur lue, en secondes.', 'refus'); return; }
            if (st.t12exp == null) { C.message('Il reste encore plus de la moitié des noyaux : continue les itérations.', 'refus'); return; }
            if (Math.abs(v - st.t12exp) <= Math.max(1, 0.12 * st.t12exp)) {
              st.lu = true;
              C.message(`Juste : t<sub>1/2</sub>${NB}≈${NB}${fmt(v, 2)}${NB}s, et ln${NB}2${NB}/${NB}λ${NB}=${NB}0,693${NB}/${NB}${fmt(lamEff(), 3)}${NB}=${NB}${fmt(t12(), 3)}${NB}s : la lecture est proche de la valeur calculée (le hasard fait un petit écart).`, 'ok');
              D.verifier(st);
            } else C.message(`Ce n'est pas la valeur lue. Repère sur l'axe vertical N<sub>0</sub>/2${NB}=${NB}${ent(st.N0 / 2)}, va jusqu'à la courbe, puis descends sur l'axe des temps.`, 'refus');
          };
          box.querySelector('button').onclick = valider;
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') valider(); });
        }
      },
      maj: (i, zt) => {
        // texte du défi 3 : les mesures changent
        if (i === 2 && !D.faits[2]) { const p = zt.querySelector('p'); if (p) p.innerHTML = LISTE[2].t; }
      },
    });

    /* ---------- Questions du panneau ---------- */
    // d : explication propre à chaque mauvais choix
    const QUESTIONS = [
      { id: 'q1', q: 'Un noyau radioactif se désintègre :', o: [['a', 'à un instant qu\'on ne peut pas prévoir : c\'est aléatoire'], ['b', 'au bout d\'une durée fixe, la même pour tous les noyaux'], ['c', 'quand il a vieilli']], bonne: 'a',
        d: { b: 'Dans le simulateur, à chaque seconde, certains noyaux se désintègrent et d\'autres non : ils n\'ont pas tous la même durée de vie.',
          c: 'Un noyau ne vieillit pas : au début comme après 100 s, il a la même probabilité de se désintégrer pendant la seconde suivante.' },
        exp: 'La désintégration est spontanée et aléatoire : on connaît seulement la probabilité qu\'elle ait lieu.' },
      { id: 'q2', q: 'Un noyau qui ne s\'est pas désintégré pendant 20 s a, pour la seconde suivante, une probabilité de se désintégrer :', o: [['a', 'la même qu\'au début'], ['b', 'plus grande : il a vieilli'], ['c', 'plus petite']], bonne: 'a',
        d: { b: 'C\'est comme un dé : ne pas avoir fait de 6 pendant 20 lancers ne rend pas le 6 plus probable au lancer suivant.',
          c: 'Le noyau n\'est pas devenu plus solide : c\'est par hasard qu\'il ne s\'est pas encore désintégré.' },
        exp: 'Un noyau ne vieillit pas : sa probabilité de désintégration par unité de temps reste λ.' },
      { id: 'q3', q: 'La constante radioactive λ (en s<sup>−1</sup>) est :', o: [['a', 'la probabilité de désintégration d\'un noyau par unité de temps'], ['b', 'le nombre de noyaux désintégrés par seconde'], ['c', 'la durée au bout de laquelle un noyau se désintègre']], bonne: 'a',
        d: { b: 'Le nombre de noyaux désintégrés par seconde est l\'activité A : elle dépend du nombre de noyaux présents, pas λ.',
          c: 'λ s\'exprime en s<sup>−1</sup> : ce n\'est pas une durée. Et un noyau donné n\'a pas de durée de vie fixée à l\'avance.' },
        exp: 'λ est une probabilité par unité de temps ; elle ne dépend que du type de noyau.' },
      { id: 'q4', q: 'L\'activité A${NB}=${NB}−dN/dt d\'un échantillon :', o: [['a', 'est proportionnelle au nombre de noyaux restants : A' + NB + '=' + NB + 'λN'], ['b', 'reste constante'], ['c', 'augmente au cours du temps']], bonne: 'a',
        d: { b: `Regarde les barres de A(t) dans l'onglet Graphe : elles raccourcissent, car il reste de moins en moins de noyaux.`,
          c: `Le nombre de noyaux restants diminue : il y a donc de moins en moins de désintégrations par seconde.` },
        exp: `A${NB}=${NB}λN : quand N est divisé par 2, A aussi. Elle s'exprime en becquerels (1${NB}Bq${NB}=${NB}1 désintégration par seconde).` },
      { id: 'q5', q: 'Après n demi-vies, il reste :', o: [['a', `N<sub>0</sub>${NB}/${NB}2<sup>n</sup> noyaux`], ['b', `N<sub>0</sub>${NB}/${NB}(2n) noyaux`], ['c', 'plus aucun noyau dès n' + NB + '=' + NB + '2']], bonne: 'a',
        d: { b: `Après 3 demi-vies, on a divisé trois fois par 2, donc par 2${NB}×${NB}2${NB}×${NB}2${NB}=${NB}8, et pas par 2${NB}×${NB}3${NB}=${NB}6.`,
          c: `La deuxième demi-vie enlève la moitié des noyaux qui restent, pas la moitié de N<sub>0</sub> : après 2 demi-vies, il reste N<sub>0</sub>${NB}/${NB}4.` },
        exp: `À chaque demi-vie, le nombre de noyaux est divisé par 2 : N${NB}=${NB}N<sub>0</sub>${NB}/${NB}2<sup>n</sup>.` },
      { id: 'q6', nombre: true },
    ];
    QUESTIONS.forEach(x => { if (x.o) x.o = melanger(x.o); });      // un ordre par ouverture de la page
    QUESTIONS[3].q = QUESTIONS[3].q.replace(/\$\{NB\}/g, NB);
    const questions = (function () {
      const z = $('questions');
      function rendre() {
        const lam = lamEff();
        z.innerHTML = `<p class="dr-p">Réponds en t'aidant du simulateur.</p>` + QUESTIONS.map((x, i) => {
          if (x.nombre) {
            return `<div class="dr-question" data-q="${x.id}"><p><span class="dr-q-titre">${i + 1}.</span> Avec le réglage actuel, λ${NB}=${NB}${fmt(lam, 3)}${NB}s<sup>−1</sup>. Calcule la demi-vie t<sub>1/2</sub>${NB}=${NB}ln${NB}2${NB}/${NB}λ.</p>
              <div class="dr-champ"><label>t<sub>1/2</sub>${NB}= <input type="text" inputmode="decimal" autocomplete="off" aria-label="Demi-vie calculée, en secondes"></label> s <span class="calc-icone" role="img" aria-label="À calculer à la calculatrice" title="À calculer à la calculatrice"></span>
              <button type="button" class="btn-small">Valider</button></div><div class="dr-reponse" data-r>${st.reps.q6 ? '<b class="dr-ok">✓</b> Question réussie : refais-la avec ce réglage si tu veux.' : ''}</div></div>`;
          }
          const fait = st.reps[x.id];
          return `<div class="dr-question" data-q="${x.id}"><p><span class="dr-q-titre">${i + 1}.</span> ${x.q}</p>
            <div class="dr-seg">${x.o.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="false"${fait && v === x.bonne ? ' class="dr-juste"' : ''}>${l}</button>`).join('')}</div>
            <div class="dr-reponse" data-r>${fait ? `<b class="dr-ok">✓</b> ${x.exp}` : ''}</div></div>`;
        }).join('');
        QUESTIONS.forEach(x => {
          const bloc = z.querySelector(`[data-q="${x.id}"]`), rep = bloc.querySelector('[data-r]');
          if (x.nombre) {
            const inp = bloc.querySelector('input');
            const valider = () => {
              const v = Number(inp.value.replace(',', '.').replace(/\s/g, ''));
              if (!inp.value.trim() || !isFinite(v)) { rep.innerHTML = 'Écris un nombre.'; return; }
              const th = t12();
              if (Math.abs(v - th) <= 0.02 * th) { st.reps.q6 = true; garder('reps', 'q6'); rep.innerHTML = `<b class="dr-ok">✓ Juste :</b> t<sub>1/2</sub>${NB}=${NB}0,693${NB}/${NB}${fmt(lamEff(), 3)}${NB}=${NB}${fmt(th, 3)}${NB}s.`; }
              else if (Math.abs(v - lamEff() / LN2) <= 0.02 * lamEff() / LN2) rep.innerHTML = 'Tu as calculé λ / ln 2 : c\'est ln 2 qu\'on divise par λ.';
              else if (Math.abs(v - LN2 * lamEff()) <= 0.02) rep.innerHTML = 'Tu as multiplié : t½ = ln 2 / λ est un quotient.';
              else rep.innerHTML = `Ce n'est pas ça : calcule ln${NB}2${NB}/${NB}λ avec ln${NB}2${NB}≈${NB}0,693.`;
            };
            bloc.querySelector('button').onclick = valider;
            inp.addEventListener('keydown', e => { if (e.key === 'Enter') valider(); });
            return;
          }
          bloc.querySelectorAll('.dr-seg button').forEach(b => {
            b.onclick = () => {
              if (st.reps[x.id]) return;
              if (b.dataset.v === x.bonne) { st.reps[x.id] = true; garder('reps', x.id); b.classList.add('dr-juste'); rep.innerHTML = `<b class="dr-ok">✓</b> ${x.exp}`; }
              else { b.disabled = true; rep.innerHTML = `<b>Ce n'est pas ça.</b> ${x.d[b.dataset.v]}`; }
            };
          });
        });
      }
      rendre();
      // la question 6 dépend du réglage : son texte suit λ
      return { maj: () => { if (!st.reps.q6) rendre(); else rendre(); } };
    })();

    /* ---------- Départ ---------- */
    depart();
    if (reduit()) C.message('Animations réduites : avance avec « Itération suivante » ou « Terminer ».');
    if (window.ResizeObserver) new ResizeObserver(() => { dessinerCases(); dessinerGraphe(); }).observe(C.fig);
    else addEventListener('resize', () => { dessinerCases(); dessinerGraphe(); });
    tout();
    setTimeout(tout, 0);
    Object.assign(api, { iterer, terminer, nouveauTirage, recommencer, regler, C });
  }

  const api = { st, monter, simuler, hasard, t12, lamEff };
  return api;
})();
