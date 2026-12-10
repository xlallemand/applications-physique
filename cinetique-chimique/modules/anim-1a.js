/* ============================================================
   Animations du cours 1a (réactions rapides et lentes).
   CCH.animPermanganate() : on verse goutte à goutte une solution violette de permanganate
     dans une solution incolore de thiosulfate : chaque goutte se décolore dès qu'elle touche
     la solution (transformation rapide).
   CCH.animCoucher() : réaction du « coucher de Soleil » ; vue de côté (la solution devient
     peu à peu blanche puis opaque) et vue de dessus (la croix tracée sous le bécher disparaît),
     avec un chronomètre (le temps défile 20 fois plus vite).
   Les deux renvoient un emplacement HTML (CCH.outil) ; styles : cch.css (.cch-anim).
   ============================================================ */
(function () {
  'use strict';
  const { outil, f1, txt, ENCRE2, ENCRE3 } = CCH;
  const NS = 'http://www.w3.org/2000/svg';
  // teintes des solutions (attributs de présentation, comme CCH.COUL)
  const T = { verre: '#ffffff', eau: '#e6f0f8', mno4: '#7a1fa2', soufre: '#f7f3e3', papier: '#ffffff' };

  // élément SVG créé à partir d'attributs
  function E(tag, at) {
    const e = document.createElementNS(NS, tag);
    for (const k in at) e.setAttribute(k, at[k]);
    return e;
  }
  // bécher vu de côté : x de xg à xd, fond en yb, bord en yh (bec verseur à gauche)
  const becher = (xg, xd, yh, yb) => `M${xg - 6},${yh - 4} Q${xg},${yh} ${xg},${yh + 6} L${xg},${yb - 8} Q${xg},${yb} ${xg + 8},${yb} L${xd - 8},${yb} Q${xd},${yb} ${xd},${yb - 8} L${xd},${yh}`;
  // liquide dans ce bécher, de la surface ys au fond
  const liquide = (xg, xd, ys, yb) => `M${xg},${ys} L${xg},${yb - 8} Q${xg},${yb} ${xg + 8},${yb} L${xd - 8},${yb} Q${xd},${yb} ${xd},${yb - 8} L${xd},${ys} Z`;

  /* ---------- 1. Permanganate versé dans le thiosulfate ---------- */
  function animPermanganate() {
    return outil(div => {
      div.classList.add('cch-anim');
      const XG = 90, XD = 230, YH = 96, YB = 216, YS = 132, XC = 160;
      div.innerHTML = `<svg viewBox="0 0 320 250" class="cch-anim-svg" style="max-width:380px" role="img" aria-label="Une solution violette de permanganate est versée goutte à goutte dans une solution incolore de thiosulfate : chaque goutte se décolore dès qu'elle touche la solution">
        <path d="${liquide(XG, XD, YS, YB)}" fill="${T.eau}"/>
        <g class="cch-anim-taches"></g>
        <path d="${becher(XG, XD, YH, YB)}" fill="none" stroke="${ENCRE2}" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="${XG}" y1="${YS}" x2="${XD}" y2="${YS}" stroke="${ENCRE3}" stroke-width="1"/>
        <path d="M${XC - 7},6 L${XC + 7},6 L${XC + 7},48 L${XC + 2},62 L${XC - 2},62 L${XC - 7},48 Z" fill="${T.mno4}" stroke="${ENCRE2}" stroke-width="1.6" stroke-linejoin="round"/>
        <g class="cch-anim-gouttes"></g>
        ${txt(XC + 16, 18, 'permanganate', { t: 12, c: ENCRE2 })}
        ${txt(XC + 16, 33, 'de potassium', { t: 12, c: ENCRE2 })}
        ${txt(XC + 16, 48, '(violet)', { t: 12, c: ENCRE2 })}
        ${txt(XC, 240, 'thiosulfate de sodium (incolore)', { t: 12, c: ENCRE2, a: 'middle' })}
      </svg>
      <p class="cch-anim-msg" aria-live="polite"></p>
      <div class="er-actions cch-anim-act"><button type="button" class="btn-primary">Verser le permanganate</button></div>`;
      const gG = div.querySelector('.cch-anim-gouttes'), gT = div.querySelector('.cch-anim-taches');
      const msg = div.querySelector('.cch-anim-msg'), bouton = div.querySelector('button');
      const objets = [];                     // gouttes qui tombent et taches qui s'effacent
      let reste = 0, prochaine = 0, enCours = false;
      bouton.onclick = () => {
        reste += 10;
        msg.textContent = '';
        if (!enCours) { enCours = true; prochaine = performance.now(); requestAnimationFrame(pas); }
      };
      function pas(t) {
        // une goutte toutes les 260 ms
        if (reste > 0 && t >= prochaine) {
          reste--; prochaine = t + 260;
          const c = E('circle', { cx: XC, cy: 64, r: 4.2, fill: T.mno4 });
          gG.appendChild(c);
          objets.push({ type: 'goutte', el: c, t0: t, x: XC + (Math.random() - .5) * 6 });
        }
        for (let i = objets.length - 1; i >= 0; i--) {
          const o = objets[i], d = (t - o.t0) / 1000;
          if (o.type === 'goutte') {
            // chute libre jusqu'à la surface
            const y = 64 + 600 * d * d;
            if (y >= YS + 3) {
              o.el.remove(); objets.splice(i, 1);
              const tache = E('circle', { cx: o.x, cy: YS + 7, r: 4, fill: T.mno4, opacity: .9 });
              gT.appendChild(tache);
              objets.push({ type: 'tache', el: tache, t0: t });
            } else { o.el.setAttribute('cy', f1(y)); o.el.setAttribute('cx', f1(o.x)); }
          } else {
            // la tache s'étale et se décolore en 0,3 s
            const k = Math.min(1, d / .3);
            o.el.setAttribute('r', f1(4 + 12 * k));
            o.el.setAttribute('cy', f1(YS + 7 + 8 * k));
            o.el.setAttribute('opacity', (.9 * (1 - k)).toFixed(3));
            if (k >= 1) { o.el.remove(); objets.splice(i, 1); }
          }
        }
        if (reste > 0 || objets.length) requestAnimationFrame(pas);
        else { enCours = false; msg.innerHTML = 'Chaque goutte se décolore dès qu\'elle touche la solution : on ne voit aucun état intermédiaire, la transformation est <b>rapide</b>.'; }
      }
    });
  }

  /* ---------- 2. Réaction du « coucher de Soleil » ---------- */
  function animCoucher() {
    return outil(div => {
      div.classList.add('cch-anim');
      const XG = 50, XD = 190, YH = 84, YB = 204, YS = 112, XC = 120;
      // vue de côté : bécher, flacon d'acide qui verse au-dessus
      const cote = `<svg viewBox="0 0 240 250" class="cch-anim-svg" role="img" aria-label="Vue de côté : la solution devient de plus en plus blanche, puis opaque">
        <path d="${liquide(XG, XD, YS, YB)}" fill="${T.eau}"/>
        <path class="cch-anim-trouble" d="${liquide(XG, XD, YS, YB)}" fill="${T.soufre}" opacity="0"/>
        <g class="cch-anim-grains"></g>
        <rect class="cch-anim-filet" x="${XC - 1.6}" y="58" width="3.2" height="${YS - 58}" fill="#b9d2e8" opacity="0"/>
        <path d="${becher(XG, XD, YH, YB)}" fill="none" stroke="${ENCRE2}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M${XC - 7},6 L${XC + 7},6 L${XC + 7},46 L${XC + 2},58 L${XC - 2},58 L${XC - 7},46 Z" fill="#cfe1f0" stroke="${ENCRE2}" stroke-width="1.6" stroke-linejoin="round"/>
        ${txt(XC + 14, 20, 'acide', { t: 12, c: ENCRE2 })}
        ${txt(XC + 14, 35, 'chlorhydrique', { t: 12, c: ENCRE2 })}
        ${txt(XC, 226, 'thiosulfate de sodium', { t: 12, c: ENCRE2, a: 'middle' })}
        ${txt(XC, 244, 'vue de côté', { t: 12, g: 700, c: ENCRE2, a: 'middle' })}
      </svg>`;
      // vue de dessus : la croix est tracée sur une feuille, sous le bécher
      const dessus = `<svg viewBox="0 0 240 250" class="cch-anim-svg" role="img" aria-label="Vue de dessus : la croix tracée sous le bécher disparaît peu à peu">
        <rect x="14" y="14" width="212" height="196" rx="6" fill="${T.papier}" stroke="${ENCRE3}" stroke-width="1.2"/>
        <line x1="62" y1="64" x2="178" y2="160" stroke="#16181d" stroke-width="7" stroke-linecap="round"/>
        <line x1="178" y1="64" x2="62" y2="160" stroke="#16181d" stroke-width="7" stroke-linecap="round"/>
        <circle cx="120" cy="112" r="78" fill="${T.eau}" opacity=".45"/>
        <circle class="cch-anim-trouble" cx="120" cy="112" r="78" fill="${T.soufre}" opacity="0"/>
        <circle cx="120" cy="112" r="78" fill="none" stroke="${ENCRE2}" stroke-width="2.4"/>
        <circle cx="120" cy="112" r="84" fill="none" stroke="${ENCRE3}" stroke-width="1.2"/>
        ${txt(120, 244, 'vue de dessus', { t: 12, g: 700, c: ENCRE2, a: 'middle' })}
      </svg>`;
      div.innerHTML = `<div class="cch-anim-duo">${cote}${dessus}</div>
        <p class="cch-anim-chrono" aria-live="off">t = 0 s</p>
        <p class="cch-anim-msg" aria-live="polite"></p>
        <div class="er-actions cch-anim-act"><button type="button" class="btn-primary">Verser l'acide</button></div>`;
      const troubles = div.querySelectorAll('.cch-anim-trouble'), filet = div.querySelector('.cch-anim-filet');
      const grains = div.querySelector('.cch-anim-grains');
      const chrono = div.querySelector('.cch-anim-chrono'), msg = div.querySelector('.cch-anim-msg'), bouton = div.querySelector('button');
      const ACC = 20, FIN = 200;               // le temps défile 20 fois plus vite ; arrêt à 200 s
      // trouble de la solution (0 : limpide ; 1 : opaque) : lent au début, puis de plus en plus marqué
      const trouble = t => 1 - Math.exp(-Math.pow(t / 85, 2.2));
      const DISPARUE = .93;                    // au-delà, la croix ne se voit plus
      let t0 = 0, vue = false;
      // petits grains de soufre (vue de côté), de plus en plus nombreux
      const G = [];
      for (let i = 0; i < 70; i++) G.push({ x: XG + 6 + Math.random() * (XD - XG - 12), y: YS + 6 + Math.random() * (YB - YS - 14), s: Math.random() });
      const ecrire = t => { const m = Math.floor(t / 60), s = Math.floor(t % 60); return m ? `${m}\u00a0min ${String(s).padStart(2, '0')}\u00a0s` : `${s}\u00a0s`; };   // insécables : jamais « 2 » seul en fin de ligne
      function etat(t) {
        const o = trouble(t);
        troubles.forEach(e => e.setAttribute('opacity', Math.min(1, o * 1.04).toFixed(3)));
        grains.innerHTML = G.filter(g => g.s < o * 1.3).map(g => `<circle cx="${f1(g.x)}" cy="${f1(g.y)}" r="1.4" fill="#d8cf9e"/>`).join('');
        chrono.textContent = 't\u00a0=\u00a0' + ecrire(t);
        if (!vue && o >= DISPARUE) {
          vue = true;
          msg.innerHTML = `La croix n'est plus visible au bout de ${ecrire(t)} environ : la transformation dure assez longtemps pour être suivie à l'œil, elle est <b>lente</b>.`;
        }
      }
      bouton.onclick = () => {
        bouton.disabled = true; vue = false; msg.textContent = '';
        etat(0);
        filet.setAttribute('opacity', '1');
        t0 = performance.now();
        requestAnimationFrame(pas);
      };
      function pas(now) {
        const reel = (now - t0) / 1000;
        // l'acide coule pendant 0,8 s, puis le chronomètre démarre
        if (reel < .8) { requestAnimationFrame(pas); return; }
        filet.setAttribute('opacity', '0');
        const t = Math.min(FIN, (reel - .8) * ACC);
        etat(t);
        if (t < FIN) requestAnimationFrame(pas);
        else { bouton.disabled = false; bouton.textContent = 'Recommencer'; }
      }
    });
  }

  CCH.animPermanganate = animPermanganate;
  CCH.animCoucher = animCoucher;
})();
