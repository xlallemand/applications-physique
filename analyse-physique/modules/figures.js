/* ============================================================
   Figures de l'application « Méthodes physiques d'analyse » (SVG,
   attributs de présentation comme VEC.C). À charger après ap.js.

   COULEURS DE LA LUMIÈRE (exception de contenu : un spectre visible et un
   cercle chromatique ne se dessinent qu'en couleurs ; le nom est toujours écrit)
     AP.CERCLE               les 12 couleurs du cercle chromatique du cours (ordre des aiguilles d'une montre,
                             vert en haut) : { id, nom, nm (repère), hex }
     AP.secteur(λ)           indice de la couleur absorbée à la longueur d'onde λ (nm)
     AP.complementaire(k)    indice de la couleur opposée (k + 6)
     AP.rvbLambda(λ)         couleur approchée d'une radiation visible (pour le fond d'un spectre)

   FIGURES
     AP.svgUV(W, o)          spectre d'absorption A = f(λ) : o.f(λ) (absorbance), o.lmin, o.lmax, o.amax, o.pasA, o.pasL,
                             o.arc (bande des couleurs sous l'axe), o.lmaxi (λmax marqué en pointillés), o.titre, o.H,
                             o.etiq [{ l, t }]
     AP.figUV(o)             emplacement AP.fig
     AP.svgCercle(W, o)      cercle chromatique ; o.absorbe (indice mis en valeur), o.perçue (indice), o.actif (secteurs à toucher)
     AP.svgCercleRVB(W)      cercle chromatique à dessiner soi-même : trois disques rouge, vert, bleu qui se chevauchent,
                             jaune, magenta, cyan dans les zones communes, blanc au centre
     AP.indicesCouleur()     bloc d'indices d'une question de couleur (à ajouter au texte de la question) :
                             indice 1, dessiner le cercle R, V, B ; indice 2, le cercle chromatique du cours
     AP.svgVisible(W)        domaine visible 400–800 nm (UV et IR de part et d'autre)
     AP.svgDroite(W, o)      droite d'étalonnage : o.points [[x, y]], o.k (pente de la droite par l'origine), o.xmax, o.ymax,
                             o.pasX, o.pasY, o.xlab, o.ylab, o.lecture { y, x } (report horizontal puis vertical),
                             o.courbe(x) (courbe à la place de la droite : palier), o.titre, o.H, o.pointsCoul,
                             o.droites [{ k, coul, nom }] (plusieurs droites par l'origine, nom écrit au bout de chacune)
     AP.figDroite(o)         emplacement AP.fig
     AP.svgPrincipe(W)       principe du dosage par étalonnage (① ② ③)
   ============================================================ */
