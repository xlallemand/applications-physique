/* ============================================================
   Animation « origine de la poussée d'Archimède » (cours 1b de
   l'application « Mouvements d'un fluide »). Chargé après mf.js et figures.js.

   MF.archimede() → emplacement HTML (MF.outil) ; l'animation s'y monte
   toute seule, en autant d'exemplaires qu'il le faut (« Afficher tout le
   cours ») : aucun id, aucun état global.
   - Bécher d'eau, boule immergée tenue par un fil : forces de pression
     autour (plus longues en bas) et leur résultante π⃗.
   - « Sortir la boule » : la boule monte et sort de l'eau, le niveau
     baisse ; la zone qu'elle occupait apparaît en pointillés, remplie
     d'eau, avec les mêmes forces de pression, π⃗ et le poids de cette eau
     (même longueur) ; le calcul P_eau = ρ_eau V g = π s'affiche.
   - « Remettre la boule » : retour au début.
   prefers-reduced-motion : pas de mouvement, le bouton passe d'une étape à l'autre.
   ============================================================ */
(function () {
  'use strict';
  const MF = window.MF;
  const { fl, nom, txt, COUL, ENCRE, ENCRE2, f1, V } = MF;
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // géométrie (unités du dessin)
  const X0 = 60, X1 = 240, YH = 80, YB = 280, CX = 150, R = 34, CY0 = 200, CY1 = 36;
  const N0 = 128;                                   // niveau de l'eau, boule immergée
  const DN = Math.PI * R * R / (X1 - X0);           // baisse du niveau quand la boule est sortie (aire du disque / largeur)

  // aire immergée d'un disque de centre cy sous le niveau n (sous la droite y = n)
  function aireSous(cy, n) {
    const d = n - cy;                               // distance du centre à la surface (> 0 : centre au-dessus de la surface)
    if (d >= R) return 0;
    if (d <= -R) return Math.PI * R * R;
    const a = Math.acos(d / R);
    return R * R * (a - Math.sin(a) * Math.cos(a));
  }
  // niveau de l'eau quand le centre de la boule est en cy
  function niveau(cy) {
    let n = N0;
    for (let k = 0; k < 4; k++) n = N0 + (Math.PI * R * R - aireSous(cy, n)) / (X1 - X0);
    return n;
  }
  // forces de pression autour d'un cercle (centre cy, surface de l'eau en n) : plus longues en profondeur
  function forcesPression(cy, n) {
    let s = '';
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6 + Math.PI / 12, ux = Math.cos(a), uy = Math.sin(a);
      const x = CX + R * ux, y = cy + R * uy, L = 7 + (y - n) * .14;
      s += fl(x + ux * (L + 4), y + uy * (L + 4), x + ux * 2, y + uy * 2, COUL.F, { ep: 1.8, lt: 7 });
    }
    return s;
  }

  function dessin(p) {
    const cy = CY0 + (CY1 - CY0) * p, n = niveau(cy), sortie = p >= 1, immergee = p <= 0;
    let s = `<rect x="${X0}" y="${f1(n)}" width="${X1 - X0}" height="${f1(YB - n)}" fill="${COUL.eau}"/>`;
    s += `<line x1="${X0}" y1="${f1(n)}" x2="${X1}" y2="${f1(n)}" stroke="${COUL.eauBord}" stroke-width="1.6"/>`;
    s += `<path d="M${X0 - 6},${YH} L${X0},${YH + 4} L${X0},${YB} L${X1},${YB} L${X1},${YH}" stroke="${COUL.paroi}" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`;
    if (sortie) {
      // la zone qu'occupait la boule : de l'eau, en pointillés, avec les mêmes forces de pression
      s += `<circle cx="${CX}" cy="${CY0}" r="${R}" fill="${COUL.eauFonce}" fill-opacity=".45" stroke="${ENCRE}" stroke-width="1.8" stroke-dasharray="6 5"/>`;
      s += forcesPression(CY0, n);
      s += fl(CX, CY0, CX, CY0 - 66, COUL.pi, { ep: 3, lt: 12 }) + nom(CX + 18, CY0 - 50, 'π', '', COUL.pi, { t: 17 });
      s += fl(CX, CY0, CX, CY0 + 66, COUL.eauBord, { ep: 3, lt: 12 }) + nom(CX + 26, CY0 + 58, 'P', 'eau', COUL.eauBord, { t: 16 });
      s += `<circle cx="${CX}" cy="${CY0}" r="3.4" fill="${ENCRE}"/>`;
      s += txt(X1 + 8, CY0 - 6, 'eau', { c: COUL.eauBord, g: 800, t: 12 }) + txt(X1 + 8, CY0 + 9, '« déplacée »', { c: COUL.eauBord, g: 800, t: 12 });
    }
    // fil et boule
    s += `<line x1="${CX}" y1="0" x2="${CX}" y2="${f1(cy - R)}" stroke="${ENCRE2}" stroke-width="1.4"/>`;
    s += `<circle cx="${CX}" cy="${f1(cy)}" r="${R}" fill="#c9b8e8" stroke="${ENCRE}" stroke-width="2"/>`;
    if (immergee) {
      s += forcesPression(cy, n);
      s += fl(CX, cy, CX, cy - 66, COUL.pi, { ep: 3, lt: 12 }) + nom(CX + 18, cy - 50, 'π', '', COUL.pi, { t: 17 });
      s += `<circle cx="${CX}" cy="${f1(cy)}" r="3.4" fill="${ENCRE}"/>`;
    }
    const aria = sortie ? 'La boule est sortie de l\'eau ; la zone qu\'elle occupait, en pointillés, est remplie d\'eau en équilibre : les forces de pression autour donnent la même poussée π, opposée au poids de cette eau'
      : immergee ? 'Boule immergée dans un bécher d\'eau : les forces de pression, plus grandes en bas qu\'en haut, ont pour résultante la poussée d\'Archimède π, vers le haut' : 'La boule sort de l\'eau';
    return `<svg viewBox="0 0 340 290" class="mf-figure mf-arch-svg" role="img" aria-label="${aria}">${s}</svg>`;
  }

  const TEXTES = {
    dedans: `<p><b>La boule est immergée.</b> L'eau appuie sur toute sa surface : les forces de pression sont perpendiculaires à la surface. La pression augmente avec la profondeur : les forces du <b>bas</b> sont plus grandes que celles du <b>haut</b>. Leur résultante, dirigée vers le haut, est la <b>poussée d'Archimède</b> ${V('π')}.</p>`,
    dehors: `<p><b>La boule est sortie.</b> Sa place est occupée par de l'<b>eau</b> (zone en pointillés) : le volume de fluide « déplacé » par la boule. Cette eau reste immobile : elle est <b>en équilibre</b>.</p>
      <p>L'eau autour appuie sur cette zone <b>exactement comme sur la boule</b> : la résultante des forces de pression est la même, ${V('π')}. Comme l'eau de la zone est en équilibre, ${V('π')} compense son poids : ${V('π')} = −${V('P', 'eau')}.</p>`,
  };

  function monter(div) {
    div.classList.add('mf-arch');
    div.innerHTML = `<div class="mf-arch-fig"></div><div class="mf-arch-cote"><div class="mf-arch-txt" aria-live="polite"></div>
      <div class="mf-arch-calc" hidden><p>Avec une boule de volume V = 0,50 L = 5,0 × 10<sup>−4</sup> m<sup>3</sup> :</p>
        ${MF.demo(['P<sub>eau</sub> = m<sub>eau</sub> × g = ρ<sub>eau</sub> × V × g', '= 1,00 × 10<sup>3</sup> × 5,0 × 10<sup>−4</sup> × 9,81', '≈ <span class="c">4,9 N</span>', '> donc la poussée vaut π = 4,9 N (même valeur, sens opposé).'])}</div>
      <div class="er-actions"><button type="button" class="btn-primary" data-a="b">Sortir la boule ↑</button></div></div>`;
    const fig = div.querySelector('.mf-arch-fig'), texte = div.querySelector('.mf-arch-txt'), calc = div.querySelector('.mf-arch-calc'), b = div.querySelector('[data-a="b"]');
    let p = 0, cible = 0, raf = null, t0 = 0;
    function afficher() {
      fig.innerHTML = dessin(p);
      if (p <= 0 || p >= 1) {
        texte.innerHTML = p >= 1 ? TEXTES.dehors : TEXTES.dedans;
        calc.hidden = p < 1;
        b.textContent = p >= 1 ? 'Remettre la boule ↓' : 'Sortir la boule ↑';
        b.disabled = false;
      }
    }
    function animer(now) {
      if (!t0) t0 = now;
      const u = Math.min(1, (now - t0) / 1600), e = u * u * (3 - 2 * u);
      p = cible ? e : 1 - e;
      afficher();
      if (u < 1) raf = requestAnimationFrame(animer); else raf = null;
    }
    b.onclick = () => {
      if (raf) return;
      cible = p >= 1 ? 0 : 1;
      if (reduit) { p = cible; afficher(); return; }
      b.disabled = true; calc.hidden = true; t0 = 0;
      raf = requestAnimationFrame(animer);
    };
    afficher();
  }

  MF.archimede = () => MF.outil(monter);
})();
