/* ============================================================
   Simulateur « charge et décharge d'un condensateur » (module 3), sur un écran.
   Figure : le montage (schéma MONTAGE : générateur E, interrupteur trois voies K ou générateur de tension
   en créneaux, résistance R, condensateur C, voie CH1 de l'oscilloscope aux bornes de C), avec les charges
   des armatures et le courant animés (points qui avancent dans le sens du courant, vitesse ∝ |i|),
   et le graphique u_C(t) (en option u_R(t) et i(t), et e(t) en créneaux) qui se trace en direct.
   Calcul : solution exacte de du_C/dt + u_C/τ = u_G/τ sur chaque phase,
     u_C(t) = u_f + (u_0 − u_f) e^(−t/τ), u_f = E (position 1) ou 0 (position 2) ;
     u_R = u_G − u_C ; i = u_R / R. Créneaux : même solution, demi-période par demi-période.
   Interrupteur : on le touche sur le schéma (ou bouton « Basculer K ») ; chaque bascule démarre une nouvelle
   acquisition à t = 0, à partir de la tension du moment. Changer R, C ou E reprend la phase depuis son début :
   l'ancienne courbe reste en tirets pour comparer.
   Fenêtre de temps : 6 graduations d'un pas de 1, 2 ou 5 × 10ⁿ s, au moins égal à τ ; elle se parcourt en
   5 s (vitesse × 0,5, × 1 ou × 2).
   Outils de lecture (onglet Outils, interrupteur trois voies) : tangente à l'origine (glissée au doigt ; son
   intersection avec l'asymptote u = u_f est lue), droite horizontale u = constante (méthode des 63 % ou
   des 37 % : on la glisse, l'abscisse où la courbe la coupe est lue), asymptote, valeur à t = 0, repère 5τ.
   Mode « À trouver » : R ou C inconnue (tirée au hasard), à retrouver à partir de τ lu.
   Défis (dans n'importe quel ordre) : τ par la tangente (3 %), τ par 63 %, τ = RC (calcul), doubler R et
   comparer, C inconnue, régime permanent (5τ), décharge : 37 %.
   Mouvement réduit : chaque acquisition est tracée en entier d'un coup, le courant est figuré par des flèches fixes.
   CRC.simRC(zone)   construit la page (cadre CRC.cadre, défis CRC.defis : sim.js)
   ============================================================ */