(function () {
  'use strict';
  const AP = window.AP;
  const { f1, fmt, POLICE, ENCRE, ENCRE2, COUL, fl } = AP;
  // exposants HTML (<sup>) écrits en SVG : tspan décalé, puis retour à la ligne de base
  const supSvg = t => String(t).replace(/<sup>(.*?)<\/sup>/g, '<tspan dy="-4" font-size="8">$1</tspan><tspan dy="4">\u200b</tspan>');
  const T = (x, y, t, o) => { o = o || {}; return `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.t || 11}" font-weight="${o.g || 600}" fill="${o.c || ENCRE2}" text-anchor="${o.a || 'middle'}" font-family="${POLICE}">${t}</text>`; };

  /* ---------- Cercle chromatique du cours (exercice 12) ---------- */
  const CERCLE = [
    { id: 'vert', nom: 'vert', nm: 530, hex: '#3cc04b' },
    { id: 'jaune-vert', nom: 'jaune-vert', nm: 550, hex: '#b5dd2a' },
    { id: 'jaune', nom: 'jaune', nm: 570, hex: '#f2e51c' },
    { id: 'orange', nom: 'orange', nm: 600, hex: '#f59a1b' },
    { id: 'rouge', nom: 'rouge', nm: 700, hex: '#e8231e' },
    { id: 'rouge-rose', nom: 'rouge-rosé', nm: null, hex: '#e8337a' },
    { id: 'magenta', nom: 'magenta', nm: null, hex: '#d63ad6' },
    { id: 'violet', nom: 'violet', nm: 410, hex: '#8a3fd6' },
    { id: 'bleu', nom: 'bleu', nm: 450, hex: '#2f52e0' },
    { id: 'bleu-roi', nom: 'bleu-roi', nm: 480, hex: '#1f8fe0' },
    { id: 'cyan', nom: 'cyan', nm: 500, hex: '#1cc6e0' },
    { id: 'bleu-vert', nom: 'bleu-vert', nm: 515, hex: '#1cc89a' },
  ];
  // couleur absorbée (indice du cercle) pour une radiation de longueur d'onde λ
  function secteur(l) {
    if (l < 430) return 7; if (l < 475) return 8; if (l < 490) return 9; if (l < 505) return 10; if (l < 520) return 11;
    if (l < 545) return 0; if (l < 560) return 1; if (l < 585) return 2; if (l < 620) return 3; return 4;
  }
  const complementaire = k => (k + 6) % 12;
  // couleur approchée d'une radiation (fond d'un spectre)
  function rvbLambda(l) {
    let r = 0, g = 0, b = 0;
    if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; }
    else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1;
    const f = l < 420 ? .35 + .65 * (l - 380) / 40 : l > 700 ? .35 + .65 * (780 - l) / 80 : 1;
    const c = v => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v * f)), .8));
    return `rgb(${c(r)},${c(g)},${c(b)})`;
  }

  /* ---------- Spectre d'absorption UV-visible ---------- */
  function svgUV(W, o) {
    const H = o.H || Math.max(180, Math.min(270, Math.round(W * .5)));
    const lmin = o.lmin || 400, lmax = o.lmax || 800, amax = o.amax, gx = 44, dx = 16, hy = 18, by = o.arc ? 52 : 36;
    const X = l => gx + (l - lmin) / (lmax - lmin) * (W - gx - dx), Y = a => hy + (1 - a / amax) * (H - hy - by);
    let s = '';
    const pasL = o.pasL || 100, pasA = o.pasA;
    for (let l = lmin; l <= lmax + 1e-9; l += pasL / 2) s += `<line x1="${f1(X(l))}" y1="${hy}" x2="${f1(X(l))}" y2="${H - by}" stroke="${COUL.grille}"/>`;
    for (let a = 0; a <= amax + 1e-9; a += pasA) s += `<line x1="${gx}" y1="${f1(Y(a))}" x2="${W - dx}" y2="${f1(Y(a))}" stroke="${COUL.grille}"/>`;
    if (o.arc) {
      // bande des couleurs du visible sous l'axe
      let d = '';
      for (let l = Math.max(lmin, 380); l < Math.min(lmax, 780); l += 4) d += `<rect x="${f1(X(l))}" y="${H - by + 18}" width="${f1(X(l + 4) - X(l) + .6)}" height="9" fill="${rvbLambda(l + 2)}"/>`;
      s += d;
    }
    s += `<line x1="${gx}" y1="${H - by}" x2="${W - dx}" y2="${H - by}" stroke="${ENCRE}" stroke-width="1.4"/><line x1="${gx}" y1="${hy - 6}" x2="${gx}" y2="${H - by}" stroke="${ENCRE}" stroke-width="1.4"/>`;
    s += fl(gx, hy + 6, gx, hy - 9, ENCRE, { ep: 1.4, lt: 7 }) + fl(W - dx - 10, H - by, W - dx + 6, H - by, ENCRE, { ep: 1.4, lt: 7 });
    for (let l = lmin; l <= lmax + 1e-9; l += pasL) s += T(X(l), H - by + 14, fmt(l));
    for (let a = 0; a <= amax + 1e-9; a += pasA) s += T(gx - 5, Y(a) + 4, fmt(+a.toFixed(3)), { a: 'end' });
    s += T(W - dx - 2, H - by - 6, 'λ (nm)', { a: 'end', g: 700, c: ENCRE, t: 11.5 }) + T(gx + 8, hy + 2, 'A', { a: 'start', g: 800, c: ENCRE, t: 12 });
    let d = '';
    for (let i = 0; i <= 300; i++) { const l = lmin + (lmax - lmin) * i / 300; d += (i ? 'L' : 'M') + f1(X(l)) + ',' + f1(Y(Math.max(0, Math.min(amax * 1.02, o.f(l))))); }
    s += `<path d="${d}" fill="none" stroke="${o.coul || COUL.spectre}" stroke-width="2" stroke-linejoin="round"/>`;
    if (o.lmaxi) {
      const a = o.f(o.lmaxi);
      s += `<line x1="${f1(X(o.lmaxi))}" y1="${f1(Y(a))}" x2="${f1(X(o.lmaxi))}" y2="${H - by}" stroke="${COUL.inc}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      s += `<line x1="${gx}" y1="${f1(Y(a))}" x2="${f1(X(o.lmaxi))}" y2="${f1(Y(a))}" stroke="${COUL.inc}" stroke-width="1.2" stroke-dasharray="3 4"/>`;
      s += T(X(o.lmaxi) + 4, H - by - 6, `λ<tspan dy="3" font-size="8">max</tspan>`, { a: 'start', g: 800, c: COUL.inc, t: 12 });
    }
    (o.etiq || []).forEach(e => { s += T(X(e.l), Y(o.f(e.l)) - 8, e.t, { g: 700, c: ENCRE, t: 11 }); });
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="ap-figure" role="img" aria-label="${(o.titre || 'Spectre d\'absorption').replace(/"/g, '')}">${s}</svg>`;
  }
  const figUV = o => AP.fig(W => svgUV(Math.min(W, 560), o));
  // bande d'absorption gaussienne (UV-visible)
  const gauss = (l, c, w, a) => a * Math.exp(-.6931 * ((l - c) / w) * ((l - c) / w));

  /* ---------- Cercle chromatique ---------- */
  function svgCercle(W, o) {
    o = o || {};
    const S = Math.min(W, 360), c = S / 2, R1 = S * .3, R0 = S * .19, Rt = S * .41;
    let s = '';
    CERCLE.forEach((k, i) => {
      const a0 = (i * 30 - 15 - 90) * Math.PI / 180, a1 = (i * 30 + 15 - 90) * Math.PI / 180;
      const p = (r, a) => `${f1(c + r * Math.cos(a))},${f1(c + r * Math.sin(a))}`;
      const vif = o.absorbe === i || o.percue === i;
      s += `<path d="M${p(R0, a0)} L${p(R1 + (vif ? 6 : 0), a0)} A${R1 + (vif ? 6 : 0)},${R1 + (vif ? 6 : 0)} 0 0 1 ${p(R1 + (vif ? 6 : 0), a1)} L${p(R0, a1)} A${R0},${R0} 0 0 0 ${p(R0, a0)} Z" fill="${k.hex}" stroke="#ffffff" stroke-width="2"${o.actif ? ` data-sect="${i}" class="ap-sect" tabindex="0" role="button" aria-label="${k.nom}"` : ''}${o.absorbe != null && !vif ? ' opacity=".45"' : ''}/>`;
      const am = (i * 30 - 90) * Math.PI / 180;
      const tx = c + Rt * Math.cos(am), ty = c + Rt * Math.sin(am);
      s += T(tx, ty + (k.nm ? -2 : 4), k.nom, { t: S < 300 ? 9.5 : 11, g: 800, c: ENCRE, a: 'middle' });
      if (k.nm) s += T(tx, ty + 11, `${k.nm} nm`, { t: S < 300 ? 8.5 : 10, g: 600 });
    });
    if (o.absorbe != null && o.percue != null) {
      const a = (o.absorbe * 30 - 90) * Math.PI / 180, b = (o.percue * 30 - 90) * Math.PI / 180, r = R0 - 6;
      s += fl(c + r * Math.cos(a), c + r * Math.sin(a), c + r * Math.cos(b), c + r * Math.sin(b), ENCRE, { ep: 2, lt: 9 });
      s += fl(c + r * Math.cos(b), c + r * Math.sin(b), c + r * Math.cos(a), c + r * Math.sin(a), ENCRE, { ep: 2, lt: 9 });
    } else {
      for (let i = 0; i < 6; i++) { const a = (i * 30 - 90) * Math.PI / 180, r = R0 - 6; s += `<line x1="${f1(c + r * Math.cos(a))}" y1="${f1(c + r * Math.sin(a))}" x2="${f1(c - r * Math.cos(a))}" y2="${f1(c - r * Math.sin(a))}" stroke="${ENCRE2}" stroke-width="1"/>`; }
    }
    return `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" class="ap-figure ap-cercle" style="max-width:${S}px" role="img" aria-label="Cercle chromatique : deux couleurs diamétralement opposées sont complémentaires">${s}</svg>`;
  }

  /* ---------- Cercle chromatique à dessiner soi-même (rouge, vert, bleu) ---------- */
  // même orientation que le cercle du cours : vert en haut, puis jaune, rouge, magenta, bleu, cyan (sens des aiguilles d'une montre)
  // trois disques qui se chevauchent : rouge en haut, vert en bas à gauche, bleu en bas à droite
  const DISQ = { rouge: { hex: '#e8231e', a: -90 }, vert: { hex: '#3cc04b', a: 150 }, bleu: { hex: '#2f52e0', a: 30 } };
  const MEL = [ // zone commune à deux disques : couleur, direction, mélange
    { nom: 'jaune', hex: '#f2e51c', a: 210, mel: 'rouge + vert', d: ['rouge', 'vert'] },
    { nom: 'magenta', hex: '#d63ad6', a: -30, mel: 'rouge + bleu', d: ['rouge', 'bleu'] },
    { nom: 'cyan', hex: '#1cc6e0', a: 90, mel: 'vert + bleu', d: ['vert', 'bleu'] },
  ];
  let nCercleRVB = 0; // identifiants uniques des découpes (plusieurs figures par page)
  function svgCercleRVB(W) {
    const S = Math.min(W, 300), r = S * .26, d = r * .56, cx = S / 2, cy = S / 2 + S * .035;
    const rad = a => a * Math.PI / 180, id = 'rvb' + (++nCercleRVB) + '-';
    const ctr = (a, t) => [cx + t * Math.cos(rad(a)), cy + t * Math.sin(rad(a))];
    const disque = (k, attr) => { const [x, y] = ctr(DISQ[k].a, d); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" ${attr}/>`; };
    let s = '<defs>' + Object.keys(DISQ).map(k => `<clipPath id="${id}${k}">${disque(k, '')}</clipPath>`).join('') + '</defs>';
    // disques primaires
    Object.keys(DISQ).forEach(k => { s += disque(k, `fill="${DISQ[k].hex}"`); });
    // zones communes à deux disques (disque découpé par l'autre)
    MEL.forEach(m => { s += `<g clip-path="url(#${id}${m.d[0]})">${disque(m.d[1], `fill="${m.hex}"`)}</g>`; });
    // zone commune aux trois : blanc
    s += `<g clip-path="url(#${id}rouge)"><g clip-path="url(#${id}vert)">${disque('bleu', 'fill="#ffffff"')}</g></g>`;
    // contours
    Object.keys(DISQ).forEach(k => { s += disque(k, `fill="none" stroke="${ENCRE2}" stroke-width="1"`); });
    // noms des primaires (dans la partie propre à chaque disque)
    Object.keys(DISQ).forEach(k => { const [x, y] = ctr(DISQ[k].a, d + r * .48); s += T(x, y + 5, k, { t: 14, g: 800, c: '#ffffff' }); });
    // noms des mélanges
    MEL.forEach(m => { const [x, y] = ctr(m.a, r * .8); s += T(x, y + 4, m.nom, { t: 11.5, g: 800, c: '#1d1d1d' }); });
    s += T(cx, cy + 4, 'blanc', { t: 10, g: 700, c: '#1d1d1d' });
    return `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" class="ap-figure ap-cercle" style="max-width:${S}px" role="img" aria-label="Cercle chromatique à dessiner : trois disques rouge, vert et bleu qui se chevauchent ; jaune, magenta et cyan dans les zones communes à deux disques, blanc au centre ; deux couleurs opposées sont complémentaires">${s}</svg>`;
  }

  /* ---------- Indices des questions de couleur ---------- */
  const TXT_RVB = 'Dessine un cercle chromatique : trace trois disques qui se chevauchent, colorés avec les couleurs primaires d\'un écran, <b>rouge, vert, bleu</b>. Dans la zone commune à deux disques, écris leur mélange : <b>jaune</b> (rouge + vert), <b>cyan</b> (vert + bleu), <b>magenta</b> (bleu + rouge) ; au centre, blanc. La couleur perçue est <b>diamétralement opposée</b> à la couleur absorbée.';
  // (balises span affichées en bloc : le texte d'une question peut être placé dans un paragraphe)
  const indicesCouleur = () => `<span class="ap-icoul"><button type="button" class="btn-small" data-icoul>Indice</button>
      <span class="ap-icoul-i" hidden><span class="ap-icoul-t">${TXT_RVB}</span><span class="ap-cercle-zone">${svgCercleRVB(240)}</span></span>
      <span class="ap-icoul-i" hidden><span class="ap-icoul-t">Le cercle chromatique du cours :</span><span class="ap-cercle-zone">${svgCercle(300)}</span></span></span>`;
  // un appui montre l'indice suivant (le bouton disparaît après le second)
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-icoul]');
    if (!b) return;
    const caches = [...b.parentNode.querySelectorAll('.ap-icoul-i')].filter(x => x.hidden);
    if (caches.length) caches[0].hidden = false;
    if (caches.length <= 1) b.remove(); else b.textContent = 'Indice 2 : le cercle chromatique du cours';
  });

  /* ---------- Domaine visible ---------- */
  function svgVisible(W) {
    W = Math.min(W, 620);
    const H = 78, g = 46, d = 46, X = l => g + (l - 400) / 400 * (W - g - d);
    let s = '';
    for (let l = 400; l < 800; l += 2) s += `<rect x="${f1(X(l))}" y="14" width="${f1(X(l + 2) - X(l) + .6)}" height="26" fill="${rvbLambda(l + 1)}"/>`;
    s += `<rect x="4" y="14" width="${g - 6}" height="26" rx="6" fill="#ebe7f8"/><rect x="${f1(W - d + 2)}" y="14" width="${d - 6}" height="26" rx="6" fill="#f8e9dc"/>`;
    s += T(g / 2 + 1, 31, 'UV', { g: 800, c: ENCRE, t: 12 }) + T(W - d / 2, 31, 'IR', { g: 800, c: ENCRE, t: 12 });
    [400, 500, 600, 700, 800].forEach(l => { s += `<line x1="${f1(X(l))}" y1="40" x2="${f1(X(l))}" y2="46" stroke="${ENCRE}"/>` + T(X(l), 59, `${l} nm`, { t: 10.5 }); });
    s += fl(g, 70, W - 8, 70, ENCRE, { ep: 1.2, lt: 7 }) + T(W - 14, 66, 'λ', { g: 800, c: ENCRE, t: 12 });
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="ap-figure" role="img" aria-label="Domaine visible : de 400 nm (violet) à 800 nm (rouge), ultraviolet en dessous, infrarouge au-dessus">${s}</svg>`;
  }

  /* ---------- Droite d'étalonnage ---------- */
  function svgDroite(W, o) {
    W = Math.min(W, o.Wmax || 560);
    const H = o.H || Math.max(200, Math.min(300, Math.round(W * .58)));
    const gx = 46, dx = 18, hy = 18, by = 40;
    const X = x => gx + x / o.xmax * (W - gx - dx), Y = y => hy + (1 - y / o.ymax) * (H - hy - by);
    let s = '';
    const fx = o.fmtX || (v => fmt(+v.toFixed(6))), fy = o.fmtY || (v => fmt(+v.toFixed(6)));
    for (let x = 0; x <= o.xmax + 1e-9; x += o.pasX / 2) s += `<line x1="${f1(X(x))}" y1="${hy}" x2="${f1(X(x))}" y2="${H - by}" stroke="${COUL.grille}"/>`;
    for (let y = 0; y <= o.ymax + 1e-9; y += o.pasY / 2) s += `<line x1="${gx}" y1="${f1(Y(y))}" x2="${W - dx}" y2="${f1(Y(y))}" stroke="${COUL.grille}"/>`;
    s += `<line x1="${gx}" y1="${H - by}" x2="${W - dx + 4}" y2="${H - by}" stroke="${ENCRE}" stroke-width="1.4"/><line x1="${gx}" y1="${hy - 6}" x2="${gx}" y2="${H - by}" stroke="${ENCRE}" stroke-width="1.4"/>`;
    s += fl(gx, hy + 6, gx, hy - 9, ENCRE, { ep: 1.4, lt: 7 }) + fl(W - dx - 6, H - by, W - dx + 8, H - by, ENCRE, { ep: 1.4, lt: 7 });
    const nX = Math.round(o.xmax / o.pasX), sautX = W < 360 && nX > 6 ? 2 : 1;
    for (let i = 0; i <= nX; i += sautX) s += T(X(i * o.pasX), H - by + 14, fx(i * o.pasX));
    for (let y = 0; y <= o.ymax + 1e-9; y += o.pasY) s += T(gx - 5, Y(y) + 4, fy(y), { a: 'end' });
    s += T(W - dx, H - 6, supSvg(o.xlab), { a: 'end', g: 700, c: ENCRE, t: 11.5 }) + T(gx + 8, hy + 2, supSvg(o.ylab), { a: 'start', g: 800, c: ENCRE, t: 12 });
    // droite par l'origine (couleur de k) ou courbe avec palier
    if (o.courbe) {
      let d = '';
      for (let i = 0; i <= 120; i++) { const x = o.xmax * i / 120; d += (i ? 'L' : 'M') + f1(X(x)) + ',' + f1(Y(Math.min(o.ymax, o.courbe(x)))); }
      s += `<path d="${d}" fill="none" stroke="${ENCRE2}" stroke-width="1.6" stroke-dasharray="6 4"/>`;
    }
    if (o.k != null) {
      const xf = Math.min(o.xmax, o.ymax / o.k);
      s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${f1(X(xf))}" y2="${f1(Y(o.k * xf))}" stroke="${COUL.k}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    // plusieurs droites par l'origine, chacune nommée au bout (au-dessus du trait)
    (o.droites || []).forEach(d => {
      const xf = Math.min(o.xmax, o.ymax / d.k);
      s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${f1(X(xf))}" y2="${f1(Y(d.k * xf))}" stroke="${d.coul}" stroke-width="2.4" stroke-linecap="round"/>`;
      s += `<text x="${f1(X(xf) - 4)}" y="${f1(Y(d.k * xf) - 9)}" font-size="12.5" font-weight="800" fill="${d.coul}" text-anchor="end" stroke="#ffffff" stroke-width="3" paint-order="stroke" font-family="${POLICE}">${supSvg(d.nom)}</text>`;
    });
    (o.points || []).forEach(([x, y]) => { const px = X(x), py = Y(y), d = 5; s += `<path d="M${f1(px - d)},${f1(py)} h${2 * d} M${f1(px)},${f1(py - d)} v${2 * d}" stroke="${o.pointsCoul || COUL.pt}" stroke-width="2"/>`; });
    if (o.lecture) {
      const { x, y } = o.lecture, c = COUL.inc;
      s += fl(gx, Y(y), X(x), Y(y), c, { ep: 1.6, lt: 8, tirets: true }) + fl(X(x), Y(y), X(x), H - by, c, { ep: 1.6, lt: 8, tirets: true });
      s += `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="4" fill="${c}"/>`;
      if (o.lecture.ty) s += T(gx + 4, Y(y) - 5, o.lecture.ty, { a: 'start', g: 800, c, t: 11 });
      if (o.lecture.tx) s += T(X(x) + 4, H - by - 5, o.lecture.tx, { a: 'start', g: 800, c, t: 11 });
    }
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="ap-figure" role="img" aria-label="${(o.titre || 'Droite d\'étalonnage').replace(/"/g, '')}">${s}</svg>`;
  }
  const figDroite = o => AP.fig(W => svgDroite(W, o));

  /* ---------- Principe du dosage par étalonnage (① ② ③) ---------- */
  function svgPrincipe(W) {
    W = Math.min(W, 520);
    const H = 250;
    const o = { xmax: 5, ymax: 1.2, pasX: 1, pasY: .4, xlab: 'concentration c', ylab: 'grandeur mesurée (A ou σ)', k: .22, points: [[1, .22], [2, .45], [3, .65], [4, .89]], H, fmtX: () => '', fmtY: () => '', lecture: { y: .55, x: .55 / .22 }, Wmax: 520 };
    let s = svgDroite(W, o);
    // pastilles ① ② ③
    const gx = 46, dx = 18, hy = 18, by = 40, X = x => gx + x / o.xmax * (W - gx - dx), Y = y => hy + (1 - y / o.ymax) * (H - hy - by);
    const past = (x, y, n) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="${COUL.k}"/><text x="${f1(x)}" y="${f1(y + 4)}" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="${POLICE}">${n}</text>`;
    const extra = past(X(4.3), Y(.95) - 6, 1) + past(gx + 16, Y(.55) - 14, 2) + past(X(2.5) + 18, H - by - 16, 3);
    return s.replace('</svg>', extra + '</svg>');
  }

  /* ---------- Identifier un colorant alimentaire d'après λmax (cours 2b et série 2) ---------- */
  const COLORANTS = [
    { id: 't', nom: 'tartrazine', code: 'E102', l: 427, w: 38 }, { id: 's', nom: 'jaune orangé S', code: 'E110', l: 482, w: 36 },
    { id: 'z', nom: 'azorubine', code: 'E122', l: 516, w: 38 }, { id: 'p', nom: 'bleu patenté V', code: 'E131', l: 638, w: 26 }];
  const tableColorants = () => `<table class="som-tab"><thead><tr><th>Colorant</th><th>λ<sub>max</sub> (nm)</th></tr></thead><tbody>${COLORANTS.map(k => `<tr><td>${k.nom} (${k.code})</td><td>${k.l}</td></tr>`).join('')}</tbody></table>`;
  // énoncé (spectre du colorant k et tableau) et question à choix
  const enonceColorant = k => `<p>Spectre d'absorption d'un sirop qui contient un seul colorant alimentaire.</p>${figUV({ f: l => gauss(l, k.l, k.w, 1.2), amax: 1.6, pasA: .4, pasL: 100, arc: true, titre: 'Spectre d\'absorption d\'un sirop' })}${tableColorants()}`;
  const partieColorant = k => ({ type: 'choix', q: 'Quel colorant ce sirop contient-il ?', options: COLORANTS.map(x => ({ id: x.id, label: x.nom })), bonne: k.id, melanger: false,
    indices: Object.fromEntries(COLORANTS.filter(x => x !== k).map(x => [x.id, `Avec ce colorant, le sommet serait à ${x.l} nm. Lis λ<sub>max</sub> en abscisse, sous le sommet de la courbe.`])),
    solution: `<p>Le sommet de la courbe est vers λ<sub>max</sub> ≈ ${Math.round(k.l / 10) * 10} nm.</p><p>La valeur du tableau la plus proche est ${k.l} nm : c'est ${k.id === 'p' || k.id === 's' ? 'le' : k.id === 't' ? 'la' : 'l\''}${k.id === 'z' ? '' : ' '}<b>${k.nom}</b>.</p>` });

  Object.assign(AP, { COLORANTS, tableColorants, enonceColorant, partieColorant, supSvg, CERCLE, secteur, complementaire, rvbLambda, svgUV, figUV, gauss, svgCercle, svgCercleRVB, indicesCouleur, svgVisible, svgDroite, figDroite, svgPrincipe });
})();