(function () {
  'use strict';
  const CRC = window.CRC;
  const NB = '\u00a0';
  const { fmt, cs, fr, COUL, txt, f1, POLICE, ENCRE, ENCRE2, ENCRE3 } = CRC;
  const VR = [1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5];                  // résistances (Ω)
  const VC = [1e-6, 2e-6, 5e-6, 1e-5, 2e-5, 5e-5, 1e-4];           // capacités (F)
  const VF = [.1, .2, .5, 1, 2, 5, 10, 20, 50];                     // fréquences du générateur en créneaux (Hz)
  const DUREE = 5;                                                  // durée réelle d'une fenêtre (s), vitesse × 1
  const resTxt = R => (R >= 1e3 ? `${fmt(R / 1e3)}${NB}kΩ` : `${fmt(R)}${NB}Ω`);
  const capTxt = C => `${fmt(+(C * 1e6).toPrecision(3))}${NB}µF`;
  // durée écrite en ms ou en s
  const tTxt = (t, n) => (t < 1 ? `${cs(t * 1e3, n || 3)}${NB}ms` : `${cs(t, n || 3)}${NB}s`);
  const pasJoli = v => { const p = Math.pow(10, Math.floor(Math.log10(v) + 1e-9)), r = v / p; return (r <= 1 + 1e-9 ? 1 : r <= 2 + 1e-9 ? 2 : r <= 5 + 1e-9 ? 5 : 10) * p; };
  const etiq = (x, y, s, o) => txt(x, y, s, o).replace('<text ', '<text paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round" ');
  const ind = (b, i) => `${b}<tspan font-size="9" dy="3">${i}</tspan><tspan dy="-3"> </tspan>`;

  function simRC(zone) {
    const bilanHTML = `<div class="crc-bilan">
      <div class="cle"><p>Charge (position 1)${NB}: <span class="crc-nobr">u<sub>C</sub>${NB}=${NB}E(1${NB}−${NB}e<sup>−t/τ</sup>)</span>${NB}; décharge (position 2)${NB}: <span class="crc-nobr">u<sub>C</sub>${NB}=${NB}E${NB}e<sup>−t/τ</sup></span>, avec <span class="crc-nobr">τ${NB}=${NB}RC</span>.</p></div>
      <div class="cle"><p>La <b>tangente à l'origine</b> coupe l'asymptote (charge) ou l'axe des temps (décharge) en t${NB}=${NB}τ. À t${NB}=${NB}τ${NB}: u<sub>C</sub>${NB}=${NB}0,63${NB}E en charge, 0,37${NB}E en décharge.</p></div>
      <div class="cle"><p>Au bout de <b>5τ</b>, la charge ou la décharge est faite à plus de 99${NB}%${NB}: régime permanent, i${NB}=${NB}0.</p></div>
      <div class="cle"><p>Si R ou C double, τ double${NB}: la charge dure deux fois plus longtemps. E ne change pas τ.</p></div></div>`;
    const C_ = CRC.cadre(zone, {
      badge: 'MODULE 3 · SIMULATEUR', titre: 'Charge et décharge d\'un condensateur', cls: 'crc-rcsim',
      bande: `<div class="crc-ligne"><div class="crc-seg" data-a="mode" role="group" aria-label="Montage">${[['inv', 'Interrupteur K'], ['cren', 'Créneaux']].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === 'inv'}">${n}</button>`).join('')}</div>
        <button type="button" class="btn-primary" data-a="basculer">Basculer K</button></div>`,
      bas: `<div class="crc-bande" data-a="valeurs" aria-live="polite"></div>
        <div class="crc-anim-ctrl"><button type="button" class="btn-primary crc-lire" data-a="lire">Pause</button>
        <span class="crc-seg" data-a="vit">${[['0.5', '×' + NB + '0,5'], ['1', '×' + NB + '1'], ['2', '×' + NB + '2']].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === '1'}">${n}</button>`).join('')}</span>
        <button type="button" class="btn-secondary" data-a="zero" aria-label="Recommencer">↺<span class="crc-pas-tel"> Recommencer</span></button></div>`,
      onglets: [
        { id: 'reg', nom: 'Réglages', sections: ['reg'] },
        { id: 'outils', nom: 'Outils', sections: ['outils'] },
        { id: 'defis', nom: 'Défis', sections: ['defis'] },
        { id: 'bilan', nom: 'Bilan', sections: ['bilan'] },
      ],
      sections: [
        { id: 'reg', html: `<div class="crc-reglages">
            ${CRC.reglage({ id: 'R', nom: 'Résistance R', min: 0, max: VR.length - 1, pas: 1, val: 3 })}
            ${CRC.reglage({ id: 'C', nom: 'Capacité C', min: 0, max: VC.length - 1, pas: 1, val: 3 })}
            ${CRC.reglage({ id: 'E', nom: 'Tension E', min: 1, max: 12, pas: .5, val: 5 })}
            <div data-a="blocF">${CRC.reglage({ id: 'f', nom: 'Fréquence f', min: 0, max: VF.length - 1, pas: 1, val: 3 })}</div></div>
          <span class="crc-lab">Courbes</span>
          <div class="crc-ligne"><label class="crc-cocher"><input type="checkbox" data-c="uR"> <span>u<sub>R</sub>(t)</span></label><label class="crc-cocher"><input type="checkbox" data-c="i"> i(t)</label><label class="crc-cocher"><input type="checkbox" data-c="fant" checked> <span>courbe précédente</span></label></div>
          <span class="crc-lab">Mode « À trouver »</span>
          <div class="crc-seg" data-a="cache">${[['', 'Tout visible'], ['R', 'R inconnue'], ['C', 'C inconnue']].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === ''}">${n}</button>`).join('')}</div>
          <div data-a="trouver"></div>` },
        { id: 'outils', html: `<p class="crc-p crc-petit" data-a="outilsNote">Outils de lecture sur la courbe de l'acquisition en cours (interrupteur trois voies).</p>
          <label class="crc-cocher"><input type="checkbox" data-o2="tan"> Tangente à l'origine (glisse-la sur le graphique)</label>
          <label class="crc-cocher"><input type="checkbox" data-o2="hl"> Droite u${NB}=${NB}constante (63${NB}% ou 37${NB}%)</label>
          <label class="crc-cocher"><input type="checkbox" data-o2="asy"> Asymptote</label>
          <label class="crc-cocher"><input type="checkbox" data-o2="v0"> Valeur à t${NB}=${NB}0</label>
          <label class="crc-cocher"><input type="checkbox" data-o2="cinq"> Repère 5τ</label>
          <div class="crc-p" data-a="lectures" aria-live="polite"></div>` },
        { id: 'defis', html: '<div data-a="zoneDefis"></div>' },
        { id: 'bilan', html: bilanHTML },
      ],
    });
    const $ = C_.$;
    C_.fig.innerHTML = `<div class="crc-rc"><div class="crc-rc-sch"><div class="crc-rc-boite" data-a="boite"><div class="crc-rc-ms" data-a="ms"></div><svg class="crc-rc-sur" data-a="sur" aria-hidden="true"></svg></div></div>
      <div class="crc-rc-gr" data-a="gr"></div></div>`;

    /* ---------- état ---------- */
    const st = { mode: 'inv', pos: 2, R: 1e4, C: 1e-5, E: 5, f: 1, enMarche: !CRC.reduit(), vit: 1, cache: '', cacheV: null,
      opt: { uR: false, i: false, fant: true }, outils: { tan: false, hl: false, asy: false, v0: false, cinq: false }, pente: null, hl: null, s: 0 };
    let acq = null, fantome = null;
    const tau = () => st.R * st.C;
    // nouvelle acquisition (interrupteur trois voies) : à partir de u0, vers uf
    function nouvelle(u0, garderFantome) {
      if (acq && garderFantome) fantome = Object.assign({}, acq);
      const T = tau(), pas = pasJoli(T);
      acq = { u0, uf: st.pos === 1 ? st.E : 0, E: st.E, R: st.R, C: st.C, tau: T, pos: st.pos, fen: 6 * pas, pas, t: CRC.reduit() ? 6 * pas : 0 };
      st.pente = .6 * (acq.uf - acq.u0) / T;                     // tangente de départ : pas encore la bonne
      st.hl = st.hl == null ? .5 * st.E : Math.min(st.hl, st.E);
    }
    // créneaux : acquisition sur deux périodes, à partir de u0 (générateur à E au début)
    function nouvelleCren(u0, garderFantome) {
      if (acq && garderFantome) fantome = Object.assign({}, acq);
      const T = 1 / st.f;
      acq = { cren: true, u0, E: st.E, R: st.R, C: st.C, tau: tau(), T, fen: 2 * T, pas: 2 * T / 8, t: CRC.reduit() ? 2 * T : 0 };
    }
    // tension u_C, tension du générateur u_G à la date t de l'acquisition a
    function uC(a, t) {
      if (!a.cren) return a.uf + (a.u0 - a.uf) * Math.exp(-t / a.tau);
      let u = a.u0, d = 0; const h = a.T / 2;
      for (let k = 0; ; k++) {
        const uf = k % 2 ? 0 : a.E;
        if (t <= d + h) return uf + (u - uf) * Math.exp(-(t - d) / a.tau);
        u = uf + (u - uf) * Math.exp(-h / a.tau); d += h;
      }
    }
    const uG = (a, t) => (a.cren ? (Math.floor(t / (a.T / 2)) % 2 ? 0 : a.E) : a.pos === 1 ? a.E : 0);
    const iDe = (a, t) => (uG(a, t) - uC(a, t)) / a.R;

    /* ---------- réglages ---------- */
    const R_ = CRC.lierReglages(zone, {
      R: { aff: k => (st.cache === 'R' ? '?' : resTxt(VR[k])) }, C: { aff: k => (st.cache === 'C' ? '?' : capTxt(VC[k])) },
      E: { aff: v => `${fmt(v, 1)}${NB}V` }, f: { aff: k => `${fmt(VF[k])}${NB}Hz` },
    }, v => {
      st.R = st.cache === 'R' ? st.cacheV : VR[v.R]; st.C = st.cache === 'C' ? st.cacheV : VC[v.C]; st.E = v.E; st.f = VF[v.f];
      reprendre();
    });
    // un réglage a changé : la phase reprend depuis son début, l'ancienne courbe reste en tirets
    function reprendre() {
      if (st.mode === 'cren') nouvelleCren(0, true);
      else nouvelle(acq.pos === st.pos ? (acq.u0 === acq.E && acq.pos === 2 ? st.E : Math.min(acq.u0, st.E)) : 0, true);
      schema(); dessiner(); verifier();
    }
    const presser = (bloc, k) => $(bloc).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k) ? 'true' : 'false'));
    $('vit').querySelectorAll('button').forEach(b => { b.onclick = () => { st.vit = +b.dataset.k; presser('vit', b.dataset.k); }; });
    $('lire').onclick = () => { st.enMarche = !st.enMarche; majLire(); };
    const majLire = () => { $('lire').textContent = st.enMarche ? 'Pause' : 'Lecture'; };
    $('zero').onclick = () => {
      fantome = null;
      if (st.mode === 'cren') nouvelleCren(0); else { st.pos = 2; nouvelle(0); }
      C_.message(st.mode === 'cren' ? '' : 'Condensateur déchargé. Touche l\'interrupteur K pour le charger.');
      schema(); dessiner(); verifier();
    };
    zone.querySelectorAll('[data-c]').forEach(c => c.addEventListener('change', () => { st.opt[c.dataset.c] = c.checked; dessiner(); }));
    zone.querySelectorAll('[data-o2]').forEach(c => c.addEventListener('change', () => { st.outils[c.dataset.o2] = c.checked; dessiner(); verifier(); }));
    $('mode').querySelectorAll('button').forEach(b => { b.onclick = () => choisirMode(b.dataset.k); });
    function choisirMode(m) {
      st.mode = m; presser('mode', m);
      $('basculer').hidden = m === 'cren';
      $('blocF').hidden = m !== 'cren';
      fantome = null;
      if (m === 'cren') nouvelleCren(0); else { st.pos = 2; nouvelle(0); }
      $('outilsNote').innerHTML = m === 'cren' ? 'En créneaux, les outils de lecture ne sont pas disponibles : passe à l\'interrupteur trois voies.' : 'Outils de lecture sur la courbe de l\'acquisition en cours (interrupteur trois voies).';
      C_.message(m === 'cren' ? 'Le générateur passe de E à 0 à chaque demi-période : charge, puis décharge.' : 'Condensateur déchargé. Touche l\'interrupteur K pour le charger.');
      schema(); dessiner(); verifier();
    }
    // bascule de l'interrupteur : nouvelle acquisition à partir de la tension du moment
    function basculer() {
      if (st.mode !== 'inv') return;
      const u = uC(acq, acq.t);
      st.pos = st.pos === 1 ? 2 : 1;
      nouvelle(u, true);
      C_.message(st.pos === 1 ? 'Position 1 : le générateur charge le condensateur.' : 'Position 2 : le condensateur se décharge dans R.');
      if (!st.enMarche && !CRC.reduit()) { st.enMarche = true; majLire(); }
      schema(); dessiner(); verifier();
    }
    $('basculer').onclick = basculer;

    /* ---------- mode « À trouver » ---------- */
    let trouve = { R: false, C: false };
    $('cache').querySelectorAll('button').forEach(b => { b.onclick = () => cacher(b.dataset.k); });
    function cacher(k) {
      st.cache = k; presser('cache', k);
      zone.querySelector('[data-r="R"]').disabled = k === 'R';
      zone.querySelector('[data-r="C"]').disabled = k === 'C';
      const v = R_.lire();
      if (k === 'R') st.cacheV = CRC.hasard(VR.filter(x => x !== st.R)); else if (k === 'C') st.cacheV = CRC.hasard(VC.filter(x => x !== st.C)); else st.cacheV = null;
      st.R = k === 'R' ? st.cacheV : VR[v.R]; st.C = k === 'C' ? st.cacheV : VC[v.C];
      $('trouver').innerHTML = k ? `<p class="crc-p crc-petit">Lis τ sur la courbe (onglet Outils), puis déduis ${k} de τ${NB}=${NB}RC.</p>
        <div class="crc-at-champs">${k}${NB}=${NB}<span data-a="champT"></span>${k === 'R' ? 'kΩ' : 'µF'} <button type="button" class="btn-small" data-a="okT">Valider</button></div>` : '';
      if (k) {
        const ch = CRC.champ({ signe: false, petit: true, aria: k === 'R' ? 'Résistance en kilohms' : 'Capacité en microfarads' });
        $('champT').appendChild(ch.el);
        $('okT').onclick = () => {
          const v2 = CRC.lire(ch.input.value), vrai = k === 'R' ? st.cacheV / 1e3 : st.cacheV * 1e6;
          if (isNaN(v2)) { C_.message('Écris un nombre.', 'refus'); return; }
          if (Math.abs(v2 - vrai) <= .05 * vrai) { trouve[k] = true; C_.message(`Juste : ${k}${NB}=${NB}${k === 'R' ? resTxt(st.cacheV) : capTxt(st.cacheV)}.`, 'ok'); verifier(); }
          else C_.message(`Ce n'est pas ça. ${k === 'R' ? 'R = τ / C' : 'C = τ / R'}, τ en s, ${k === 'R' ? 'C en F' : 'R en Ω'}.`, 'refus');
        };
      }
      R_.lire();
      reprendre();
    }

    /* ---------- schéma : MONTAGE, puis charges et courant par-dessus ---------- */
    let circ = null;
    function schema() {
      const tR = st.cache === 'R' ? 'R = ?' : `R = ${resTxt(st.R)}`, tC = st.cache === 'C' ? 'C = ?' : capTxt(st.C);
      circ = st.mode === 'cren' ? CRC.circuit('creneau', { E: true, i: true, uC: true, C: tC }) : CRC.circuit('inverseur', { E: true, i: true, uC: true, voie: true, position: st.pos, C: tC, points: false });
      // valeur de R sous la résistance (dans le rectangle, elle serait illisible)
      circ.textes.push(st.mode === 'cren' ? { x: 130, y: 48, t: tR, a: 'middle' } : { x: 158, y: 60, t: tR, a: 'middle' });
      MONTAGE.schema($('ms'), circ, { etats: circ.etats || {} });
      $('sur').setAttribute('viewBox', `0 0 ${circ.vb[0]} ${circ.vb[1]}`);
      placerSchema();
    }
    // la boîte du schéma garde les proportions du viewBox dans la place disponible
    function placerSchema() {
      if (!circ) return;
      const p = $('boite').parentNode, W = p.clientWidth, H = p.clientHeight, r = circ.vb[0] / circ.vb[1];
      const w = Math.min(W, H * r);
      $('boite').style.width = w + 'px'; $('boite').style.height = (w / r) + 'px';
    }
    // chemins du courant (sens positif de i) dans le repère du schéma
    function chemin() {
      if (st.mode === 'cren') return [[40, 92], [40, 30], [220, 30], [220, 130], [40, 130], [40, 92]];
      if (st.pos === 1) return [[34, 112], [34, 30], [80, 30], [108, 40], [236, 40], [236, 155], [34, 155], [34, 112]];
      return [[80, 155], [80, 50], [108, 40], [236, 40], [236, 155], [80, 155]];
    }
    function longueur(p) { let L = 0; for (let k = 1; k < p.length; k++) L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); return L; }
    function pointA(p, s) {
      for (let k = 1; k < p.length; k++) {
        const l = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
        if (s <= l) return [p[k - 1][0] + (p[k][0] - p[k - 1][0]) * s / l, p[k - 1][1] + (p[k][1] - p[k - 1][1]) * s / l];
        s -= l;
      }
      return p[p.length - 1];
    }
    function dessinerSur() {
      if (!acq || !circ) return;
      const u = uC(acq, acq.t), i = iDe(acq, acq.t), imax = acq.E / acq.R;
      // armatures : signes + et − en nombre proportionnel à u_C
      const cap = st.mode === 'cren' ? { x: 220, y: 80 } : { x: 236, y: 100 };
      const n = Math.round(Math.min(1, Math.abs(u) / 12) * 6 + (Math.abs(u) > .05 ? .5 : 0));
      let s = '';
      for (let k = 0; k < n; k++) {
        const x = cap.x - 10 + (n > 1 ? 20 * k / (n - 1) : 10);
        s += `<text x="${f1(x)}" y="${f1(cap.y - 8)}" font-size="9" font-weight="800" text-anchor="middle" fill="${u >= 0 ? COUL.plus : COUL.moins}" font-family="${POLICE}">${u >= 0 ? '+' : '−'}</text>`;
        s += `<text x="${f1(x)}" y="${f1(cap.y + 15)}" font-size="9" font-weight="800" text-anchor="middle" fill="${u >= 0 ? COUL.moins : COUL.plus}" font-family="${POLICE}">${u >= 0 ? '−' : '+'}</text>`;
      }
      // courant : points le long du chemin (ou flèches fixes si moins d'animations), rien si i ≈ 0
      if (Math.abs(i) > imax * .01) {
        const p = chemin(), L = longueur(p), pas = 16, sg = Math.sign(i);
        const g = st.mode === 'cren' ? { gx: 40, gy: 80 } : { gx: 34, gy: 100 }, [rx, ry] = st.mode === 'cren' ? [130, 30] : [158, 40];   // générateur, résistance : pas de points dedans
        if (CRC.reduit()) {
          [.18, .45, .72].forEach(f => {
            const a = pointA(p, L * f), b = pointA(p, L * f + 8 * sg);
            s += CRC.fl(a[0] - (b[0] - a[0]), a[1] - (b[1] - a[1]), b[0], b[1], COUL.i, { ep: 2, lt: 6 });
          });
        } else {
          for (let d = (st.s % pas + pas) % pas; d < L; d += pas) {
            const [x, y] = pointA(p, d);
            if (Math.hypot(x - cap.x, y - cap.y) < 15 || Math.hypot(x - g.gx, y - g.gy) < 13 || (Math.abs(x - rx) < 23 && Math.abs(y - ry) < 8)) continue;
            s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="${COUL.i}" opacity="${f1(.35 + .65 * Math.min(1, Math.abs(i) / imax))}"/>`;
          }
        }
      }
      // zone à toucher : l'interrupteur
      if (st.mode === 'inv') s += '<rect data-k="K" x="66" y="18" width="52" height="44" rx="8" fill="transparent" style="cursor:pointer"/>';
      $('sur').innerHTML = s;
    }
    $('sur').addEventListener('pointerdown', ev => { if (ev.target.dataset.k === 'K') { ev.preventDefault(); basculer(); } });

    /* ---------- graphique ---------- */
    let G = null;                                                   // géométrie du graphique (pour le doigt)
    function dessiner() {
      dessinerSur();
      const box = $('gr'), W = box.clientWidth, H = box.clientHeight;
      if (!W || !H || !acq) return;
      const a = acq, fen = a.fen, Emax = Math.max(a.E, fantome ? fantome.E : 0);
      const pasY = Emax <= 3 ? .5 : Emax <= 6 ? 1 : 2, yMax = Math.ceil(Emax * 1.12 / pasY) * pasY;
      // partie négative seulement si u_R ou i deviennent négatives (décharge)
      const neg = (st.opt.uR || st.opt.i) && (a.cren || a.uf < a.u0 - 1e-9), yMin = neg ? -yMax : 0;
      const ms = fen < 1.5, eT = ms ? 1e3 : 1;
      const mg = 40, md = st.opt.i ? 44 : 16, mh = 18, mb = 26;
      const X = t => mg + t / fen * (W - mg - md), Y = u => H - mb - (u - yMin) / (yMax - yMin) * (H - mb - mh);
      G = { X, Y, fen, yMin, yMax, mg, md, mh, mb, W, H, t: x => (x - mg) / (W - mg - md) * fen, u: y => yMin + (H - mb - y) / (H - mb - mh) * (yMax - yMin) };
      let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="10"/>`;
      // quadrillage
      const nX = Math.round(fen / a.pas);
      for (let k = 0; k <= nX * 5; k++) { const x = X(k * a.pas / 5); s += `<line x1="${f1(x)}" y1="${f1(Y(yMax))}" x2="${f1(x)}" y2="${f1(Y(yMin))}" stroke="${COUL.grille}" stroke-width="${k % 5 ? .5 : 1}"/>`; }
      for (let v = yMin; v <= yMax + 1e-9; v += pasY / 2) { const y = Y(v), maj = Math.abs(v / pasY - Math.round(v / pasY)) < 1e-6; s += `<line x1="${f1(X(0))}" y1="${f1(y)}" x2="${f1(X(fen))}" y2="${f1(y)}" stroke="${COUL.grille}" stroke-width="${maj ? 1 : .5}"/>`; if (maj && Math.abs(v) > 1e-9) s += txt(X(0) - 5, y + 4, fmt(+v.toFixed(2)), { t: 10.5, a: 'end' }); }
      s += CRC.fl(X(0), Y(0), X(fen) + 10, Y(0), ENCRE, { ep: 1.3, lt: 7 }) + CRC.fl(X(0), Y(yMin), X(0), Y(yMax) - 8, ENCRE, { ep: 1.3, lt: 7 });
      for (let k = 1; k <= nX; k++) s += txt(X(k * a.pas), Y(0) + (yMin < 0 ? 13 : 14), fmt(+(k * a.pas * eT).toPrecision(3)), { t: 10.5, a: 'middle' });
      s += txt(X(fen), Y(0) - 6, ms ? 't (ms)' : 't (s)', { t: 11, a: 'end', g: 800, c: ENCRE }) + txt(X(0) + 6, Y(yMax) - 4, 'u (V)', { t: 11, g: 800, c: ENCRE });
      // échelle de i à droite : i = u / R (même courbe que u_R, en mA)
      if (st.opt.i) {
        s += txt(W - 4, Y(yMax) - 4, 'i (mA)', { t: 11, g: 800, c: COUL.i, a: 'end' });
        for (let v = yMin; v <= yMax + 1e-9; v += pasY) if (Math.abs(v) > 1e-9) s += txt(W - 4, Y(v) + 4, fmt(+(v / a.R * 1e3).toPrecision(2)), { t: 10, c: COUL.i, a: 'end' });
      }
      // courbes
      const trace = (f, de, a2, coul, o) => {
        let d = ''; const n = 300;
        for (let j = 0; j <= n; j++) { const t = de + (a2 - de) * j / n; d += (j ? ' L' : 'M') + f1(X(t)) + ' ' + f1(Y(Math.max(yMin, Math.min(yMax, f(t))))); }
        return `<path d="${d}" fill="none" stroke="${coul}" stroke-width="${(o && o.ep) || 2.4}" stroke-linejoin="round"${o && o.tirets ? ` stroke-dasharray="${o.tirets}"` : ''}/>`;
      };
      const tf = Math.min(a.t, fen);
      if (fantome && st.opt.fant) s += trace(t => uC(fantome, t), 0, Math.min(fen, fantome.fen * 3), ENCRE3, { ep: 1.8, tirets: '6 4' });
      if (a.cren) s += trace(t => uG(a, t), 0, tf, COUL.E, { ep: 1.6, tirets: '5 3' });
      if (st.opt.uR) s += trace(t => uG(a, t) - uC(a, t), 0, tf, COUL.uR, { ep: 2 });
      if (st.opt.i) s += trace(t => iDe(a, t) * a.R, 0, tf, COUL.i, { ep: 1.8, tirets: '2 3' });
      s += trace(t => uC(a, t), 0, tf, COUL.uC, { ep: 2.6 });
      // légende
      let lx = X(0) + 10;
      const leg = (t, c) => { const r = etiq(lx, Y(yMax) + 14, t, { t: 11, g: 800, c }); lx += 52; return r; };
      s += leg(ind('u', 'C'), COUL.uC);
      if (a.cren) s += leg('e(t)', COUL.E);
      if (st.opt.uR) s += leg(ind('u', 'R'), COUL.uR);
      if (st.opt.i) s += leg('i', COUL.i);
      // outils de lecture (interrupteur trois voies)
      if (!a.cren) s += outils(a);
      box.innerHTML = `<svg class="crc-sim-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graphique de u_C en fonction du temps" font-family="${POLICE}">${s}</svg>`;
      majValeurs();
    }
    // lectures : tangente, droite horizontale, asymptote, valeur à t = 0, 5τ
    function outils(a) {
      const { X, Y, fen } = G;
      let s = '', lect = [];
      const o = st.outils, amp = a.uf - a.u0;
      if (o.asy) { s += `<line x1="${f1(X(0))}" y1="${f1(Y(a.uf))}" x2="${f1(X(fen))}" y2="${f1(Y(a.uf))}" stroke="${COUL.E}" stroke-width="1.6" stroke-dasharray="7 4"/>` + etiq(X(fen) - 4, Y(a.uf) - 6, `asymptote u${NB}=${NB}${fmt(a.uf, 1)}${NB}V`, { t: 11, a: 'end', g: 800, c: COUL.E }); lect.push(`Asymptote : u${NB}=${NB}<b>${fmt(a.uf, 1)}${NB}V</b>`); }
      if (o.v0) { s += `<circle cx="${f1(X(0))}" cy="${f1(Y(a.u0))}" r="5" fill="${COUL.uC}" stroke="#fff" stroke-width="1.5"/>` + etiq(X(0) + 8, Y(a.u0) + (a.u0 > (G.yMax + G.yMin) / 2 ? 16 : -8), `u(0)${NB}=${NB}${fmt(+a.u0.toFixed(2))}${NB}V`, { t: 11, g: 800, c: COUL.uC }); lect.push(`Valeur à t${NB}=${NB}0 : <b>${fmt(+a.u0.toFixed(2))}${NB}V</b>`); }
      if (o.cinq && 5 * a.tau <= fen) { s += `<line x1="${f1(X(5 * a.tau))}" y1="${f1(Y(G.yMin))}" x2="${f1(X(5 * a.tau))}" y2="${f1(Y(G.yMax))}" stroke="${ENCRE2}" stroke-dasharray="4 4"/>` + etiq(X(5 * a.tau) - 4, Y(G.yMax) + 28, '5τ', { t: 12, a: 'end', g: 800, c: ENCRE }); lect.push(`À 5τ, ${Math.abs(amp) > .01 ? `la variation de u<sub>C</sub> est faite à <b>99,3${NB}%</b>` : 'u<sub>C</sub> ne varie pas'}`); }
      if (o.tan && Math.abs(amp) > .01) {
        const p = st.pente, tI = amp / p;                           // la tangente coupe u = uf en tI
        const tFin = Math.min(fen, tI > 0 ? tI * 1.25 : fen), uFin = a.u0 + p * tFin;
        s += `<line x1="${f1(X(0))}" y1="${f1(Y(a.u0))}" x2="${f1(X(tFin))}" y2="${f1(Y(Math.max(G.yMin, Math.min(G.yMax, uFin))))}" stroke="${COUL.tangente}" stroke-width="2"/>`;
        const tP = Math.min(fen * .95, tI > 0 ? tI * 1.1 : fen * .5), uP = a.u0 + p * tP;
        s += `<circle cx="${f1(X(tP))}" cy="${f1(Y(uP))}" r="9" fill="#fff" stroke="${COUL.tangente}" stroke-width="2"/>`;
        if (tI > 0 && tI <= fen) {
          s += `<circle cx="${f1(X(tI))}" cy="${f1(Y(a.uf))}" r="4" fill="${COUL.tangente}"/><line x1="${f1(X(tI))}" y1="${f1(Y(a.uf))}" x2="${f1(X(tI))}" y2="${f1(Y(0))}" stroke="${ENCRE2}" stroke-dasharray="3 3"/>`;
          lect.push(`La tangente coupe ${a.uf === 0 ? 'l\'axe des temps' : 'la droite u = ' + fmt(a.uf, 1) + ' V'} à t${NB}=${NB}<b>${tTxt(tI)}</b>`);
        }
      }
      if (o.hl) {
        const v = st.hl, y = Y(v);
        s += `<line x1="${f1(X(0))}" y1="${f1(y)}" x2="${f1(X(fen))}" y2="${f1(y)}" stroke="${COUL.uR}" stroke-width="2" stroke-dasharray="8 4"/><circle cx="${f1(X(fen) - 14)}" cy="${f1(y)}" r="9" fill="#fff" stroke="${COUL.uR}" stroke-width="2"/>`;
        const q = Math.abs(amp) > .01 ? (v - a.uf) / (a.u0 - a.uf) : -1;
        let l = `Droite u${NB}=${NB}<b>${fmt(+v.toFixed(2))}${NB}V</b> (${fmt(+(v / a.E * 100).toFixed(1))}${NB}% de E)`;
        if (q > 0 && q < 1) {
          const t = -a.tau * Math.log(q);
          if (t <= fen) { s += `<line x1="${f1(X(t))}" y1="${f1(y)}" x2="${f1(X(t))}" y2="${f1(Y(0))}" stroke="${COUL.uR}" stroke-dasharray="3 3"/><circle cx="${f1(X(t))}" cy="${f1(y)}" r="4" fill="${COUL.uR}"/>`; l += ` : la courbe la coupe à t${NB}=${NB}<b>${tTxt(t)}</b>`; }
        }
        lect.push(l);
      }
      $('lectures').innerHTML = lect.length ? lect.map(x => `<p>${x}</p>`).join('') : '<p class="crc-petit">Coche un outil.</p>';
      return s;
    }
    // au doigt : la tangente (on la fait pivoter autour de son origine) ou la droite horizontale
    CRC.glisser($('gr'), p => {
      if (!G || !acq || acq.cren) return null;
      const a = acq, o = st.outils;
      const dHl = o.hl ? Math.abs(p.y - G.Y(st.hl)) : 1e9;
      const amp = a.uf - a.u0;
      let dTan = 1e9;
      if (o.tan && Math.abs(amp) > .01) {
        // distance du point à la droite de la tangente (en px)
        const x0 = G.X(0), y0 = G.Y(a.u0), x1 = G.X(G.fen * .5), y1 = G.Y(a.u0 + st.pente * G.fen * .5);
        dTan = Math.abs((y1 - y0) * (p.x - x0) - (x1 - x0) * (p.y - y0)) / Math.hypot(x1 - x0, y1 - y0);
      }
      if (dHl > 30 && dTan > 40) return null;
      if (dHl <= dTan) return { move: q => { st.hl = Math.max(0, Math.min(G.yMax, G.u(q.y))); dessiner(); verifier(); } };
      return { move: q => { const t = Math.max(G.fen * .02, G.t(q.x)), u = G.u(q.y); const pe = (u - a.u0) / t; if (Math.sign(pe) === Math.sign(amp) && Math.abs(pe) > 1e-9) st.pente = pe; dessiner(); verifier(); } };
    });

    function majValeurs() {
      const a = acq, t = Math.min(a.t, a.fen), u = uC(a, t), i = iDe(a, t);
      const etat = a.cren ? (uG(a, t) ? 'Générateur à E : charge' : 'Générateur à 0 : décharge') : a.pos === 1 ? 'Position 1 : charge' : 'Position 2 : décharge';
      const tauT = st.cache ? '?' : tTxt(tau(), 2);
      $('valeurs').innerHTML = `<span class="crc-etat">${etat}</span><span>t${NB}=${NB}<b>${tTxt(t, 3)}</b></span><span>u<sub>C</sub>${NB}=${NB}<b>${fmt(u, 2)}${NB}V</b></span><span>i${NB}=${NB}<b>${fmt(i * 1e3, 2)}${NB}mA</b></span><span>τ${NB}=${NB}RC${NB}=${NB}<b>${tauT}</b></span>`;
    }

    /* ---------- défis ---------- */
    let rcSaisi = null;
    const charge0 = a => a && !a.cren && a.pos === 1 && a.u0 < .02 * a.E;
    const decharge0 = a => a && !a.cren && a.pos === 2 && a.u0 > .98 * a.E;
    const liste = [
      { t: 'Trouve τ avec la <b>tangente à l\'origine</b> (onglet Outils) : fais-la coïncider avec la courbe au départ (à 3 % près).',
        ok: () => !acq.cren && st.outils.tan && Math.abs(acq.uf - acq.u0) > .3 * acq.E && Math.abs((acq.uf - acq.u0) / st.pente / acq.tau - 1) <= .03 },
      { t: 'Charge à partir de 0 : trouve τ par la <b>méthode des 63 %</b> (droite u = constante placée à 0,63 E).', ok: () => charge0(acq) && st.outils.hl && Math.abs(st.hl / acq.E - .632) <= .01 },
      { t: 'Vérifie que τ = RC : calcule RC pour les réglages actuels.', ok: () => rcSaisi != null && !st.cache && Math.abs(rcSaisi - tau() * 1e3) <= .02 * tau() * 1e3 },
      { t: 'Double R et compare les deux charges (la précédente reste en tirets).', ok: () => fantome && !fantome.cren && !acq.cren && fantome.pos === acq.pos && Math.abs(acq.R / fantome.R - 2) < .01 && acq.C === fantome.C },
      { t: 'Mode « À trouver » (onglet Réglages) : retrouve une capacité C inconnue.', ok: () => trouve.C },
      { t: 'Charge à partir de 0 : laisse la charge aller jusqu\'au régime permanent (au moins 5τ).', ok: () => charge0(acq) && acq.t >= 5 * acq.tau },
      { t: 'Décharge à partir de E : trouve τ par la <b>méthode des 37 %</b>.', ok: () => decharge0(acq) && st.outils.hl && Math.abs(st.hl / acq.E - .368) <= .01 },
    ];
    const D = CRC.defis($('zoneDefis'), liste, {
      bilan: 'Tous les défis sont réussis. Relis le <b>Bilan</b>.',
      surReussite: l => {
        const m = { 0: `Bravo : τ${NB}≈${NB}${tTxt(acq.tau, 2)}, et RC${NB}=${NB}${tTxt(tau(), 2)}.`, 1: `À 0,63${NB}E, t${NB}=${NB}τ${NB}=${NB}${tTxt(acq.tau, 2)}.`, 2: 'τ = RC : c\'est bien la durée lue sur la courbe.',
          3: 'R double : τ double, la charge est deux fois plus lente.', 4: 'Bravo !', 5: `À 5τ, u<sub>C</sub>${NB}=${NB}99,3${NB}% de E : régime permanent.`, 6: `À 0,37${NB}E, t${NB}=${NB}τ${NB}=${NB}${tTxt(acq.tau, 2)}.` };
        C_.message(m[l[l.length - 1]], 'ok');
      },
      apres: (i, el) => {
        if (i !== 2 || (D && D.faits[2])) return;
        el.insertAdjacentHTML('beforeend', `<div class="crc-at-champs">RC${NB}=${NB}<span data-a="champRC"></span>ms <button type="button" class="btn-small" data-a="okRC">Valider</button></div>`);
        const ch = CRC.champ({ signe: false, petit: true, aria: 'RC en millisecondes' });
        el.querySelector('[data-a="champRC"]').appendChild(ch.el);
        el.querySelector('[data-a="okRC"]').onclick = () => {
          const v = CRC.lire(ch.input.value);
          if (isNaN(v)) { C_.message('Écris un nombre.', 'refus'); return; }
          if (st.cache) { C_.message('Repasse en mode « Tout visible ».', 'refus'); return; }
          rcSaisi = v; verifier();
          if (!D.faits[2]) C_.message('Ce n\'est pas ça : R en Ω, C en F, puis τ en ms.', 'refus');
        };
      },
    });
    function verifier() { if (acq) D.verifier({}); }

    /* ---------- animation ---------- */
    let tPrec = null;
    function boucle(tt) {
      const dt = tPrec == null ? 0 : Math.min(.1, (tt - tPrec) / 1000);
      tPrec = tt;
      if (acq && st.enMarche && !CRC.reduit()) {
        if (acq.cren) {
          acq.t += dt * st.vit * acq.fen / DUREE;
          if (acq.t > acq.fen) { const u = uC(acq, acq.fen); nouvelleCren(u, false); acq.t = 0; }
        } else if (acq.t < acq.fen) acq.t = Math.min(acq.fen, acq.t + dt * st.vit * acq.fen / DUREE);
        const i = iDe(acq, Math.min(acq.t, acq.fen)), imax = acq.E / acq.R;
        st.s += dt * 70 * (Math.abs(i) / imax) * Math.sign(i);
        dessiner(); verifier();
      }
      requestAnimationFrame(boucle);
    }
    if (window.ResizeObserver) new ResizeObserver(() => { placerSchema(); dessiner(); }).observe(C_.fig);
    R_.lire();
    choisirMode('inv');
    majLire();
    requestAnimationFrame(boucle);
  }

  CRC.simRC = simRC;
})();
