/* ============================================================
   En-tête illustré des applications (design « Chambre à bulles »)

   Chaque <header class="app-hero" data-dessin="…"> reçoit une image
   dessinée en canvas, dans la couleur de la matière, qui descend
   moins vite que la page (parallaxe). Les en-têtes ajoutés plus tard
   par l'application (écran d'accueil régénéré) sont pris en charge.

   Dessins disponibles (attribut data-dessin) :
     log        papier logarithmique (puissances de 10)
     regle      règles graduées avec préfixes (conversions)
     graphique  papier millimétré, droites et points de mesure
     noyaux     noyaux radioactifs et courbe N(t)
     puissance  tension et intensité déphasées, puissance instantanée
     transport  pylônes et lignes à haute tension, tension sinusoïdale
     cinematique  chronophotographies (positions successives) et vecteurs vitesse
     parabole   tirs paraboliques dans le champ de pesanteur (vecteurs vitesse, g⃗ vers le bas) et condensateur plan
                dévié par un faisceau de particules (mouvement dans un champ uniforme)
     wagon      wagon tiré sur des rails par des cordes à différents angles (travail d'une force)
     rotation   engrenages, arcs de cercle et sens de rotation (mouvements de rotation)
     fluides    château d'eau et niveaux, hauteur h, forces pressantes sur les parois (statique des fluides)
     ecoulement lignes de courant autour d'un profil d'aile (resserrées au-dessus) et tube de Venturi avec ses deux
                tubes verticaux (mouvements d'un fluide)
     lumiere    soleil, rayons ondulés (photons) et panneau photovoltaïque incliné (énergie transportée par la lumière)
     spectre    signal périodique non sinusoïdal en haut, raies de son spectre en dessous (spectre d'un signal, ondes sonores)
     antenne    pylône d'antenne relais qui émet des ondes, onde modulée en amplitude (ondes électromagnétiques)
     doppler    source en mouvement (petite voiture) et ses fronts d'onde circulaires, resserrés devant elle,
                écartés derrière ; à droite, un spectre de raies décalées vers le rouge (ondes sonores, effet Doppler)
     interferences  deux sources synchrones et leurs ondes circulaires qui se croisent (lignes de vibration
                nulle en filigrane), à droite un écran avec des franges brillantes et sombres (diffraction et interférences)
     orbites    orbite elliptique d'une planète avec le Soleil à un foyer, deux secteurs de même aire (loi des aires)
                et le vecteur vitesse tangent ; à droite, une planète et son satellite en orbite circulaire avec ses
                vecteurs vitesse et accélération (mouvement des satellites et des planètes)
     oscillo    écran d'oscilloscope quadrillé, signal périodique non sinusoïdal (forme de clarinette) qui défile
                lentement, un motif repassé plus épais et une double flèche « T » au-dessus (période et fréquence) ;
                dessin animé (immobile si l'utilisateur demande moins d'animations)
     circuit    schéma normalisé (générateur, résistances, ampèremètre, voltmètre, nœuds) et le même circuit
                recopié sur une table avec des fils souples (réaliser un montage électrique)
     ccm        plaques de chromatographie (trait de dépôt, taches à différentes hauteurs reliées par des
                pointillés, front de l'éluant) et une cuve fermée par son couvercle (chromatographie sur couche mince)
     fractions  disques et barres partagés
     molecules  modèles moléculaires en boules
     topologique  formules topologiques en zigzag, avec quelques OH, =O, NH₂, Cl, comme écrites au tableau (nomenclature)
     semidev    formules semi-développées CH₃–CH₂–CH(OH)…, avec quelques OH, =O, COOH, comme écrites au tableau (nomenclature de 1re)
     rayons     surface de séparation horizontale, normale en pointillés, rayons incidents et réfractés fins
                avec un arc d'angle, et un petit prisme qui étale un pinceau en éventail (réfraction, lentilles)
     loupe      lentille convergente (symbole) sur son axe optique avec ses foyers, construction de l'image A′B′
                d'un objet AB, et une loupe qui fait converger un faisceau de rayons parallèles en un point (lentilles)
     oeil       œil en coupe (cornée, iris, cristallin, rétine, nerf optique) et faisceau de rayons parallèles
                qui converge sur la rétine (modèle de l'œil)
     titrage    burette graduée au-dessus d'un bécher, courbe de titrage pH = f(V) en S décroissante avec ses deux
                tangentes parallèles, la parallèle du milieu et le volume équivalent (titrage pH-métrique)
     atome      noyau au centre (protons et neutrons), trois couches en pointillés avec leurs électrons (la couche
                externe entourée) et, à droite, les cases 1s 2s 2p 3s 3p remplies le long d'une flèche « Énergie »
                (atome et ions, classification périodique)
     verrerie   fiole jaugée avec son trait de jauge, pipette jaugée à deux traits au-dessus d'un bécher et tubes
                d'une échelle de teinte de plus en plus foncés, en traits fins (solutions, dilution, rappels de chimie)
     analyse    droite d'étalonnage (points de mesure, lecture d'une inconnue en pointillés) et spectre infrarouge
                en traits fins (axe décroissant, bandes vers le bas étiquetées O–H, C–H, C=O) (méthodes physiques d'analyse)
     cinetique  courbe x(t) qui tend vers son asymptote x_f (pointillés), repère du temps de demi-réaction
                (x_f/2 et t½) et tangente à l'origine ; à droite, un acte élémentaire écrit au tableau (NH₃ + H⁺)
                avec sa flèche courbe du doublet de N vers H⁺ (cinétique chimique, mécanismes)
     formules:physique | formules:redox | formules:pile | formules:combustion | formules:ph | formules:algebre
   ============================================================ */
(function () {
  'use strict';

  const F = 0.4;                                   // l'image défile à 60 % de la vitesse de la page
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Générateur pseudo-aléatoire reproductible (même image à chaque chargement) */
  function graine(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function trait(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  function courbe(ctx, f, x0, x1) {
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 3) x === x0 ? ctx.moveTo(x, f(x)) : ctx.lineTo(x, f(x));
    ctx.stroke();
  }
  const police = () => getComputedStyle(document.body).fontFamily;
  // voile couleur papier par-dessus un dessin (téléphone : le dessin passe derrière le texte de l'en-tête)
  function voile(ctx, w, h, opacite) {
    ctx.globalAlpha = opacite;
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim() || '#f3f1ec';
    ctx.fillRect(0, 0, w, h);
  }

  // Listes de formules pour le dessin « formules »
  const FORMULES = {
    physique: ['U = R × I', 'P = U × I', 'v = d / t', 'ρ = m / V', 'E = P × Δt', 'F = m × a', 'Ep = m g h',
               'Ec = ½ m v²', 'n = m / M', 'C = n / V', 'λ = c / f', 'P = F / S', 'Q = m c ΔT', 'W = F × d'],
    redox:    ['Cu²⁺ + 2e⁻ = Cu', 'Fe = Fe²⁺ + 2e⁻', 'Zn = Zn²⁺ + 2e⁻', 'Ag⁺ + e⁻ = Ag', 'Ox + n e⁻ = Red',
               'MnO₄⁻ + 8H⁺ + 5e⁻ = Mn²⁺ + 4H₂O', 'I₂ + 2e⁻ = 2I⁻', 'Al = Al³⁺ + 3e⁻', 'O₂ + 4H⁺ + 4e⁻ = 2H₂O'],
    pile:     ['Zn | Zn²⁺ ‖ Cu²⁺ | Cu', 'Zn = Zn²⁺ + 2e⁻', 'Cu²⁺ + 2e⁻ = Cu', 'anode (−)', 'cathode (+)', 'pont salin',
               'e⁻ →', 'I', 'COM', 'Zn + Cu²⁺ → Zn²⁺ + Cu', 'oxydation', 'réduction'],
    combustion: ['CH₄ + 2 O₂ → CO₂ + 2 H₂O', 'n = m / M', 'm = n × M', 'E = PC × m', 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O',
               'M(CO₂) = 44 g/mol', 'n / a = n / b', 'PC en MJ/kg', 'C₂H₆O + 3 O₂ → 2 CO₂ + 3 H₂O', 'M(H₂O) = 18 g/mol'],
    ph:       ['pH = −log([H₃O⁺] / c°)', '[H₃O⁺] = c° × 10⁻ᵖᴴ', 'log(10ᵃ) = a', '10ˡᵒᵍ ᵃ = a', 'log(a × b) = log a + log b',
               'log(a / b) = log a − log b', 'log(aⁿ) = n log a', 'c° = 1 mol·L⁻¹', 'log 1 = 0', 'pH = 2,3', 'pH = 7,0', 'log 10 = 1'],
    algebre:  ['2x + 3 = 7', 'x = 2', '3(x − 1) = 12', '5x = 20', 'x − 4 = 9', '7 = 2x − 5', '4x + 1 = 3x + 6',
               'x / 3 = 5', '−2x = 8', 'x = −4', 'ax + b = 0', 'x = −b / a']
  };

  const dessins = {
    // Papier logarithmique : les puissances de 10 sont régulièrement espacées
    log(ctx, w, h, c) {
      const decade = Math.max(150, Math.min(240, w / 6)), x0 = w * .06, y0 = h * .6;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let n = -1; n * decade < w + decade; n++) for (let k = 1; k < 10; k++) {
        const x = x0 + (n + Math.log10(k)) * decade;
        ctx.globalAlpha = k === 1 ? .28 : .1; trait(ctx, x, 0, x, h);
      }
      for (let n = -1; n * decade < h + decade; n++) for (let k = 1; k < 10; k++) {
        const y = y0 - (n + Math.log10(k)) * decade;
        ctx.globalAlpha = k === 1 ? .28 : .1; trait(ctx, 0, y, w, y);
      }
      ctx.globalAlpha = .7;
      for (let n = 0; n * decade < w; n++) {
        const x = x0 + n * decade;
        ctx.font = `600 13px ${police()}`; ctx.fillText('10', x + 5, 36);
        ctx.font = `600 9px ${police()}`; ctx.fillText(String(n - 3).replace('-', '−'), x + 21, 28);
      }
      ctx.lineWidth = 2.5;
      [[.5, .15, .8], [1, -.4, .55], [2, -1.6, .35]].forEach(([p, b, a]) => {
        ctx.globalAlpha = a;
        trait(ctx, x0 - decade, y0 - (b - p) * decade, x0 + 12 * decade, y0 - (b + 11 * p) * decade);
      });
    },

    // Règles graduées superposées, avec les préfixes du Système international
    regle(ctx, w, h, c) {
      const prefixes = ['k', 'h', 'da', '', 'd', 'c', 'm'];
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1.2;
      const pas = Math.max(9, w / 150);
      for (let r = 0, y = 34; y < h; r++, y += 92) {
        const dx = (r % 3) * pas * 3.3;
        ctx.globalAlpha = .45; trait(ctx, 0, y, w, y);
        for (let i = 0, x = -dx; x < w; i++, x += pas) {
          const haut = i % 10 === 0 ? 26 : i % 5 === 0 ? 17 : 10;
          ctx.globalAlpha = i % 10 === 0 ? .6 : .35; trait(ctx, x, y, x, y + haut);
          if (i % 10 === 0) {
            ctx.globalAlpha = .7; ctx.font = `600 12px ${police()}`;
            ctx.fillText((i / 10 % prefixes.length === 0 && r % 2 ? '1 ' : '') + prefixes[(i / 10 + r) % prefixes.length] + 'm', x + 4, y + 40);
          }
        }
      }
    },

    // Papier millimétré, droites passant par l'origine et points de mesure
    graphique(ctx, w, h, c, rnd) {
      const p = 22;
      ctx.strokeStyle = c; ctx.lineWidth = 1;
      for (let i = 0, x = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .07 : .16; trait(ctx, x, 0, x, h); }
      for (let i = 0, y = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .07 : .16; trait(ctx, 0, y, w, y); }
      const x0 = w * .45, y0 = h * .7;
      ctx.globalAlpha = .6; ctx.lineWidth = 2; trait(ctx, x0, 0, x0, y0); trait(ctx, x0, y0, w, y0);
      [[.35, .8], [.7, .45], [1.4, .3]].forEach(([k, a]) => {
        ctx.globalAlpha = a; ctx.lineWidth = 2.5; trait(ctx, x0, y0, w, y0 - (w - x0) * k);
        ctx.lineWidth = 2;
        for (let x = x0 + 60; x < w; x += 70) {
          const y = y0 - (x - x0) * k + (rnd() - .5) * 10, d = 6;
          if (y < 0) break;
          trait(ctx, x - d, y - d, x + d, y + d); trait(ctx, x - d, y + d, x + d, y - d);
        }
      });
    },

    // Noyaux qui se désintègrent au fil du temps (gauche → droite) et courbe N(t)
    noyaux(ctx, w, h, c, rnd) {
      const pas = 24, tau = w * .3;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1.2;
      for (let j = 0, y = pas / 2; y < h; y += pas, j++) for (let x = pas / 2 + (j % 2) * pas / 2; x < w; x += pas) {
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7);
        if (rnd() < 1 - Math.exp(-x / tau)) { ctx.globalAlpha = .22; ctx.stroke(); }
        else { ctx.globalAlpha = .45; ctx.fill(); }
      }
      const N = x => h * .06 + h * .6 * (1 - Math.exp(-x / tau));
      ctx.globalAlpha = .85; ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; courbe(ctx, N, 0, w);
      ctx.globalAlpha = 1; ctx.strokeStyle = c; ctx.lineWidth = 3; courbe(ctx, N, 0, w);
    },

    // Tension et intensité déphasées (en haut), puissance instantanée p = u × i (en bas)
    puissance(ctx, w, h, c) {
      const p = 22;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let i = 0, x = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .06 : .14; trait(ctx, x, 0, x, h); }
      for (let i = 0, y = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .06 : .14; trait(ctx, 0, y, w, y); }
      const per = Math.max(240, w / 4.5), om = 2 * Math.PI / per, phi = .9;
      // u et i autour de la ligne yu
      const yu = h * .3, A = h * .17;
      ctx.globalAlpha = .35; ctx.lineWidth = 1.5; trait(ctx, 0, yu, w, yu);
      ctx.globalAlpha = .75; ctx.lineWidth = 2.5; courbe(ctx, x => yu - A * Math.sin(om * x), 0, w);
      ctx.globalAlpha = .4; courbe(ctx, x => yu - A * .6 * Math.sin(om * x - phi), 0, w);
      // p = u × i : aires positives (foncées) et négatives (claires)
      const yp = h * .74, B = h * .2, f = x => Math.sin(om * x) * Math.sin(om * x - phi);
      ctx.globalAlpha = .35; ctx.lineWidth = 1.5; trait(ctx, 0, yp, w, yp);
      [[v => Math.max(v, 0), .22], [v => Math.min(v, 0), .09]].forEach(([g, a]) => {
        ctx.beginPath(); ctx.moveTo(0, yp);
        for (let x = 0; x <= w; x += 3) ctx.lineTo(x, yp - B * g(f(x)));
        ctx.lineTo(w, yp); ctx.closePath(); ctx.globalAlpha = a; ctx.fill();
      });
      ctx.globalAlpha = .7; ctx.lineWidth = 2.5; courbe(ctx, x => yp - B * f(x), 0, w);
    },

    // Disques et barres partagés en fractions
    fractions(ctx, w, h, c, rnd) {
      const pasX = 130, pasY = 140, R = 40;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1.8;
      for (let gy = 0; gy * pasY < h + pasY; gy++) for (let gx = 0; gx * pasX < w + pasX; gx++) {
        const cx = gx * pasX + (gy % 2) * pasX / 2, cy = pasY / 2 + gy * pasY;
        const n = 2 + Math.floor(rnd() * 7), k = 1 + Math.floor(rnd() * (n - 1));
        if ((gx + gy) % 3 === 1) {
          const L = 100, hb = 30, xg = cx - L / 2;
          for (let i = 0; i < n; i++) {
            ctx.beginPath(); ctx.rect(xg + i * L / n, cy - hb / 2, L / n, hb);
            if (i < k) { ctx.globalAlpha = .25; ctx.fill(); }
            ctx.globalAlpha = .55; ctx.stroke();
          }
        } else {
          for (let i = 0; i < n; i++) {
            const a1 = -Math.PI / 2 + i * 2 * Math.PI / n;
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a1, a1 + 2 * Math.PI / n); ctx.closePath();
            if (i < k) { ctx.globalAlpha = .25; ctx.fill(); }
            ctx.globalAlpha = .55; ctx.stroke();
          }
        }
      }
    },

    // Modèles moléculaires en boules (eau, dioxyde de carbone, méthane, dioxygène, ammoniac)
    molecules(ctx, w, h, c, rnd) {
      const modeles = [
        [[0, 0, 15], [-17, 12, 10], [17, 12, 10]],                                   // H2O
        [[-24, 0, 14], [0, 0, 14], [24, 0, 14]],                                     // CO2
        [[0, 0, 15], [0, -21, 10], [21, 0, 10], [0, 21, 10], [-21, 0, 10]],          // CH4
        [[-11, 0, 14], [11, 0, 14]],                                                  // O2
        [[0, 0, 15], [-19, 11, 10], [19, 11, 10], [0, -21, 10]],                      // NH3
      ];
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1.5;
      for (let ligne = 0, y = 45; y < h + 50; y += 100, ligne++) {
        for (let x = 40 + (ligne % 2) * 70 - rnd() * 30; x < w + 50; x += 135 + rnd() * 30) {
          const m = modeles[Math.floor(rnd() * modeles.length)], a = rnd() * 6.28, k = .85 + rnd() * .45;
          const ca = Math.cos(a), sa = Math.sin(a), alpha = .5 + rnd() * .5;
          // petites boules d'abord : les grosses passent devant
          m.slice().sort((p, q) => p[2] - q[2]).forEach(([mx, my, r]) => {
            ctx.beginPath(); ctx.arc(x + k * (mx * ca - my * sa), y + k * (mx * sa + my * ca), r * k, 0, 7);
            ctx.globalAlpha = (r > 12 ? .26 : .12) * alpha; ctx.fill();
            ctx.globalAlpha = .55 * alpha; ctx.stroke();
          });
        }
      }
    },

    // Spectres de raies (bandes traversées de raies) et étoiles
    topologique(ctx, w, h, c, rnd) {
      const L = 24, cx = L * Math.cos(Math.PI / 6), cy = L / 2;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const f = police();
      // trait un peu tremblé, comme à la craie
      const main = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1 + (rnd() - .5), y1 + (rnd() - .5)); ctx.quadraticCurveTo((x1 + x2) / 2 + (rnd() - .5) * 1.6, (y1 + y2) / 2 + (rnd() - .5) * 1.6, x2 + (rnd() - .5), y2 + (rnd() - .5)); ctx.stroke(); };
      // étiquette d'atome (indice plus petit et plus bas : NH₂)
      const etiq = (t, x, y) => {
        const m = t.match(/^([A-Za-z]+)(\d?)$/);
        ctx.font = `600 14px ${f}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const w1 = ctx.measureText(m[1]).width;
        ctx.fillText(m[1], x + (m[2] ? -3 : 0), y);
        if (m[2]) { ctx.font = `600 10px ${f}`; ctx.fillText(m[2], x - 3 + w1 / 2 + 3, y + 5); }
      };
      for (let ligne = 0, y0 = 42; y0 < h + 40; y0 += 92, ligne++) {
        for (let x0 = 16 + (ligne % 2) * 70 - rnd() * 24; x0 < w + 30; x0 += 175 + rnd() * 55) {
          ctx.globalAlpha = .4 + rnd() * .35; ctx.lineWidth = 1.6;
          const n = 3 + Math.floor(rnd() * 4);
          let s = rnd() < .5 ? 1 : -1;
          const pts = [[x0, y0]];
          for (let k = 0; k < n; k++) { const [x, y] = pts[k]; pts.push([x + cx, y - s * cy]); s = -s; }
          for (let k = 0; k < n; k++) main(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
          // double liaison : second trait à l'intérieur de l'angle
          if (rnd() < .35) {
            const k = 1 + Math.floor(rnd() * (n - 2)), [x1, y1] = pts[k], [x2, y2] = pts[k + 1], [xp, yp] = pts[k - 1];
            // décalé vers l'intérieur de l'angle (côté du sommet précédent), un peu plus court
            let nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
            if ((xp - (x1 + x2) / 2) * nx + (yp - (y1 + y2) / 2) * ny < 0) { nx = -nx; ny = -ny; }
            const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
            main(x1 + 5 * nx + 4 * ux, y1 + 5 * ny + 4 * uy, x2 + 5 * nx - 4 * ux, y2 + 5 * ny - 4 * uy);
          }
          // ramification sur un sommet intérieur
          if (n > 3 && rnd() < .65) {
            const k = 1 + Math.floor(rnd() * (n - 2)), [x, y] = pts[k], haut = y < pts[k - 1][1] ? -1 : 1;
            main(x, y, x, y + haut * L);
          }
          // groupe en bout de chaîne : OH, NH₂, Cl, ou =O sur l'avant-dernier sommet
          const g = ['OH', 'O', 'NH2', 'Cl', 'OH', 'O'][Math.floor(rnd() * 6)];
          const [xe, ye] = pts[n];
          if (g === 'O') {
            const [xa, ya] = pts[n - 1], haut = ya < pts[n - 2][1] ? -1 : 1;
            main(xa - 2.5, ya, xa - 2.5, ya + haut * (L - 7)); main(xa + 2.5, ya, xa + 2.5, ya + haut * (L - 7));
            etiq('O', xa, ya + haut * (L + 2));
          } else {
            const xg = xe + cx, yg = ye - s * cy;
            main(xe, ye, xg - cx * .3, yg + s * cy * .3);
            etiq(g, xg + 6, yg);
          }
        }
      }
    },
    // Formules semi-développées écrites au tableau : CH₃–CH₂–CH(OH)–…, ramifications au-dessus ou au-dessous,
    // C=O (cétone), OH ou COOH en bout de chaîne
    semidev(ctx, w, h, c, rnd) {
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineCap = 'round';
      const f = police(), B = 13;                     // B : longueur d'une liaison
      // trait un peu tremblé, comme à la craie
      const main = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1 + (rnd() - .5), y1 + (rnd() - .5)); ctx.quadraticCurveTo((x1 + x2) / 2 + (rnd() - .5) * 1.4, (y1 + y2) / 2 + (rnd() - .5) * 1.4, x2 + (rnd() - .5), y2 + (rnd() - .5)); ctx.stroke(); };
      // largeur d'un groupe d'atomes (chiffres en indice, plus petits)
      const morceaux = t => t.match(/[A-Za-z]+|\d/g);
      const largeur = t => morceaux(t).reduce((l, m) => { ctx.font = /\d/.test(m) ? `600 10px ${f}` : `600 14px ${f}`; return l + ctx.measureText(m).width; }, 0);
      // écrit un groupe à partir de x (bord gauche), centré verticalement sur y ; renvoie sa largeur
      const groupe = (t, x, y) => {
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        let xc = x;
        morceaux(t).forEach(m => {
          const ind = /\d/.test(m);
          ctx.font = ind ? `600 10px ${f}` : `600 14px ${f}`;
          ctx.fillText(m, xc, ind ? y + 5 : y);
          xc += ctx.measureText(m).width;
        });
        return xc - x;
      };
      // largeur de la première lettre (pour centrer une liaison verticale sur l'atome)
      const l1 = t => { ctx.font = `600 14px ${f}`; return ctx.measureText(t[0]).width; };
      for (let ligne = 0, y0 = 44; y0 < h + 40; y0 += 96, ligne++) {
        for (let x0 = 14 + (ligne % 2) * 60 - rnd() * 30; x0 < w + 30; x0 += 50 + rnd() * 50) {
          ctx.globalAlpha = .4 + rnd() * .35; ctx.lineWidth = 1.5;
          const n = 3 + Math.floor(rnd() * 3), haut = rnd() < .5 ? -1 : 1;
          // la chaîne : CH₃ au début, puis CH₂ ou CH (ramifié par un CH₃), puis le bout ; un seul groupe
          // caractéristique : C=O ou CH–OH dans la chaîne, ou OH (après un CH₂) ou COOH au bout
          const ch = ['CH3'];
          for (let k = 1; k < n - 1; k++) ch.push(rnd() < .7 ? 'CH2' : 'CH');
          const g = Math.floor(rnd() * 4), k0 = 1 + Math.floor(rnd() * (n - 2));
          if (g === 0) ch[k0] = 'C';
          if (g === 1) ch[k0] = 'CHOH';
          ch.push(g === 2 && ch[n - 2] === 'CH2' ? 'OH' : g === 3 ? 'COOH' : 'CH3');
          let x = x0;
          ch.forEach((t, k) => {
            const ecrit = t === 'CHOH' ? 'CH' : t, l = largeur(ecrit), xm = x + l1(t) / 2;
            groupe(ecrit, x, y0);
            // ramification d'un CH (CH₃, ou OH pour CHOH), double liaison C=O d'un C
            if (t === 'CH' || t === 'C' || t === 'CHOH') {
              const y1 = y0 + haut * 10, y2 = y0 + haut * (10 + B);
              if (t === 'C') { main(xm - 2.5, y1, xm - 2.5, y2); main(xm + 2.5, y1, xm + 2.5, y2); }
              else main(xm, y1, xm, y2);
              const r = t === 'C' ? 'O' : t === 'CHOH' ? 'OH' : 'CH3';
              groupe(r, xm - l1(r) / 2, y2 + haut * 9);
            }
            x += l;
            if (k < ch.length - 1) { main(x + 2, y0, x + 2 + B, y0); x += B + 4; }
          });
          x0 = x;
        }
      }
    },
    spectres(ctx, w, h, c, rnd) {
      ctx.fillStyle = c; ctx.strokeStyle = c;
      for (let y = 22, ligne = 0; y < h; y += 62, ligne++) {
        const x0 = -rnd() * 120, larg = w + 160;
        ctx.globalAlpha = .07; ctx.fillRect(x0, y, larg, 26);
        ctx.globalAlpha = .35; ctx.lineWidth = 1; ctx.strokeRect(x0 + .5, y + .5, larg, 26);
        for (let x = x0 + 10 + rnd() * 40; x < w; x += 12 + rnd() * 70) {
          ctx.globalAlpha = .2 + rnd() * .5;
          ctx.fillRect(x, y, 2 + Math.floor(rnd() * 2), 26);
        }
      }
      // étoiles à quatre branches
      for (let i = 0; i < Math.round(w / 90); i++) {
        const x = rnd() * w, y = rnd() * h, r = 4 + rnd() * 7;
        ctx.globalAlpha = .35 + rnd() * .4;
        ctx.beginPath();
        ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
        ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
      }
    },

    // Schéma normalisé (générateur, ampèremètre, résistances, voltmètre en dérivation, nœuds) et le même
    // circuit sur une table : générateur, multimètre, plaquettes, fils souples (montage électrique)
    circuit(ctx, w, h, c) {
      // points d'une courbe de Bézier (fil souple)
      const courbeB = (a, c1, c2, b, n) => Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n, u = 1 - t;
        return [u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1]];
      });
      const hb = h / (1 + (reduit ? 0 : F));          // hauteur visible de l'en-tête
      const p = 26;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, 0, y, w, y); }

      // ---- schéma normalisé : générateur en haut, ampèremètre à gauche, deux résistances en bas, voltmètre en dérivation ----
      const k = Math.min(1, w / 1100);
      const x0 = w * (w < 700 ? .5 : .46), x1 = x0 + 230 * k + 60, y0 = hb * .2, y1 = hb * .62;
      const r = 13, xm = (x0 + x1) / 2;
      ctx.globalAlpha = .42; ctx.lineWidth = 1.6;
      // fils (avec les trous des dipôles)
      trait(ctx, x0, y0, xm - r, y0); trait(ctx, xm + r, y0, x1, y0);
      const ya = (y0 + y1) / 2;
      trait(ctx, x0, y0, x0, ya - r); trait(ctx, x0, ya + r, x0, y1);
      const ra1 = x0 + (x1 - x0) * .3, ra2 = x0 + (x1 - x0) * .7, lr = 22;
      trait(ctx, x0, y1, ra1 - lr, y1); trait(ctx, ra1 + lr, y1, ra2 - lr, y1); trait(ctx, ra2 + lr, y1, x1, y1); trait(ctx, x1, y1, x1, y0);
      // générateur, ampèremètre
      ctx.beginPath(); ctx.arc(xm, y0, r, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(x0, ya, r, 0, 7); ctx.stroke();
      ctx.font = `700 13px ${police()}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('G', xm, y0 + 1); ctx.fillText('A', x0, ya + 1);
      ctx.fillText('+', xm - 18, y0 - 16); ctx.fillText('−', xm + 18, y0 - 16);
      // résistances
      ctx.strokeRect(ra1 - lr, y1 - 8, 2 * lr, 16); ctx.strokeRect(ra2 - lr, y1 - 8, 2 * lr, 16);
      // voltmètre en dérivation sur la première résistance, deux nœuds
      const yv = y1 + hb * .16, n1 = ra1 - lr - 14, n2 = ra1 + lr + 14;
      trait(ctx, n1, y1, n1, yv); trait(ctx, n2, y1, n2, yv); trait(ctx, n1, yv, ra1 - r, yv); trait(ctx, ra1 + r, yv, n2, yv);
      ctx.beginPath(); ctx.arc(ra1, yv, r, 0, 7); ctx.stroke(); ctx.fillText('V', ra1, yv + 1);
      [[n1, y1], [n2, y1]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill(); });
      // flèche de tension
      ctx.lineWidth = 1.2; trait(ctx, ra1 + lr, y1 - 18, ra1 - lr + 6, y1 - 18);
      ctx.beginPath(); ctx.moveTo(ra1 - lr, y1 - 18); ctx.lineTo(ra1 - lr + 8, y1 - 22); ctx.lineTo(ra1 - lr + 8, y1 - 14); ctx.fill();

      // ---- la table : le même circuit avec du vrai matériel, en traits fins ----
      const t0 = x1 + 70 * k + 40;
      const rect = (x, y, l, H, a) => { ctx.globalAlpha = a; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, l, H, 8) : ctx.rect(x, y, l, H); ctx.stroke(); };
      ctx.lineWidth = 1.4;
      // générateur (écran, bouton, bornes)
      const gx = t0 + 70, gy = hb * .1;
      rect(gx, gy, 120, 68, .4); rect(gx + 10, gy + 10, 52, 24, .3);
      ctx.beginPath(); ctx.arc(gx + 92, gy + 24, 12, 0, 7); ctx.stroke();
      const gp = [gx + 40, gy + 54], gm = [gx + 80, gy + 54];
      // multimètre (écran, cadran, bornes), à gauche sous le générateur
      const mx = t0, my = hb * .36;
      rect(mx, my, 64, 100, .4); rect(mx + 8, my + 8, 48, 20, .3);
      ctx.beginPath(); ctx.arc(mx + 32, my + 54, 16, 0, 7); ctx.stroke();
      const m10 = [mx + 12, my + 88], mc = [mx + 40, my + 88];
      // deux résistances sur leur plaquette
      const p1x = t0 + 96, p2x = t0 + 176, py = hb * .62;
      rect(p1x, py, 64, 36, .4); rect(p2x, py, 64, 36, .4);
      rect(p1x + 18, py + 7, 28, 9, .35); rect(p2x + 18, py + 7, 28, 9, .35);
      const r1a = [p1x + 12, py + 26], r1b = [p1x + 52, py + 26], r2a = [p2x + 12, py + 26], r2b = [p2x + 52, py + 26];
      // bornes
      ctx.globalAlpha = .5;
      [gp, gm, m10, mc, r1a, r1b, r2a, r2b].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.stroke(); });
      // fils souples dans l'ordre de la boucle : + → 10A (par-dessous le multimètre), COM → R1, R1 → R2, R2 → −
      const fils = [
        courbeB(gp, [gp[0] - 6, m10[1] + 60], [m10[0] - 4, m10[1] + 50], m10, 40),
        courbeB(mc, [mc[0] + 4, mc[1] + 34], [r1a[0] - 16, r1a[1] + 34], r1a, 40),
        courbeB(r1b, [r1b[0] + 6, r1b[1] + 26], [r2a[0] - 6, r2a[1] + 26], r2a, 30),
        courbeB(r2b, [r2b[0] + 30, r2b[1] + 16], [gm[0] + 70, gm[1] + 40], gm, 40),
      ];
      ctx.globalAlpha = .38; ctx.lineWidth = 2.2;
      fils.forEach(l => { ctx.beginPath(); l.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); });
    },

    // Plaques de chromatographie (trait de dépôt, taches reliées par des pointillés, front de l'éluant)
    // et une cuve à élution fermée par son couvercle (chromatographie sur couche mince)
    ccm(ctx, w, h, c) {
      const hb = h / (1 + (reduit ? 0 : F));          // hauteur visible de l'en-tête
      const p = 26;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, 0, y, w, y); }
      const k = Math.min(1, w / 1100);
      // ---- trois plaques : dépôts 1, 2 et le mélange 3 (taches de 1 et 2, et une autre espèce) ----
      const pl = 64 * k + 26, ph = hb * .68, py = hb * .14, x0 = w * (w < 700 ? .5 : .56), ecart = pl + 22 * k + 10;
      const yT = py + ph - 20, yF = py + 16, H = yT - yF;
      const taches = [[.78], [.3], [.78, .3, .55]];
      const pos = [];
      taches.forEach((l, i) => {
        const x = x0 + i * ecart;
        ctx.globalAlpha = .42; ctx.lineWidth = 1.6; ctx.strokeRect(x, py, pl, ph);
        // trait de dépôt et front de l'éluant, au crayon
        ctx.globalAlpha = .35; ctx.lineWidth = 1.2; trait(ctx, x + 6, yT, x + pl - 6, yT); trait(ctx, x + 6, yF, x + pl - 6, yF);
        ctx.font = `700 13px ${police()}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.globalAlpha = .45; ctx.fillText(String(i + 1), x + pl / 2, yT + 11);
        l.forEach(hr => {
          const y = yT - hr * H;
          ctx.globalAlpha = .4; ctx.beginPath(); ctx.ellipse(x + pl / 2, y, 8, 6.5, 0, 0, 7); ctx.fill();
          pos.push([x + pl / 2, y, hr]);
        });
      });
      // pointillés entre taches de même hauteur
      ctx.globalAlpha = .4; ctx.lineWidth = 1.4; ctx.setLineDash([5, 5]);
      [.78, .3].forEach(hr => {
        const l = pos.filter(q => q[2] === hr);
        trait(ctx, l[0][0] + 11, l[0][1], l[l.length - 1][0] - 11, l[0][1]);
      });
      ctx.setLineDash([]);
      // ---- la cuve : verre, éluant, plaque en cours d'élution, couvercle ----
      const cx = x0 + 3 * ecart + 20 * k + 10, cw = pl + 44, cy = hb * .16, ch = hb * .7;
      ctx.globalAlpha = .45; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + ch - 10); ctx.quadraticCurveTo(cx, cy + ch, cx + 10, cy + ch);
      ctx.lineTo(cx + cw - 10, cy + ch); ctx.quadraticCurveTo(cx + cw, cy + ch, cx + cw, cy + ch - 10); ctx.lineTo(cx + cw, cy); ctx.stroke();
      ctx.globalAlpha = .3; ctx.fillRect(cx - 8, cy - 9, cw + 16, 8);
      ctx.globalAlpha = .12; ctx.fillRect(cx + 2, cy + ch - 22, cw - 4, 20);
      const qx = cx + 22, qy = cy + 18, qh = ch - 20;
      ctx.globalAlpha = .4; ctx.lineWidth = 1.4; ctx.strokeRect(qx, qy, pl, qh);
      // partie mouillée jusqu'au front ondulé, taches qui montent
      const yf = qy + qh * .45;
      ctx.globalAlpha = .1; ctx.beginPath(); ctx.moveTo(qx, qy + qh);
      for (let x = 0; x <= pl; x += 4) ctx.lineTo(qx + x, yf + 2.5 * Math.sin(x / 7));
      ctx.lineTo(qx + pl, qy + qh); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = .35; ctx.lineWidth = 1.2; trait(ctx, qx + 6, qy + qh - 14, qx + pl - 6, qy + qh - 14);
      [[.3, .25], [.7, .55]].forEach(([fx, hr]) => {
        ctx.globalAlpha = .4; ctx.beginPath(); ctx.ellipse(qx + pl * fx, qy + qh - 14 - hr * (qy + qh - 14 - yf), 6, 5, 0, 0, 7); ctx.fill();
      });
    },

    // Pylônes à haute tension reliés par des câbles (chaînette), tension sinusoïdale en fond
    transport(ctx, w, h, c) {
      const p = 24;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let i = 0, x = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .12; trait(ctx, x, 0, x, h); }
      for (let i = 0, y = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .12; trait(ctx, 0, y, w, y); }
      // tension sinusoïdale, très légère
      ctx.globalAlpha = .18; ctx.lineWidth = 2.5;
      const per = Math.max(260, w / 4);
      courbe(ctx, x => h * .3 - h * .12 * Math.sin(2 * Math.PI * x / per), 0, w);
      // pylône : treillis vu de face, deux consoles portant les câbles ; renvoie les points d'accroche
      function pylone(x, base, H, a) {
        const L = H * .16, haut = base - H;
        ctx.globalAlpha = a; ctx.lineWidth = 2;
        trait(ctx, x - L, base, x - L * .25, haut); trait(ctx, x + L, base, x + L * .25, haut);
        ctx.lineWidth = 1;
        for (let k = 0; k < 7; k++) {
          const y1 = base - k * H / 7, y2 = base - (k + 1) * H / 7;
          const e1 = L - (L * .75) * k / 7, e2 = L - (L * .75) * (k + 1) / 7;
          trait(ctx, x - e1, y1, x + e2, y2); trait(ctx, x + e1, y1, x - e2, y2);
        }
        const c1 = haut + H * .12, c2 = haut + H * .32;
        ctx.lineWidth = 2;
        trait(ctx, x - L * 1.6, c1, x + L * 1.6, c1); trait(ctx, x - L * 2, c2, x + L * 2, c2);
        trait(ctx, x - L * .25, haut, x, haut - H * .08); trait(ctx, x + L * .25, haut, x, haut - H * .08);
        return [[x - L * 1.5, c1], [x + L * 1.5, c1], [x - L * 1.9, c2], [x + L * 1.9, c2]];
      }
      const ecart = Math.max(260, w / 3.6), H = h * .62, base = h * 1.02;
      const pts = [];
      for (let x = ecart * .35, k = 0; x < w + ecart; x += ecart, k++) pts.push(pylone(x, base - (k % 2) * h * .04, H, .42));
      // câbles : chaînettes entre deux pylônes voisins
      ctx.lineWidth = 1.5; ctx.globalAlpha = .38;
      for (let k = 0; k + 1 < pts.length; k++) for (let j = 0; j < 4; j++) {
        const [x1, y1] = pts[k][j], [x2, y2] = pts[k + 1][j], f = ecart * .07;
        ctx.beginPath(); ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 2 * f, x2, y2); ctx.stroke();
      }
    },

    // Chronophotographies : positions successives d'un projectile et d'un point
    // en mouvement circulaire, avec quelques vecteurs vitesse tangents
    cinematique(ctx, w, h, c) {
      const p = 26;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .06 : .13; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .06 : .13; trait(ctx, 0, y, w, y); }
      function fleche(x, y, dx, dy, a) {
        const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, t = 10;
        ctx.globalAlpha = a; ctx.lineWidth = 2.5; trait(ctx, x, y, x + dx - ux * 4, y + dy - uy * 4);
        ctx.beginPath(); ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(x + dx - ux * t - uy * t * .45, y + dy - uy * t + ux * t * .45);
        ctx.lineTo(x + dx - ux * t + uy * t * .45, y + dy - uy * t - ux * t * .45); ctx.closePath(); ctx.fill();
      }
      // projectiles : x = v0x t, y = v0y t − g t² / 2
      [[w * .5, h * .92, 95, -150, .55, 1], [w * .6, h * .95, 120, -110, .32, .8]].forEach(([x0, y0, vx, vy, a, k]) => {
        const g = 60, dt = .5 * k, n = Math.ceil((2 * -vy / g) / dt) + 2;
        for (let i = 0; i < n; i++) {
          const t = i * dt, x = x0 + vx * t * k * 1.6, y = y0 + (vy * t + g * t * t / 2) * k * 1.6;
          if (x > w + 10) break;
          ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
          // vecteur vitesse tangent, long d'un demi-intervalle : il ne rejoint pas la position suivante
          const e = dt * k * 1.6 * .5;
          if (i === 2 || i === Math.floor(n / 2) || i === n - 3) fleche(x, y, vx * e, (vy + g * t) * e, a * .9);
        }
      });
      // mouvement circulaire : vecteur vitesse tangent, accélération vers le centre
      const cx = w * .84, cy = h * .32, r = Math.min(110, h * .24);
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        ctx.globalAlpha = .4; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
      }
      const a0 = -Math.PI / 4, xm = cx + r * Math.cos(a0), ym = cy + r * Math.sin(a0);
      fleche(xm, ym, 60 * Math.sin(a0), -60 * Math.cos(a0), .6);
      fleche(xm, ym, -r * .5 * Math.cos(a0), -r * .5 * Math.sin(a0), .45);
      ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill();
    },

    // Tirs paraboliques depuis un même point (angles différents, g vers le bas) et,
    // à droite, un condensateur plan qui dévie un faisceau de particules
    parabole(ctx, w, h, c) {
      const p = 26;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, 0, y, w, y); }
      function fleche(x, y, dx, dy, a) {
        const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, t = 10;
        ctx.globalAlpha = a; ctx.lineWidth = 2.5; trait(ctx, x, y, x + dx - ux * 4, y + dy - uy * 4);
        ctx.beginPath(); ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(x + dx - ux * t - uy * t * .45, y + dy - uy * t + ux * t * .45);
        ctx.lineTo(x + dx - ux * t + uy * t * .45, y + dy - uy * t - ux * t * .45); ctx.closePath(); ctx.fill();
      }
      // sol et point de lancer
      const x0 = w * .6, y0 = h * .9;
      ctx.globalAlpha = .35; ctx.lineWidth = 2; trait(ctx, w * .55, y0 + 2, w, y0 + 2);
      // portée R pour 45° (g = 1 en unités du dessin, v² = R) ; hauteur maximale R sin²α / 2
      const R = Math.min(w * .36, (h * .5) / .41);
      [[25, .3], [45, .55], [65, .38]].forEach(([deg, a]) => {
        const r = deg * Math.PI / 180, v = Math.sqrt(R), vx = v * Math.cos(r), vy = v * Math.sin(r), T = 2 * vy;
        ctx.globalAlpha = a; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
        ctx.beginPath();
        for (let k = 0; k <= 60; k++) { const t = T * k / 60, x = x0 + vx * t, y = y0 - (vy * t - t * t / 2); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke(); ctx.setLineDash([]);
        if (deg === 45) fleche(x0, y0, vx * 3, -vy * 3, .6);
      });
      // vecteur g
      fleche(w * .93, h * .5, 0, 60, .45);
      // condensateur plan et faisceau dévié
      const cx = w * .74, cy = h * .26, L = Math.min(220, w * .2), e = Math.min(46, h * .12);
      ctx.globalAlpha = .45; ctx.lineWidth = 5; trait(ctx, cx, cy - e, cx + L, cy - e); trait(ctx, cx, cy + e, cx + L, cy + e);
      ctx.font = `700 16px ${police()}`;
      for (let k = 0; k < 4; k++) { ctx.globalAlpha = .5; ctx.fillText('+', cx + 18 + k * L / 4, cy - e - 10); ctx.fillText('−', cx + 18 + k * L / 4, cy + e + 22); }
      ctx.lineWidth = 2; ctx.globalAlpha = .5; ctx.beginPath();
      for (let x = 0; x <= L * 1.4; x += 4) { const y = x <= L ? -.55 * e * (x / L) * (x / L) : -.55 * e - 1.1 * e * (x - L) / L; x ? ctx.lineTo(cx - 60 + 60 + x, cy + y) : ctx.moveTo(cx - 60, cy); }
      ctx.stroke();
      fleche(cx + L * .82, cy - e * .45, 0, e * .8, .4);
    },

    // Wagon sur des rails, tiré par des cordes à différents angles (forces et angle α),
    // formule du travail en filigrane
    wagon(ctx, w, h, c) {
      const p = 26;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, 0, y, w, y); }
      function fleche(x, y, ang, L, a) {
        const r = ang * Math.PI / 180, ux = Math.cos(r), uy = -Math.sin(r), t = 11;
        const x2 = x + L * ux, y2 = y + L * uy;
        ctx.globalAlpha = a; ctx.lineWidth = 3; trait(ctx, x, y, x2 - ux * 5, y2 - uy * 5);
        ctx.beginPath(); ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - ux * t - uy * t * .45, y2 - uy * t + ux * t * .45);
        ctx.lineTo(x2 - ux * t + uy * t * .45, y2 - uy * t - ux * t * .45); ctx.closePath(); ctx.fill();
      }
      // rails et traverses
      const yR = h * .56;
      for (let x = 4; x < w; x += 24) { ctx.globalAlpha = .14; ctx.lineWidth = 6; trait(ctx, x, yR - 5, x, yR + 19); }
      ctx.globalAlpha = .4; ctx.lineWidth = 2.5; trait(ctx, 0, yR, w, yR); trait(ctx, 0, yR + 14, w, yR + 14);
      // wagons : caisse, fenêtres, roues
      function wagon(x, a) {
        const L = 150, H = 62, y = yR - H - 10;
        ctx.globalAlpha = a; ctx.lineWidth = 2.5; ctx.strokeRect(x, y, L, H);
        ctx.lineWidth = 1.5;
        for (let k = 0; k < 4; k++) ctx.strokeRect(x + 12 + k * 34, y + 12, 24, 20);
        ctx.lineWidth = 2.5;
        [x + 30, x + L - 30].forEach(xr => { ctx.beginPath(); ctx.arc(xr, yR - 4, 9, 0, 7); ctx.stroke(); });
        return [x + L, y + H / 2];
      }
      wagon(w * .1, .25);
      const [xf, yf] = wagon(w * .52, .5);
      // forces : dans le sens du déplacement, en biais, perpendiculaire ; arc de l'angle α
      fleche(xf, yf, 0, 120, .55);
      fleche(xf, yf - 12, 35, 110, .4);
      fleche(xf - 75, yR - 72, 90, 70, .3);
      ctx.globalAlpha = .45; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(xf, yf - 12, 54, -35 * Math.PI / 180, 0); ctx.stroke();
      ctx.font = `600 22px ${police()}`; ctx.fillText('α', xf + 62, yf - 26);
      // formules en filigrane
      ctx.font = `600 20px ${police()}`; ctx.globalAlpha = .22;
      ctx.fillText('W = F × AB × cos α', w * .06, h * .2);
      ctx.fillText('ΔEc = Σ W', w * .7, h * .16);
      ctx.font = `500 17px ${police()}`; ctx.globalAlpha = .16;
      ctx.fillText('Ec = ½ m v²', w * .36, h * .1);
    },

    // Engrenages qui s'entraînent, arcs de cercle avec leur sens de rotation, angle θ ;
    // formules du chapitre en filigrane
    rotation(ctx, w, h, c) {
      const p = 26;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, 0, y, w, y); }
      // roue dentée de centre (cx, cy), rayon r, n dents, tournée de a0
      function engrenage(cx, cy, r, n, a0, a) {
        const d = r * .16, pas = 2 * Math.PI / n;
        ctx.globalAlpha = a; ctx.lineWidth = 2.5; ctx.beginPath();
        for (let k = 0; k < n; k++) {
          const t = a0 + k * pas, pt = (rr, aa) => [cx + rr * Math.cos(aa), cy + rr * Math.sin(aa)];
          [[r - d, t], [r - d, t + pas * .2], [r + d, t + pas * .3], [r + d, t + pas * .55], [r - d, t + pas * .65]].forEach(([rr, aa], j) => {
            const [x, y] = pt(rr, aa);
            if (k === 0 && j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          });
        }
        ctx.closePath(); ctx.stroke();
        ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r * .55, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, r * .12, 0, 7); ctx.stroke();
        for (let k = 0; k < 4; k++) { const t = a0 + k * Math.PI / 2; trait(ctx, cx + r * .12 * Math.cos(t), cy + r * .12 * Math.sin(t), cx + r * .55 * Math.cos(t), cy + r * .55 * Math.sin(t)); }
      }
      // flèche courbe : arc de centre (cx, cy), de a1 à a2 (radians, sens du canvas), pointe au bout
      function arcFleche(cx, cy, r, a1, a2, a) {
        ctx.globalAlpha = a; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx, cy, r, a1, a2, a2 < a1); ctx.stroke();
        // pointe alignée sur la fin du trait : direction de la corde entre le point de l'arc situé à une
        // longueur de pointe en arrière et l'extrémité (et non la seule tangente au bout)
        const s = a2 > a1 ? 1 : -1, x = cx + r * Math.cos(a2), y = cy + r * Math.sin(a2), t = 11, ap = a2 - s * t / r;
        const xp = cx + r * Math.cos(ap), yp = cy + r * Math.sin(ap), n = Math.hypot(x - xp, y - yp) || 1, tx = (x - xp) / n, ty = (y - yp) / n;
        ctx.beginPath(); ctx.moveTo(x + tx * 4, y + ty * 4);
        ctx.lineTo(x - tx * t - ty * t * .45, y - ty * t + tx * t * .45);
        ctx.lineTo(x - tx * t + ty * t * .45, y - ty * t - tx * t * .45); ctx.closePath(); ctx.fill();
      }
      const r1 = Math.min(110, h * .3), x1 = w * .72, y1 = h * .42, r2 = r1 * .62, x2 = x1 + (r1 + r2) * .97, y2 = y1 + r1 * .35;
      engrenage(x1, y1, r1, 18, .1, .4);
      engrenage(x2 - (r1 + r2) * .02, y2, r2, 11, .25, .3);
      arcFleche(x1, y1, r1 * 1.35, -2.6, -1.7, .45);
      arcFleche(x2, y2, r2 * 1.45, 1.2, .2, .35);
      // cercle, rayon et angle θ (à gauche)
      const cx = w * .22, cy = h * .55, R = Math.min(120, h * .34);
      ctx.globalAlpha = .3; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = .45; trait(ctx, cx, cy, cx + R, cy); trait(ctx, cx, cy, cx + R * Math.cos(-1), cy + R * Math.sin(-1));
      ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, -1, 0); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 34, -1, 0); ctx.stroke();
      ctx.font = `600 22px ${police()}`; ctx.fillText('θ', cx + 42, cy - 14);
      // formules en filigrane
      ctx.font = `600 20px ${police()}`; ctx.globalAlpha = .22;
      ctx.fillText('ω = θ / Δt', w * .38, h * .2);
      ctx.fillText('M = F × d', w * .46, h * .86);
      ctx.font = `500 17px ${police()}`; ctx.globalAlpha = .16;
      ctx.fillText('v = R × ω', w * .05, h * .14);
      ctx.fillText('1 tr/min = 2π rad / 60 s', w * .4, h * .5);
    },

    // Château d'eau relié à une maison, niveaux de l'eau en pointillés et hauteur h,
    // récipient avec les forces pressantes perpendiculaires aux parois ; formules en filigrane
    fluides(ctx, w, h, c, rnd) {
      const p = 26;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, 0, y, w, y); }
      function fleche(x, y, dx, dy, a) {
        const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, t = 10;
        ctx.globalAlpha = a; ctx.lineWidth = 2.5; trait(ctx, x, y, x + dx - ux * 4, y + dy - uy * 4);
        ctx.beginPath(); ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(x + dx - ux * t - uy * t * .45, y + dy - uy * t + ux * t * .45);
        ctx.lineTo(x + dx - ux * t + uy * t * .45, y + dy - uy * t - ux * t * .45); ctx.closePath(); ctx.fill();
      }
      // sol, château d'eau (cuve évasée sur un pilier) et maison
      const k = Math.min(1.1, h / 440), sol = h * .66, xc = w * .74, yS = sol - 210 * k;
      ctx.globalAlpha = .35; ctx.lineWidth = 2; trait(ctx, 0, sol, w, sol);
      ctx.globalAlpha = .14; ctx.beginPath(); ctx.moveTo(xc - 46 * k, yS); ctx.lineTo(xc + 46 * k, yS); ctx.lineTo(xc + 36 * k, yS + 70 * k); ctx.lineTo(xc - 36 * k, yS + 70 * k); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = .5; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(xc - 52 * k, yS - 18 * k); ctx.lineTo(xc - 36 * k, yS + 72 * k); ctx.lineTo(xc + 36 * k, yS + 72 * k); ctx.lineTo(xc + 52 * k, yS - 18 * k); ctx.stroke();
      ctx.strokeRect(xc - 12 * k, yS + 72 * k, 24 * k, sol - yS - 72 * k);
      const xm = xc + 150 * k, ym = sol - 60 * k;
      ctx.globalAlpha = .4; ctx.strokeRect(xm - 45 * k, ym, 90 * k, 60 * k);
      ctx.beginPath(); ctx.moveTo(xm - 55 * k, ym); ctx.lineTo(xm, ym - 40 * k); ctx.lineTo(xm + 55 * k, ym); ctx.stroke();
      ctx.lineWidth = 3; ctx.globalAlpha = .3; ctx.beginPath(); ctx.moveTo(xc, yS + 72 * k); ctx.lineTo(xc, sol + 8); ctx.lineTo(xm, sol + 8); ctx.lineTo(xm, sol - 8); ctx.stroke();
      // niveaux en pointillés et cote h entre la surface et l'arrivée d'eau
      ctx.lineWidth = 1.5; ctx.setLineDash([7, 6]); ctx.globalAlpha = .35;
      trait(ctx, xc + 52 * k, yS, xm + 95 * k, yS); trait(ctx, xm, sol - 8, xm + 95 * k, sol - 8); ctx.setLineDash([]);
      fleche(xm + 85 * k, (yS + sol) / 2, 0, -(sol - yS) / 2 + 4, .5); fleche(xm + 85 * k, (yS + sol) / 2, 0, (sol - yS) / 2 - 12, .5);
      ctx.font = `600 22px ${police()}`; ctx.globalAlpha = .45; ctx.fillText('h', xm + 93 * k, (yS + sol) / 2 + 8);
      // récipient rempli de liquide : bulles et forces pressantes perpendiculaires aux parois
      const x0 = w * .05, x1 = w * .2, y0 = h * .14, y1 = h * .56;
      ctx.globalAlpha = .1; ctx.fillRect(x0, y0 + 20, x1 - x0, y1 - y0 - 20);
      ctx.globalAlpha = .45; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y0); ctx.stroke();
      ctx.lineWidth = 1.5; trait(ctx, x0, y0 + 20, x1, y0 + 20);
      for (let i = 0; i < 4; i++) {
        const y = y0 + 50 + i * (y1 - y0 - 60) / 3, L = 18 + i * 12;
        fleche(x1, y, L, 0, .35); fleche(x0, y, -L, 0, .35);
      }
      fleche((x0 + x1) / 2, y1, 0, 52, .4);
      for (let i = 0; i < 14; i++) {
        ctx.globalAlpha = .18 + rnd() * .2; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x0 + 12 + rnd() * (x1 - x0 - 24), y0 + 34 + rnd() * (y1 - y0 - 44), 2 + rnd() * 4, 0, 7); ctx.stroke();
      }
      // formules en filigrane
      ctx.font = `600 20px ${police()}`; ctx.globalAlpha = .22;
      ctx.fillText('P = F / S', w * .3, h * .1);
      ctx.fillText('Pbas = Phaut + ρ g h', w * .44, h * .58);
      ctx.font = `500 17px ${police()}`; ctx.globalAlpha = .16;
      ctx.fillText('1 bar = 10⁵ Pa', w * .5, h * .24);
      ctx.fillText('Prel = Pabs − Patm', w * .26, h * .7);
    },

    // Lignes de courant autour d'un profil d'aile (resserrées au-dessus, flèche de portance) et tube de
    // Venturi avec ses deux tubes verticaux ; formules en filigrane
    ecoulement(ctx, w, h, c) {
      const p = 26;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, 0, y, w, y); }
      function fleche(x, y, dx, dy, a) {
        const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, t = 10;
        ctx.globalAlpha = a; ctx.lineWidth = 2.5; trait(ctx, x, y, x + dx - ux * 4, y + dy - uy * 4);
        ctx.beginPath(); ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(x + dx - ux * t - uy * t * .45, y + dy - uy * t + ux * t * .45);
        ctx.lineTo(x + dx - ux * t + uy * t * .45, y + dy - uy * t - ux * t * .45); ctx.closePath(); ctx.fill();
      }
      // profil d'aile (bord d'attaque à droite) et lignes de courant, plus serrées au-dessus
      const xa = w * .7, ya = h * .52, L = Math.min(w * .36, 460), e = L * .08;
      const haut = t => ya - e * .9 * Math.sin(Math.PI * t) - e * 2.4 * Math.sqrt(t) * (1 - t), bas = t => ya - e * .3 * Math.sin(Math.PI * t) + e * .6 * Math.sqrt(t) * (1 - t);
      ctx.globalAlpha = .16; ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const t = k / 40; ctx.lineTo(xa + L / 2 - L * t, haut(t)); }
      for (let k = 40; k >= 0; k--) { const t = k / 40; ctx.lineTo(xa + L / 2 - L * t, bas(t)); }
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = .45; ctx.lineWidth = 2; ctx.stroke();
      [-4, -3, -2, -1, 1, 2, 3].forEach(k => {
        const y0 = ya + k * h * .075, dessus = k < 0, amp = dessus ? e * (1.6 - .25 * (-k - 1)) : e * .25;
        ctx.globalAlpha = dessus ? .38 : .26; ctx.lineWidth = 1.6; ctx.beginPath();
        for (let x = 0; x <= w; x += 6) { const b = Math.exp(-Math.pow((x - xa) / (L * .55), 2)); ctx.lineTo(x, y0 - b * amp * (dessus ? 1 : 1)); }
        ctx.stroke();
      });
      fleche(xa - L * .05, ya - e * .6, 0, -h * .26, .5);
      // tube de Venturi en haut à gauche, deux tubes verticaux (niveau plus bas dans le rétrécissement)
      const x0 = w * .04, y0 = h * .24, Lt = Math.min(w * .3, 340), r1 = 16, r2 = 7;
      const r = x => { const t = (x - x0) / Lt; return t < .35 ? r1 : t < .5 ? r1 + (r2 - r1) * (1 - Math.cos(Math.PI * (t - .35) / .15)) / 2 : t < .6 ? r2 : t < .8 ? r2 + (r1 - r2) * (1 - Math.cos(Math.PI * (t - .6) / .2)) / 2 : r1; };
      ctx.globalAlpha = .45; ctx.lineWidth = 2;
      [1, -1].forEach(s => { ctx.beginPath(); for (let x = x0; x <= x0 + Lt; x += 3) ctx.lineTo(x, y0 + s * r(x)); ctx.stroke(); });
      [[x0 + Lt * .18, 60], [x0 + Lt * .55, 34]].forEach(([x, niv]) => {
        ctx.globalAlpha = .4; trait(ctx, x - 5, y0 - r(x), x - 5, y0 - r(x) - 74); trait(ctx, x + 5, y0 - r(x), x + 5, y0 - r(x) - 74);
        ctx.globalAlpha = .18; ctx.fillRect(x - 5, y0 - r(x) - niv, 10, niv);
      });
      fleche(x0 + Lt * .05, y0, Lt * .2, 0, .4); fleche(x0 + Lt * .5, y0, Lt * .3, 0, .5);
      // formules en filigrane
      ctx.font = `600 20px ${police()}`; ctx.globalAlpha = .22;
      ctx.fillText('½ ρ v² + ρ g z + P = cste', w * .55, h * .14);
      ctx.fillText('S₁ v₁ = S₂ v₂', w * .08, h * .86);
      ctx.font = `500 17px ${police()}`; ctx.globalAlpha = .16;
      ctx.fillText('π = ρ V g', w * .72, h * .88);
      ctx.fillText('Dᵥ = S × v', w * .4, h * .93);
    },

    // Soleil et ses rayons, photons (traits ondulés) qui tombent sur un panneau
    // photovoltaïque incliné ; formules en filigrane
    lumiere(ctx, w, h, c, rnd) {
      const p = 26;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, 0, y, w, y); }
      const k = Math.min(1.1, h / 440);
      // soleil : disque et rayons
      const xs = w * .86, ys = h * .2, r = 46 * k;
      ctx.globalAlpha = .16; ctx.beginPath(); ctx.arc(xs, ys, r, 0, 7); ctx.fill();
      ctx.globalAlpha = .5; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(xs, ys, r, 0, 7); ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.globalAlpha = .4; trait(ctx, xs + (r + 10) * Math.cos(a), ys + (r + 10) * Math.sin(a), xs + (r + 26 * k) * Math.cos(a), ys + (r + 26 * k) * Math.sin(a)); }
      // panneau incliné : cadre et cellules
      const x0 = w * .5, y0 = h * .66, L = 260 * k, Hp = 110 * k, dx = 70 * k;
      const P = (u, v) => [x0 + u * L + v * dx, y0 - v * Hp + u * 18 * k];
      ctx.globalAlpha = .12; ctx.beginPath(); ctx.moveTo(...P(0, 0)); ctx.lineTo(...P(1, 0)); ctx.lineTo(...P(1, 1)); ctx.lineTo(...P(0, 1)); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = .45; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.lineWidth = 1.2; ctx.globalAlpha = .3;
      for (let i = 1; i < 6; i++) trait(ctx, ...P(i / 6, 0), ...P(i / 6, 1));
      for (let j = 1; j < 3; j++) trait(ctx, ...P(0, j / 3), ...P(1, j / 3));
      ctx.lineWidth = 2.5; ctx.globalAlpha = .35; trait(ctx, ...P(.3, 0), P(.3, 0)[0], h * .9); trait(ctx, ...P(.8, 0), P(.8, 0)[0], h * .9);
      // photons : traits ondulés du soleil vers le panneau
      function onde(x1, y1, x2, y2, a) {
        const n = 60, Lx = x2 - x1, Ly = y2 - y1, Ln = Math.hypot(Lx, Ly), ux = Lx / Ln, uy = Ly / Ln;
        ctx.globalAlpha = a; ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 0; i <= n; i++) { const t = i / n, v = 7 * Math.sin(t * Math.PI * 2 * 5); const x = x1 + t * Lx - v * uy, y = y1 + t * Ly + v * ux; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
        const t = 11; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - ux * t - uy * t * .45, y2 - uy * t + ux * t * .45); ctx.lineTo(x2 - ux * t + uy * t * .45, y2 - uy * t - ux * t * .45); ctx.closePath(); ctx.fill();
      }
      [[.25, .35], [.45, .6], [.65, .45], [.85, .7]].forEach(([u, v], i) => { const [x, y] = P(u, v); onde(xs - r * .8, ys + r * .5, x, y - 6, .3 + i * .05); });
      // photon et électron arraché (effet photoélectrique)
      ctx.globalAlpha = .4; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(w * .3, h * .5, 9, 0, 7); ctx.stroke();
      trait(ctx, w * .3 - 5, h * .5, w * .3 + 5, h * .5);
      onde(w * .06, h * .2, w * .28, h * .46, .3);
      // formules en filigrane
      ctx.font = `600 20px ${police()}`; ctx.globalAlpha = .22;
      ctx.fillText('E = h × f', w * .06, h * .78);
      ctx.fillText('λ = c / f', w * .38, h * .12);
      ctx.font = `500 17px ${police()}`; ctx.globalAlpha = .16;
      ctx.fillText('P = U × I', w * .06, h * .9);
      ctx.fillText('Q = m c (Tf − Ti)', w * .4, h * .3);
      ctx.fillText('r = Pu / Pa', w * .62, h * .92);
    },

    // Signal périodique non sinusoïdal (somme d'harmoniques) en haut, raies de son spectre en dessous
    spectre(ctx, w, h, c) {
      const p = 24;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, 0, y, w, y); }
      // signal : fondamental et harmoniques (amplitudes de l'exemple du cours), harmoniques en fin trait
      // (seule la partie haute du canevas est visible : il est plus haut que l'en-tête pour la parallaxe)
      const A = [1.5, 1, .67, .17], per = Math.max(230, w / 4.2), om = 2 * Math.PI / per, ys = h * .2, k = h * .052;
      const s = x => A.reduce((S, a, i) => S + a * Math.sin((i + 1) * om * x), 0);
      ctx.globalAlpha = .3; ctx.lineWidth = 1.5; trait(ctx, 0, ys, w, ys);
      A.forEach((a, i) => { ctx.globalAlpha = .16; ctx.lineWidth = 1.3; courbe(ctx, x => ys - k * a * Math.sin((i + 1) * om * x), 0, w); });
      ctx.globalAlpha = .75; ctx.lineWidth = 2.6; courbe(ctx, x => ys - k * s(x), 0, w);
      // spectre : axe des fréquences et raies verticales à f1, 2 f1, 3 f1…
      const yb = h * .57, x0 = w * .08, pas = Math.max(70, Math.min(140, w / 11)), H = h * .17;
      ctx.globalAlpha = .45; ctx.lineWidth = 1.5; trait(ctx, x0, yb, w, yb); trait(ctx, x0, yb, x0, yb - H * 1.25);
      const raies = [.62, 1, .66, .45, .11, .3, .22, .08, .16, .12, .05, .09];
      raies.forEach((a, i) => {
        const x = x0 + (i + 1) * pas;
        if (x > w - 10) return;
        ctx.globalAlpha = .6; ctx.lineWidth = 4; trait(ctx, x, yb, x, yb - H * a);
        ctx.globalAlpha = .35; ctx.font = `600 13px ${police()}`; ctx.fillText(i ? `${i + 1}f₁` : 'f₁', x - 8, yb + 17);
      });
      ctx.globalAlpha = .6; ctx.lineWidth = 6; trait(ctx, x0 + 2, yb, x0 + 2, yb - H * .5);
      // formules en filigrane
      ctx.font = `600 19px ${police()}`; ctx.globalAlpha = .2;
      ctx.fillText('fₙ = n × f₁', w * .7, h * .37);
      ctx.fillText('ω = 2πf', w * .05, h * .37);
      ctx.font = `500 16px ${police()}`; ctx.globalAlpha = .15;
      ctx.fillText('s(t) = a₀ + Σ aₙ sin(n ω t)', w * .36, h * .4);
      ctx.fillText('f = 1 / T', w * .86, h * .05);
    },

    // Réfraction : surface de séparation, normale en pointillés, rayons incidents et réfractés,
    // arc d'angle ; petit prisme qui étale un pinceau en éventail (réfraction et lentilles)
    rayons(ctx, w, h, c) {
      const hb = h / (1 + (reduit ? 0 : F));          // hauteur visible de l'en-tête
      const p = 24;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, 0, y, w, y); }
      // milieu 2 (en bas) légèrement teinté, surface de séparation
      const ys = hb * .56, xI = w * (w < 700 ? .66 : .56);
      ctx.globalAlpha = .06; ctx.fillRect(0, ys, w, h - ys);
      ctx.globalAlpha = .45; ctx.lineWidth = 2.2; trait(ctx, 0, ys, w, ys);
      // normale en pointillés et angle droit
      ctx.globalAlpha = .4; ctx.lineWidth = 1.3; ctx.setLineDash([6, 5]); trait(ctx, xI, hb * .06, xI, hb * .98); ctx.setLineDash([]);
      ctx.globalAlpha = .35; ctx.lineWidth = 1.1; ctx.strokeRect(xI, ys, 9, 9);
      // rayons incidents et réfractés (n₁ = 1,00, n₂ = 1,33), flèche au milieu
      const R = Math.min(hb * .5, 240), rad = Math.PI / 180;
      const fleche = (x1, y1, x2, y2) => {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1), k = 7;
        ctx.beginPath(); ctx.moveTo(mx + k * Math.cos(a), my + k * Math.sin(a));
        ctx.lineTo(mx - k * Math.cos(a) + k * .7 * Math.sin(a), my - k * Math.sin(a) - k * .7 * Math.cos(a));
        ctx.lineTo(mx - k * Math.cos(a) - k * .7 * Math.sin(a), my - k * Math.sin(a) + k * .7 * Math.cos(a)); ctx.closePath(); ctx.fill();
      };
      [[28, .65], [45, .4], [62, .3]].forEach(([i1, al]) => {
        const i2 = Math.asin(Math.sin(i1 * rad) / 1.33);
        const xa = xI - R * Math.sin(i1 * rad), ya = ys - R * Math.cos(i1 * rad);
        const xb = xI + R * Math.sin(i2), yb = ys + R * Math.cos(i2);
        ctx.globalAlpha = al; ctx.lineWidth = 1.5; trait(ctx, xa, ya, xI, ys); trait(ctx, xI, ys, xb, yb);
        fleche(xa, ya, xI, ys); fleche(xI, ys, xb, yb);
      });
      // arcs d'angle du premier rayon et noms des angles
      const i2a = Math.asin(Math.sin(28 * rad) / 1.33);
      ctx.globalAlpha = .55; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(xI, ys, 46, -Math.PI / 2 - 28 * rad, -Math.PI / 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(xI, ys, 46, Math.PI / 2 - i2a, Math.PI / 2); ctx.stroke();
      ctx.font = `600 14px ${police()}`; ctx.globalAlpha = .5;
      ctx.fillText('i₁', xI - 26, ys - 56); ctx.fillText('i₂', xI + 8, ys + 66);
      // petit prisme : pinceau de lumière blanche étalé en éventail
      if (w > 520) {
        const px = w * .84, py = hb * .3, L = Math.min(120, w * .1);
        const A = [px, py - L * .55], B = [px - L * .55, py + L * .4], C2 = [px + L * .55, py + L * .4];
        ctx.globalAlpha = .1; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...C2); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = .5; ctx.lineWidth = 1.6; ctx.stroke();
        // point d'entrée au milieu de la face gauche, point de sortie sur la face droite
        // (les rayons émergents partent bien de la surface du prisme)
        const sur = (P, Q, t) => [P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])];
        const e = sur(A, B, .5), s2 = sur(A, C2, .58);
        ctx.globalAlpha = .55; ctx.lineWidth = 2.4; trait(ctx, px - L * 1.5, py - L * .45, e[0], e[1]);
        ctx.globalAlpha = .4; ctx.lineWidth = 1.2; trait(ctx, e[0], e[1], s2[0], s2[1]);
        for (let k = 0; k < 7; k++) {
          const a = (18 + k * 3.2) * rad;
          ctx.globalAlpha = .2 + k * .06; ctx.lineWidth = 1.2;
          trait(ctx, s2[0], s2[1], s2[0] + L * 1.6 * Math.cos(a), s2[1] + L * 1.6 * Math.sin(a));
        }
      }
      // loi de Descartes en filigrane
      ctx.font = `600 18px ${police()}`; ctx.globalAlpha = .18;
      ctx.fillText('n₁ sin(i₁) = n₂ sin(i₂)', w * .06, hb * .9);
    },

    // Lentilles : lentille convergente (symbole) sur son axe optique, foyers F et F′, construction de l'image A′B′
    // d'un objet AB ; à droite, une loupe qui fait converger un faisceau de rayons parallèles en un point
    loupe(ctx, w, h, c) {
      const hb = h / (1 + (reduit ? 0 : F));          // hauteur visible de l'en-tête
      const p = 24, etroit = w < 700;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, 0, y, w, y); }
      // petite flèche pleine au milieu d'un segment (sens de la lumière)
      const fleche = (x1, y1, x2, y2, k) => {
        k = k || 6;
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1);
        ctx.beginPath(); ctx.moveTo(mx + k * Math.cos(a), my + k * Math.sin(a));
        ctx.lineTo(mx - k * Math.cos(a) + k * .7 * Math.sin(a), my - k * Math.sin(a) - k * .7 * Math.cos(a));
        ctx.lineTo(mx - k * Math.cos(a) - k * .7 * Math.sin(a), my - k * Math.sin(a) + k * .7 * Math.cos(a)); ctx.closePath(); ctx.fill();
      };
      // vecteur vertical (objet ou image) : trait et pointe
      const vecteur = (x, y0, y1) => {
        trait(ctx, x, y0, x, y1);
        const s = Math.sign(y1 - y0), k = 7;
        ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x - k * .7, y1 - s * k * 1.3); ctx.lineTo(x + k * .7, y1 - s * k * 1.3); ctx.closePath(); ctx.fill();
      };
      ctx.font = `600 14px ${police()}`;
      // ---- lentille convergente sur son axe optique : OA = −2,5 f, image en OA′ = 5f/3, A′B′ = −(2/3) AB ----
      // (ordinateur : en bas à droite, à côté du texte de l'en-tête ; téléphone : en filigrane derrière le texte)
      const ya = hb * (etroit ? .56 : .7), xO = w * (etroit ? .62 : .74), fl = Math.min(hb * (etroit ? .2 : .17), etroit ? w * .09 : 56);
      const L = fl * (etroit ? 1.25 : 1.05), AB = fl * .62;
      ctx.globalAlpha = .4; ctx.lineWidth = 1.2; trait(ctx, etroit ? 0 : xO - 3.2 * fl, ya, w, ya);   // axe optique
      ctx.globalAlpha = .6; ctx.lineWidth = 2.2; trait(ctx, xO, ya - L, xO, ya + L);      // lentille : flèches vers l'extérieur
      [[-1], [1]].forEach(([s]) => {
        const y = ya + s * L;
        ctx.beginPath(); ctx.moveTo(xO, y + s * 2); ctx.lineTo(xO - 7, y - s * 9); ctx.moveTo(xO, y + s * 2); ctx.lineTo(xO + 7, y - s * 9); ctx.stroke();
      });
      // foyers
      ctx.globalAlpha = .55;
      [xO - fl, xO + fl].forEach(x => trait(ctx, x, ya - 5, x, ya + 5));
      ctx.globalAlpha = .5; ctx.fillText('F', xO - fl - 5, ya + 22); ctx.fillText('F′', xO + fl - 5, ya + 22); ctx.fillText('O', xO + 6, ya + 18);
      // objet AB et image A′B′
      const xA = xO - 2.5 * fl, xA2 = xO + fl * 5 / 3, yB = ya - AB, yB2 = ya + AB * 2 / 3;
      ctx.globalAlpha = .6; ctx.lineWidth = 2; vecteur(xA, ya, yB);
      ctx.globalAlpha = .5; vecteur(xA2, ya, yB2);
      ctx.globalAlpha = .45; ctx.fillText('A', xA - 5, ya + 18); ctx.fillText('B', xA - 5, yB - 9);
      ctx.fillText('A′', xA2 - 6, ya - 9); ctx.fillText('B′', xA2 - 6, yB2 + 20);
      // rayons particuliers issus de B : parallèle à l'axe puis par F′ ; par O sans être dévié ; par F puis parallèle
      ctx.lineWidth = 1.3;
      const yI = ya + AB * 2 / 3;                                  // le rayon passant par F arrive sur la lentille à la hauteur de B′
      [[[xA, yB], [xO, yB], [xA2, yB2], .55], [[xA, yB], [xO, ya], [xA2, yB2], .4], [[xA, yB], [xO, yI], [xA2, yB2], .3]].forEach(([P, I, Q, al]) => {
        ctx.globalAlpha = al; trait(ctx, P[0], P[1], I[0], I[1]); trait(ctx, I[0], I[1], Q[0], Q[1]);
        fleche(P[0], P[1], I[0], I[1]); fleche(I[0], I[1], Q[0], Q[1]);
      });
      // ---- loupe vue de trois quarts (monture ovale, manche oblique) qui fait converger un faisceau en F′ ----
      if (w > 520) {
        const lx = w * (etroit ? .86 : .87), ly = hb * (etroit ? .3 : .27), lh = Math.min(hb * (etroit ? .19 : .2), 56);
        const rx = lh * .34, xF = lx + lh * 1.75, x0 = lx - lh * 2.3;
        // faisceau : fond teinté (parallèle avant la loupe, en cône après), puis cinq rayons
        ctx.globalAlpha = .07;
        ctx.beginPath(); ctx.moveTo(x0, ly - lh * .7); ctx.lineTo(lx, ly - lh * .7); ctx.lineTo(xF, ly);
        ctx.lineTo(lx, ly + lh * .7); ctx.lineTo(x0, ly + lh * .7); ctx.closePath(); ctx.fill();
        for (let k = -2; k <= 2; k++) {
          const y = ly + k * lh * .35;
          ctx.globalAlpha = .5; ctx.lineWidth = 1.3;
          trait(ctx, x0, y, lx, y);
          if (k % 2 === 0) fleche(x0, y, lx, y, 5);
          ctx.globalAlpha = .55; trait(ctx, lx, y, xF, ly);
          if (k) fleche(lx, y, xF, ly, 4.5);
          // au-delà de F′, les rayons repartent en s'effaçant
          ctx.globalAlpha = .14; trait(ctx, xF, ly, xF + (xF - lx) * .45, ly + (ly - y) * .45);
        }
        // tache lumineuse en F′
        const g = ctx.createRadialGradient(xF, ly, 0, xF, ly, 16);
        g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = .5; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(xF, ly, 16, 0, 2 * Math.PI); ctx.fill();
        ctx.fillStyle = c; ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(xF, ly, 2.6, 0, 2 * Math.PI); ctx.fill();
        // manche avec sa bague, sous la monture
        // manche presque vertical, dans le plan de la monture : il part du bas de l'ovale (perspective cohérente)
        const an = 80 * Math.PI / 180, ux = Math.cos(an), uy = Math.sin(an);
        const bx = lx + rx * .1, by = ly + lh * .99;                      // départ du manche, en bas de la monture
        ctx.lineCap = 'round';
        ctx.globalAlpha = .5; ctx.lineWidth = 9; trait(ctx, bx, by, bx + ux * lh * .32, by + uy * lh * .32);             // bague
        ctx.globalAlpha = .3; ctx.lineWidth = 14; trait(ctx, bx + ux * lh * .45, by + uy * lh * .45, bx + ux * lh * 1.12, by + uy * lh * 1.12);
        ctx.globalAlpha = .45; ctx.lineWidth = 1.2;                                                                    // reflet du manche
        trait(ctx, bx + ux * lh * .5 - uy * 3.5, by + uy * lh * .5 + ux * 3.5, bx + ux * lh * 1.02 - uy * 3.5, by + uy * lh * 1.02 + ux * 3.5);
        ctx.lineCap = 'butt';
        // verre (ovale teinté) et reflet
        ctx.beginPath(); ctx.ellipse(lx, ly, rx, lh, 0, 0, 2 * Math.PI);
        ctx.globalAlpha = .13; ctx.fill();
        ctx.globalAlpha = .7; ctx.lineWidth = 2.2; ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--sheet').trim() || '#fff';
        ctx.beginPath(); ctx.ellipse(lx, ly, rx * .62, lh * .72, 0, Math.PI * 1.08, Math.PI * 1.38); ctx.stroke();
        ctx.strokeStyle = c;
        // monture : anneau épais (bord extérieur et bord intérieur)
        ctx.globalAlpha = .55; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(lx, ly, rx, lh, 0, 0, 2 * Math.PI); ctx.stroke();
        ctx.globalAlpha = .3; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(lx, ly, rx - 5, lh - 5, 0, 0, 2 * Math.PI); ctx.stroke();
        ctx.font = `600 14px ${police()}`; ctx.globalAlpha = .5; ctx.fillText('F′', xF - 6, ly - 18);
      }
      // relation de conjugaison en filigrane
      ctx.font = `600 18px ${police()}`; ctx.globalAlpha = .18;
      ctx.fillText('1/OA′ − 1/OA = 1/OF′', w * .06, hb * .92);
      if (etroit) voile(ctx, w, h, .5);
    },

    // Modèle de l'œil : œil en coupe (cornée, iris, cristallin, rétine, nerf optique) ;
    // un faisceau de rayons parallèles entre par la pupille et converge sur la rétine
    oeil(ctx, w, h, c) {
      const hb = h / (1 + (reduit ? 0 : F));          // hauteur visible de l'en-tête
      const p = 24, etroit = w < 700;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, 0, y, w, y); }
      const fleche = (x1, y1, x2, y2) => {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1), k = 6;
        ctx.beginPath(); ctx.moveTo(mx + k * Math.cos(a), my + k * Math.sin(a));
        ctx.lineTo(mx - k * Math.cos(a) + k * .7 * Math.sin(a), my - k * Math.sin(a) - k * .7 * Math.cos(a));
        ctx.lineTo(mx - k * Math.cos(a) - k * .7 * Math.sin(a), my - k * Math.sin(a) + k * .7 * Math.cos(a)); ctx.closePath(); ctx.fill();
      };
      // œil : globe de rayon R, centre (xc, yc) ; cornée : cercle de centre (xc − 0,45 R), rayon 0,6 R
      const R = Math.min(hb * .33, etroit ? w * .14 : 118), xc = w * (etroit ? .8 : .78), yc = hb * .54;
      const ag = 159.4 * Math.PI / 180, ac = 144 * Math.PI / 180;
      ctx.beginPath(); ctx.arc(xc, yc, R, -ag, ag); ctx.arc(xc - .45 * R, yc, .6 * R, ac, 2 * Math.PI - ac); ctx.closePath();
      ctx.globalAlpha = .07; ctx.fill(); ctx.globalAlpha = .55; ctx.lineWidth = 1.8; ctx.stroke();
      // nerf optique
      ctx.globalAlpha = .1; ctx.fillRect(xc + R * .97, yc - R * .09, R * .42, R * .18);
      ctx.globalAlpha = .4; ctx.lineWidth = 1.2; ctx.strokeRect(xc + R * .97, yc - R * .09, R * .42, R * .18);
      // rétine (fond de l'œil)
      ctx.globalAlpha = .45; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(xc, yc, R * .96, -.95, .95); ctx.stroke();
      // iris (la pupille est l'ouverture au centre)
      ctx.globalAlpha = .55; ctx.lineWidth = 4.5;
      trait(ctx, xc - .8 * R, yc - .5 * R, xc - .8 * R, yc - .15 * R); trait(ctx, xc - .8 * R, yc + .15 * R, xc - .8 * R, yc + .5 * R);
      ctx.lineCap = 'butt';
      // cristallin
      ctx.beginPath(); ctx.ellipse(xc - .66 * R, yc, .1 * R, .27 * R, 0, 0, 2 * Math.PI);
      ctx.globalAlpha = .16; ctx.fill(); ctx.globalAlpha = .55; ctx.lineWidth = 1.5; ctx.stroke();
      // faisceau de rayons parallèles qui entre par la pupille et converge sur la rétine (point R)
      const xd = xc - R * (etroit ? 1.9 : 2.5), xk = xc - 1.02 * R, xr = xc + .94 * R;
      [-1, 0, 1].forEach(k => {
        const y1 = yc + k * R * .15;
        ctx.globalAlpha = k ? .5 : .6; ctx.lineWidth = 1.4;
        trait(ctx, xd, y1, xk, y1); trait(ctx, xk, y1, xr, yc);
        if (k) { fleche(xd, y1, xk, y1); fleche(xk, y1, xr, yc); }
      });
      ctx.globalAlpha = .08;
      ctx.beginPath(); ctx.moveTo(xd, yc - R * .15); ctx.lineTo(xk, yc - R * .15); ctx.lineTo(xr, yc);
      ctx.lineTo(xk, yc + R * .15); ctx.lineTo(xd, yc + R * .15); ctx.closePath(); ctx.fill();
      [6, 3].forEach((r, i) => { ctx.globalAlpha = .25 + i * .3; ctx.beginPath(); ctx.arc(xr, yc, r, 0, 2 * Math.PI); ctx.fill(); });
      if (etroit) voile(ctx, w, h, .5);
    },

    // Pylône d'antenne relais qui émet des ondes (arcs), onde modulée en amplitude qui traverse l'en-tête
    antenne(ctx, w, h, c) {
      const p = 24;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, 0, y, w, y); }
      // onde modulée en amplitude : porteuse rapide, enveloppe (le signal modulant) en pointillés
      // (seule la partie haute du canevas est visible : il est plus haut que l'en-tête pour la parallaxe)
      const ys = h * .17, A = h * .06, per = Math.max(260, w / 3.4), por = 13;
      const env = x => 1 + .7 * Math.sin(2 * Math.PI * x / per);
      ctx.globalAlpha = .38; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x++) { const y = ys - A * env(x) * Math.sin(2 * Math.PI * x / por); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
      ctx.globalAlpha = .32; ctx.lineWidth = 1.4; ctx.setLineDash([6, 5]);
      courbe(ctx, x => ys - A * env(x), 0, w); courbe(ctx, x => ys + A * env(x), 0, w);
      ctx.setLineDash([]);
      // pylône à droite : treillis, puis arcs d'ondes émis par l'antenne au sommet
      const xm = w * .84, yb = h * .66, yt = h * .3, lb = Math.min(70, w * .06), lt = 8;
      ctx.globalAlpha = .5; ctx.lineWidth = 2;
      trait(ctx, xm - lb, yb, xm - lt, yt); trait(ctx, xm + lb, yb, xm + lt, yt);
      ctx.lineWidth = 1.2;
      for (let k = 0; k < 7; k++) {
        const y1 = yb - (yb - yt) * k / 7, y2 = yb - (yb - yt) * (k + 1) / 7;
        const l1 = lb - (lb - lt) * k / 7, l2 = lb - (lb - lt) * (k + 1) / 7;
        trait(ctx, xm - l1, y1, xm + l2, y2); trait(ctx, xm + l1, y1, xm - l2, y2); trait(ctx, xm - l2, y2, xm + l2, y2);
      }
      ctx.lineWidth = 3; trait(ctx, xm, yt, xm, yt - h * .07);
      ctx.lineWidth = 1.8;
      [26, 50, 76, 104].forEach((r, i) => {
        ctx.globalAlpha = .5 - i * .1;
        ctx.beginPath(); ctx.arc(xm, yt - h * .07, r, -Math.PI * .85, -Math.PI * .58); ctx.stroke();
        ctx.beginPath(); ctx.arc(xm, yt - h * .07, r, -Math.PI * .42, -Math.PI * .15); ctx.stroke();
      });
      // formules en filigrane
      ctx.font = `600 19px ${police()}`; ctx.globalAlpha = .2;
      ctx.fillText('λ = c / f', w * .06, h * .4);
      ctx.fillText('L = λ / 2', w * .55, h * .44);
      ctx.font = `500 16px ${police()}`; ctx.globalAlpha = .15;
      ctx.fillText('c = 3,00 × 10⁸ m·s⁻¹', w * .3, h * .52);
      ctx.fillText('bande occupée = 2 fₕ', w * .62, h * .06);
    },

    // Source en mouvement vers la droite et ses fronts d'onde (effet Doppler) : chaque cercle a été émis
    // plus tôt, quand la source était plus à gauche ; à droite, raies d'absorption décalées vers le rouge
    doppler(ctx, w, h, c) {
      const p = 24, etroit = w < 700;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, 0, y, w, y); }
      // seule la partie haute du canevas est visible (il est plus haut que l'en-tête pour la parallaxe)
      const ys = h * .3, xs = w * (etroit ? .62 : .5), pas = Math.min(34, w * .03), k = .55;   // k = vE / v
      ctx.lineWidth = 1.6;
      for (let n = 1; n <= 9; n++) {
        const r = n * pas, xc = xs - k * r;                 // front émis il y a n périodes
        ctx.globalAlpha = Math.max(.08, .46 - n * .04);
        ctx.beginPath(); ctx.arc(xc, ys, r, 0, 2 * Math.PI); ctx.stroke();
      }
      // la source : petite voiture vue de dessus et sa vitesse
      ctx.globalAlpha = .55;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(xs - 14, ys - 7, 28, 14, 5) : ctx.rect(xs - 14, ys - 7, 28, 14); ctx.fill();
      ctx.lineWidth = 2; trait(ctx, xs + 18, ys, xs + 52, ys);
      ctx.beginPath(); ctx.moveTo(xs + 58, ys); ctx.lineTo(xs + 48, ys - 5); ctx.lineTo(xs + 48, ys + 5); ctx.closePath(); ctx.fill();
      // deux observateurs : devant (son plus aigu), derrière (son plus grave)
      [xs + 9.5 * pas * (1 - k) + 30, xs - 9.5 * pas * (1 + k) * .7].forEach(x => {
        ctx.globalAlpha = .45; ctx.beginPath(); ctx.arc(x, ys, 5, 0, 2 * Math.PI); ctx.fill();
      });
      // spectre de raies décalées (redshift) en haut à droite
      if (!etroit) {
        const x0 = w * .78, lw = w * .17, y0 = h * .08, hb = h * .035;
        ctx.globalAlpha = .18; ctx.fillRect(x0, y0, lw, hb); ctx.fillRect(x0, y0 + hb * 1.6, lw, hb);
        ctx.globalAlpha = .6; ctx.lineWidth = 2;
        [.1, .3, .55, .9].forEach(u => { trait(ctx, x0 + u * lw * .9, y0, x0 + u * lw * .9, y0 + hb); trait(ctx, x0 + (u * .9 + .06) * lw, y0 + hb * 1.6, x0 + (u * .9 + .06) * lw, y0 + hb * 2.6); });
      }
      // formules en filigrane
      ctx.font = `600 19px ${police()}`; ctx.globalAlpha = .2;
      ctx.fillText('L = 10 log(I / I₀)', w * .05, h * .1);
      ctx.fillText('c = λ × f', w * (etroit ? .05 : .8), h * (etroit ? .5 : .45));
      ctx.font = `500 16px ${police()}`; ctx.globalAlpha = .15;
      ctx.fillText('f_R = f_E × v / (v − v_E)'.replace(/_R/, 'ᵣ').replace(/_E/g, 'ₑ'), w * .06, h * .52);
      if (etroit) voile(ctx, w, h, .5);
    },

    // Deux sources synchrones S1 et S2 (cuve à ondes) : cercles de crête qui se croisent ; à droite,
    // un écran avec des franges d'interférences dans une tache de diffraction
    interferences(ctx, w, h, c) {
      const p = 24, etroit = w < 700;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, 0, y, w, y); }
      // seule la partie haute du canevas est visible (parallaxe)
      const yc = h * .26, xs = w * (etroit ? .55 : .42), e = Math.min(70, w * .05), pas = Math.min(30, w * .026);
      ctx.lineWidth = 1.4;
      [yc - e / 2, yc + e / 2].forEach(ys => {
        for (let n = 1; n <= 14; n++) {
          ctx.globalAlpha = Math.max(.05, .4 - n * .025);
          ctx.beginPath(); ctx.arc(xs, ys, n * pas, -Math.PI / 2.2, Math.PI / 2.2); ctx.stroke();
        }
        ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(xs, ys, 5, 0, 2 * Math.PI); ctx.fill();
      });
      // franges sur un écran (vue de face), en haut à droite
      if (!etroit) {
        const x0 = w * .8, lw = w * .15, y0 = h * .06, hb = h * .2, n = 11;
        for (let k = 0; k < n; k++) {
          const u = (k - (n - 1) / 2) / ((n - 1) / 2);
          ctx.globalAlpha = .55 * Math.pow(Math.cos(u * Math.PI / 2), 2) + .06;
          ctx.fillRect(x0 + k * lw / n + lw / n * .25, y0, lw / n * .5, hb);
        }
      }
      // formules en filigrane
      ctx.font = `600 19px ${police()}`; ctx.globalAlpha = .2;
      ctx.fillText('θ = λ / a', w * .05, h * .1);
      ctx.fillText('i = λD / a', w * (etroit ? .05 : .66), h * (etroit ? .5 : .45));
      ctx.font = `500 16px ${police()}`; ctx.globalAlpha = .15;
      ctx.fillText('δ = S₂M − S₁M = kλ', w * .06, h * .5);
      if (etroit) voile(ctx, w, h, .5);
    },

    // Orbite elliptique (Soleil à un foyer), deux secteurs de même aire et vecteur vitesse ; à droite,
    // une planète et son satellite en orbite circulaire (vitesse tangente, accélération vers le centre)
    orbites(ctx, w, h, c) {
      const p = 24, etroit = w < 700;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, 0, y, w, y); }
      // flèche : pointe dans l'axe du trait (de (x1, y1) vers (x2, y2))
      const fleche = (x1, y1, x2, y2, ep) => {
        const a = Math.atan2(y2 - y1, x2 - x1), k = 9, l = 4.5;
        ctx.lineWidth = ep; trait(ctx, x1, y1, x2 - (k - 1) * Math.cos(a), y2 - (k - 1) * Math.sin(a));
        ctx.beginPath(); ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - k * Math.cos(a) + l * Math.sin(a), y2 - k * Math.sin(a) - l * Math.cos(a));
        ctx.lineTo(x2 - k * Math.cos(a) - l * Math.sin(a), y2 - k * Math.sin(a) + l * Math.cos(a)); ctx.closePath(); ctx.fill();
      };
      // ellipse : centre (xc, yc), demi-axes a et b, excentricité e ; Soleil au foyer de gauche
      // (seule la partie haute du canevas est visible : parallaxe)
      const a = Math.min(w * (etroit ? .3 : .13), (h * .3 - 18) / .8), e = .6, b = a * Math.sqrt(1 - e * e);
      const xc = w * (etroit ? .62 : .66), yc = h * .3, xs = xc - a * e;
      const pt = E => [xc + a * Math.cos(E), yc + b * Math.sin(E)];
      ctx.globalAlpha = .45; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(xc, yc, a, b, 0, 0, 2 * Math.PI); ctx.stroke();
      // grand axe en pointillés et second foyer
      ctx.setLineDash([4, 5]); ctx.globalAlpha = .25; ctx.lineWidth = 1; trait(ctx, xc - a, yc, xc + a, yc); ctx.setLineDash([]);
      ctx.globalAlpha = .4; trait(ctx, xc + a * e - 5, yc - 5, xc + a * e + 5, yc + 5); trait(ctx, xc + a * e - 5, yc + 5, xc + a * e + 5, yc - 5);
      // deux secteurs balayés pendant la même durée (même aire : mouvement de Kepler, M = E − e sin E)
      const E_de_M = M => { let E = M; for (let i = 0; i < 30; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; };
      [[Math.PI * .92, Math.PI * 1.08], [-Math.PI * .08, Math.PI * .08]].forEach(([m1, m2]) => {
        ctx.beginPath(); ctx.moveTo(xs, yc);
        for (let k = 0; k <= 24; k++) { const [x, y] = pt(Math.PI - E_de_M(m1 + (m2 - m1) * k / 24)); ctx.lineTo(x, y); }
        ctx.closePath(); ctx.globalAlpha = .1; ctx.fill(); ctx.globalAlpha = .35; ctx.lineWidth = 1; ctx.stroke();
      });
      // Soleil et rayons
      ctx.globalAlpha = .55; ctx.beginPath(); ctx.arc(xs, yc, 11, 0, 2 * Math.PI); ctx.fill();
      ctx.lineWidth = 1.5; ctx.globalAlpha = .35;
      for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6; trait(ctx, xs + 15 * Math.cos(t), yc + 15 * Math.sin(t), xs + 21 * Math.cos(t), yc + 21 * Math.sin(t)); }
      // planète et vecteur vitesse tangent (dérivée de la position par rapport à E)
      const Ep = etroit ? -2.1 : -1.1, [xp, yp] = pt(Ep), tx = -a * Math.sin(Ep), ty = b * Math.cos(Ep), n = Math.hypot(tx, ty);
      ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(xp, yp, 7, 0, 2 * Math.PI); ctx.fill();
      ctx.globalAlpha = .55; fleche(xp, yp, xp - 60 * tx / n, yp - 60 * ty / n, 2);
      // planète et satellite en orbite circulaire, à droite
      if (!etroit) {
        const xo = w * .9, yo = Math.min(h * .2, 110), r = Math.min(60, w * .045), th = -.75;
        ctx.globalAlpha = .4; ctx.lineWidth = 1.4; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.arc(xo, yo, r, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = .18; ctx.beginPath(); ctx.arc(xo, yo, r * .38, 0, 2 * Math.PI); ctx.fill();
        ctx.globalAlpha = .5; ctx.lineWidth = 1.5; ctx.stroke();
        const xsat = xo + r * Math.cos(th), ysat = yo + r * Math.sin(th);
        ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(xsat, ysat, 5, 0, 2 * Math.PI); ctx.fill();
        ctx.globalAlpha = .55; fleche(xsat, ysat, xsat + 46 * Math.sin(th), ysat - 46 * Math.cos(th), 2);
        fleche(xsat, ysat, xsat - r * .42 * Math.cos(th), ysat - r * .42 * Math.sin(th), 2);  // s'arrête avant la planète
      }
      // formules en filigrane
      ctx.font = `600 19px ${police()}`; ctx.globalAlpha = .2;
      ctx.fillText('T² / a³ = k', w * .05, h * .08);
      ctx.fillText('v = √(GM / r)', w * (etroit ? .05 : .8), h * (etroit ? .5 : .52));
      ctx.font = `500 16px ${police()}`; ctx.globalAlpha = .15;
      ctx.fillText('F = G mM / d²', w * .06, h * .48);
      if (etroit) voile(ctx, w, h, .5);
    },

    // Écran d'oscilloscope : signal de clarinette qui défile lentement (t : temps en s),
    // un motif repassé plus épais et la double flèche « T » au-dessus
    oscillo(ctx, w, h, c, rnd, option, t) {
      const p = 24;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, 0, y, w, y); }
      // écran (seule la partie haute du canevas est visible : il est plus haut que l'en-tête pour la parallaxe)
      const car = Math.min(w * .034, h * .055, 30), H = car * 8, L = car * 10;
      const x0 = w - L - Math.max(20, w * .05), y0 = h * .07, xc = x0 + L / 2, yc = y0 + H / 2;
      ctx.globalAlpha = .45; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0 - 6, y0 - 6, L + 12, H + 12, 10) : ctx.rect(x0 - 6, y0 - 6, L + 12, H + 12); ctx.stroke();
      ctx.lineWidth = 1; ctx.setLineDash([2, 4]); ctx.globalAlpha = .28;
      for (let i = 1; i < 10; i++) trait(ctx, x0 + i * car, y0, x0 + i * car, y0 + H);
      for (let j = 1; j < 8; j++) trait(ctx, x0, y0 + j * car, x0 + L, y0 + j * car);
      ctx.setLineDash([]); ctx.globalAlpha = .4;
      for (let k = 1; k < 50; k++) { const l = k % 5 ? 3 : 5; trait(ctx, x0 + k * car / 5, yc - l, x0 + k * car / 5, yc + l); }
      for (let k = 1; k < 40; k++) { const l = k % 5 ? 3 : 5; trait(ctx, xc - l, y0 + k * car / 5, xc + l, y0 + k * car / 5); }
      // signal : fondamental et harmoniques impairs (clarinette), défilement lent vers la gauche
      const per = car * 3.6, dec = ((t || 0) * car * .45) % per;
      const g = u => Math.sin(2 * Math.PI * u) + .62 * Math.sin(6 * Math.PI * u + .5) + .38 * Math.sin(10 * Math.PI * u + 1.3) + .18 * Math.sin(4 * Math.PI * u + 2.2);
      const y = x => yc - car * 1.25 * g((x - x0 + dec) / per);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, L, H); ctx.clip();
      ctx.globalAlpha = .5; ctx.lineWidth = 2; courbe(ctx, y, x0, x0 + L);
      // motif repassé : de sommet à sommet, le deuxième motif entier de l'écran
      let uS = 0, best = -Infinity;
      for (let i = 0; i < 400; i++) { const v = g(i / 400); if (v > best) { best = v; uS = i / 400; } }
      let xa = x0 + uS * per - dec;
      while (xa < x0 + per * .35) xa += per;
      ctx.globalAlpha = .22; ctx.lineWidth = 7; ctx.lineCap = 'round'; courbe(ctx, y, xa, xa + per); ctx.lineCap = 'butt';
      ctx.restore();
      // double flèche T au-dessus du motif
      const yf = yc - car * 1.25 * best - 16, xb = xa + per;
      ctx.globalAlpha = .5; ctx.lineWidth = 1.5;
      trait(ctx, xa, yf, xb, yf);
      ctx.setLineDash([3, 3]); ctx.globalAlpha = .35; trait(ctx, xa, yf, xa, yf + 14); trait(ctx, xb, yf, xb, yf + 14); ctx.setLineDash([]);
      ctx.globalAlpha = .6;
      [[xa, 1], [xb, -1]].forEach(([x, s]) => { ctx.beginPath(); ctx.moveTo(x, yf); ctx.lineTo(x + s * 8, yf - 4); ctx.lineTo(x + s * 8, yf + 4); ctx.closePath(); ctx.fill(); });
      ctx.font = `700 16px ${police()}`; ctx.globalAlpha = .7; ctx.fillText('T', (xa + xb) / 2 - 5, yf - 6);
      // formules en filigrane
      ctx.font = `600 19px ${police()}`; ctx.globalAlpha = .2;
      ctx.fillText('f = 1 / T', w * .06, h * .44);
      ctx.font = `500 16px ${police()}`; ctx.globalAlpha = .15;
      ctx.fillText('T = 2,9 ms', w * .3, h * .5);
      ctx.fillText('1 Hz = 1 s⁻¹', x0, y0 + H + 34);
    },

    // Titrage : burette graduée au-dessus d'un bécher, courbe de titrage pH = f(V) en S décroissante
    // avec ses deux tangentes parallèles, la parallèle du milieu et le volume équivalent
    titrage(ctx, w, h, c) {
      const hb = h / (1 + (reduit ? 0 : F));          // hauteur visible de l'en-tête
      const p = 26;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, 0, y, w, y); }
      const etroit = w < 700;
      // ---- burette (graduations, robinet) au-dessus d'un bécher sur l'agitateur ----
      const bx = etroit ? w * .8 : w * .6, bw = 12, by = hb * .06, bh = hb * .5;
      if (!etroit || w > 420) {
        ctx.globalAlpha = .45; ctx.lineWidth = 1.6;
        ctx.strokeRect(bx - bw / 2, by, bw, bh);
        ctx.globalAlpha = .14; ctx.fillRect(bx - bw / 2, by + bh * .3, bw, bh * .7);
        ctx.globalAlpha = .4; ctx.lineWidth = 1;
        for (let i = 1; i < 12; i++) trait(ctx, bx - bw / 2, by + i * bh / 12, bx - bw / 2 + (i % 2 ? 4 : 7), by + i * bh / 12);
        // robinet et pointe
        ctx.globalAlpha = .45; ctx.lineWidth = 3; trait(ctx, bx - 13, by + bh + 8, bx + 13, by + bh + 8);
        ctx.lineWidth = 1.6; trait(ctx, bx - 3, by + bh, bx - 1, by + bh + 22); trait(ctx, bx + 3, by + bh, bx + 1, by + bh + 22);
        // goutte
        ctx.globalAlpha = .4; ctx.beginPath(); ctx.arc(bx, by + bh + 32, 3, 0, 7); ctx.fill();
        // bécher et solution
        const wb = 70, yb = by + bh + 44, hbk = hb * .26;
        ctx.globalAlpha = .45; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(bx - wb / 2 - 4, yb - 3); ctx.lineTo(bx - wb / 2, yb); ctx.lineTo(bx - wb / 2, yb + hbk); ctx.lineTo(bx + wb / 2, yb + hbk); ctx.lineTo(bx + wb / 2, yb); ctx.stroke();
        ctx.globalAlpha = .12; ctx.fillRect(bx - wb / 2 + 2, yb + hbk * .45, wb - 4, hbk * .55 - 2);
        ctx.globalAlpha = .45; ctx.fillRect(bx - 10, yb + hbk - 7, 20, 4);
        ctx.globalAlpha = .3; ctx.strokeRect(bx - wb / 2 - 14, yb + hbk + 2, wb + 28, 14);
      }
      // ---- courbe de titrage en S décroissante, tangentes parallèles ----
      if (!etroit) {
        const x0 = w * .69, x1 = w * .97, y0 = hb * .1, y1 = hb * .86;
        ctx.globalAlpha = .45; ctx.lineWidth = 1.5;
        trait(ctx, x0, y1, x1, y1); trait(ctx, x0, y1, x0, y0);
        ctx.font = `700 13px ${police()}`; ctx.globalAlpha = .5;
        ctx.fillText('pH', x0 + 6, y0 + 12); ctx.fillText('V', x1 - 12, y1 - 6);
        const ue = .56;
        const f = u => y0 + (y1 - y0) * (.5 + .42 * Math.tanh((u - ue) * 16) + .06 * (u - .5));
        const X = u => x0 + u * (x1 - x0);
        ctx.globalAlpha = .55; ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i <= 200; i++) { const u = i / 200; i ? ctx.lineTo(X(u), f(u)) : ctx.moveTo(X(u), f(u)); }
        ctx.stroke();
        // tangentes parallèles aux deux arrondis (même pente de part et d'autre du saut)
        const d = u => (f(u + 1e-3) - f(u - 1e-3)) / (X(u + 1e-3) - X(u - 1e-3));
        const ua = ue - .075, ub = ue + .075, s = (d(ua) + d(ub)) / 2;
        const droite = (xp, yp) => { const L = (x1 - x0) * .2; trait(ctx, xp - L, yp - s * L, xp + L, yp + s * L); };
        ctx.globalAlpha = .4; ctx.lineWidth = 1.4;
        droite(X(ua), f(ua)); droite(X(ub), f(ub));
        ctx.setLineDash([6, 5]); droite((X(ua) + X(ub)) / 2, (f(ua) + f(ub)) / 2);
        // point d'équivalence et lecture de Veq
        ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(X(ue), f(ue), 4, 0, 7); ctx.fill();
        ctx.globalAlpha = .4; ctx.setLineDash([4, 4]); trait(ctx, X(ue), f(ue), X(ue), y1); ctx.setLineDash([]);
        ctx.globalAlpha = .55; ctx.font = `700 13px ${police()}`; ctx.fillText('Veq', X(ue) - 12, y1 + 16);
      }
      // formules en filigrane
      ctx.font = `600 18px ${police()}`; ctx.globalAlpha = .18;
      ctx.fillText('H₃O⁺ + HO⁻ → 2 H₂O', w * .06, h * .46);
      ctx.font = `500 15px ${police()}`; ctx.globalAlpha = .14;
      ctx.fillText('pH = − log [H₃O⁺]', w * .3, h * .52);
    },

    // Méthodes physiques d'analyse : droite d'étalonnage (points, lecture d'une inconnue) et spectre IR en traits fins
    analyse(ctx, w, h, c) {
      const hb = h / (1 + (reduit ? 0 : F));          // hauteur visible de l'en-tête
      const p = 26;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .05 : .11; trait(ctx, 0, y, w, y); }
      const etroit = w < 700;
      // ---- spectre IR : transmittance, axe des nombres d'onde décroissant, bandes vers le bas ----
      const sx0 = etroit ? w * .08 : w * .5, sx1 = etroit ? w * .96 : w * .97, sy0 = hb * .12, sy1 = hb * .82;
      ctx.globalAlpha = .45; ctx.lineWidth = 1.4;
      trait(ctx, sx0, sy1, sx1, sy1); trait(ctx, sx0, sy1, sx0, sy0);
      const bandes = [[3330, 170, 2.2, 'O–H'], [2950, 18, 1.4, 'C–H'], [2880, 15, .9, ''], [1715, 14, 2.6, 'C=O'], [1460, 12, .6, ''], [1370, 12, .8, ''], [1220, 16, 1.5, ''], [1050, 14, .9, ''], [850, 12, .4, '']];
      const Tr = s => Math.exp(-bandes.reduce((k, [b, ww, a]) => k + a * Math.exp(-.69 * ((s - b) / ww) ** 2), 0));
      const X = s => sx0 + (4000 - s) / 3600 * (sx1 - sx0), Y = t => sy0 + 10 + (1 - t) * (sy1 - sy0 - 14);
      ctx.globalAlpha = .55; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let s = 4000; s >= 400; s -= 4) { const x = X(s), y = Y(.96 * Tr(s)); s === 4000 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
      ctx.font = `700 13px ${police()}`; ctx.globalAlpha = .55;
      bandes.forEach(([s, , a, t]) => { if (t) ctx.fillText(t, X(s) - 14, Math.min(sy1 - 4, Y(.96 * Math.exp(-a)) + 16)); });
      ctx.font = `600 11px ${police()}`; ctx.globalAlpha = .4;
      ctx.fillText('4000', sx0 - 8, sy1 + 14); ctx.fillText('σ (cm⁻¹)', sx1 - 52, sy1 + 14);
      // ---- droite d'étalonnage, à gauche ----
      if (!etroit) {
        const x0 = w * .06, x1 = w * .42, y0 = hb * .12, y1 = hb * .82;
        ctx.globalAlpha = .45; ctx.lineWidth = 1.5;
        trait(ctx, x0, y1, x1, y1); trait(ctx, x0, y1, x0, y0);
        ctx.font = `700 13px ${police()}`; ctx.globalAlpha = .5;
        ctx.fillText('A', x0 + 6, y0 + 12); ctx.fillText('c', x1 - 10, y1 - 6);
        ctx.globalAlpha = .55; ctx.lineWidth = 2.4; trait(ctx, x0, y1, x1 * .97, y0 + 14);
        const k = (y1 - y0 - 14) / (x1 * .97 - x0);
        ctx.lineWidth = 2;
        [.18, .36, .55, .74].forEach(u => { const x = x0 + u * (x1 - x0), y = y1 - (x - x0) * k, d = 5; trait(ctx, x - d, y, x + d, y); trait(ctx, x, y - d, x, y + d); });
        const xi = x0 + .46 * (x1 - x0), yi = y1 - (xi - x0) * k;
        ctx.globalAlpha = .4; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]);
        trait(ctx, x0, yi, xi, yi); trait(ctx, xi, yi, xi, y1); ctx.setLineDash([]);
        ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(xi, yi, 4, 0, 7); ctx.fill();
        ctx.font = `600 16px ${police()}`; ctx.globalAlpha = .2;
        ctx.fillText('A = k × c', x0 + 20, y0 + 40);
        ctx.font = `500 14px ${police()}`; ctx.globalAlpha = .15;
        ctx.fillText('σ = Σ λᵢ [Xᵢ]', x0 + 40, y0 + 64);
      }
    },

    // Cinétique : courbe x(t) avec son asymptote, repère de t½ et tangente à l'origine ;
    // acte élémentaire NH₃ + H⁺ et sa flèche courbe (pointe dans l'axe de la fin du trait)
    cinetique(ctx, w, h, c) {
      const hb = h / (1 + (reduit ? 0 : F));          // hauteur visible de l'en-tête
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += 26, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += 26, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, 0, y, w, y); }
      const etroit = w < 700;
      // ---- courbe x(t) ----
      const x0 = etroit ? w * .08 : w * .05, x1 = etroit ? w * .95 : w * .5, y0 = hb * .14, y1 = hb * .84;
      const yf = y0 + (y1 - y0) * .12, k = 4.2 / (x1 - x0);
      const f = x => y1 - (y1 - yf) * (1 - Math.exp(-k * (x - x0)));
      ctx.globalAlpha = .45; ctx.lineWidth = 1.5;
      trait(ctx, x0, y1, x1, y1); trait(ctx, x0, y1, x0, y0);
      ctx.font = `700 13px ${police()}`; ctx.globalAlpha = .5;
      ctx.fillText('x', x0 + 6, y0 + 12); ctx.fillText('t', x1 - 10, y1 - 6);
      ctx.globalAlpha = .35; ctx.lineWidth = 1.4; ctx.setLineDash([6, 5]);
      trait(ctx, x0, yf, x1, yf);
      const t12 = x0 + Math.LN2 / k, ym = (y1 + yf) / 2;
      trait(ctx, x0, ym, t12, ym); trait(ctx, t12, ym, t12, y1); ctx.setLineDash([]);
      ctx.globalAlpha = .6; ctx.lineWidth = 2.4; courbe(ctx, f, x0, x1);
      ctx.globalAlpha = .35; ctx.lineWidth = 1.4;
      const p = (y1 - yf) * k;                           // pente à l'origine (vers le haut)
      trait(ctx, x0, y1, x0 + (y1 - yf) / p * 1.15, y1 - (y1 - yf) * 1.15);
      ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(t12, ym, 4, 0, 7); ctx.fill();
      ctx.font = `700 13px ${police()}`; ctx.globalAlpha = .5;
      ctx.fillText('xf', x1 - 22, yf - 6); ctx.fillText('t½', t12 - 7, y1 + 16);
      // ---- acte élémentaire et flèche courbe ----
      if (!etroit) {
        const ax = w * .6, ay = hb * .55;
        ctx.globalAlpha = .55; ctx.font = `600 30px ${police()}`;
        ctx.fillText('H₃N', ax, ay); ctx.fillText('+', ax + 108, ay); ctx.fillText('H⁺', ax + 150, ay);
        ctx.fillText('→', ax + 205, ay); ctx.fillText('NH₄⁺', ax + 250, ay);
        // doublet non liant de N, au-dessus
        const nx = ax + 58, ny = ay - 30;
        ctx.beginPath(); ctx.arc(nx - 5, ny, 2.6, 0, 7); ctx.arc(nx + 5, ny, 2.6, 0, 7); ctx.fill();
        // flèche courbe du doublet vers H⁺ : la pointe suit la fin visible du trait
        const P0 = [nx, ny - 8], P1 = [nx + 40, ny - 62], P2 = [ax + 125, ny - 62], P3 = [ax + 158, ny - 6];
        const B = u => [0, 1].map(i => (1 - u) ** 3 * P0[i] + 3 * (1 - u) ** 2 * u * P1[i] + 3 * (1 - u) * u * u * P2[i] + u ** 3 * P3[i]);
        const lt = 13;
        let ub = 1; while (ub > 0 && Math.hypot(B(ub)[0] - P3[0], B(ub)[1] - P3[1]) < lt) ub -= .005;
        const Q = B(ub), dx = P3[0] - Q[0], dy = P3[1] - Q[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        ctx.globalAlpha = .6; ctx.lineWidth = 2.4; ctx.beginPath();
        for (let u = 0; u <= ub + 1e-9; u += .02) { const q = B(Math.min(u, ub)); u === 0 ? ctx.moveTo(q[0], q[1]) : ctx.lineTo(q[0], q[1]); }
        ctx.lineTo(Q[0], Q[1]); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(P3[0], P3[1]);
        ctx.lineTo(Q[0] - uy * lt * .45, Q[1] + ux * lt * .45); ctx.lineTo(Q[0] + uy * lt * .45, Q[1] - ux * lt * .45); ctx.closePath(); ctx.fill();
        ctx.font = `500 14px ${police()}`; ctx.globalAlpha = .2;
        ctx.fillText('t½ : x(t½) = xf / 2', ax, ay + 50);
        ctx.fillText('v = d[P] / dt', ax + 200, ay + 50);
      }
    },

    // Verrerie : fiole jaugée avec son trait de jauge, pipette jaugée à deux traits au-dessus d'un bécher,
    // tubes d'une échelle de teinte de plus en plus foncés, en traits fins (solutions, dilution)
    verrerie(ctx, w, h, c) {
      const hb = h / (1 + (reduit ? 0 : F));          // hauteur visible de l'en-tête
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      // papier quadrillé discret
      for (let x = 0, i = 0; x <= w; x += 26, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += 26, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, 0, y, w, y); }
      const etroit = w < 700, sol = hb * .9;
      // ---- fiole jaugée : panse en poire, long col, trait de jauge, solution jusqu'au trait ----
      const fx = etroit ? w * .82 : w * .62, R = Math.min(hb * .2, 70), col = 9, haut = sol - hb * .78;
      const panse = (rempli) => {
        ctx.beginPath();
        ctx.moveTo(fx - col, haut);
        ctx.lineTo(fx - col, sol - R * 1.7);
        ctx.bezierCurveTo(fx - col, sol - R * 1.2, fx - R * 1.15, sol - R * .9, fx - R * 1.15, sol - R * .25);
        ctx.quadraticCurveTo(fx - R * 1.15, sol, fx - R * .7, sol);
        ctx.lineTo(fx + R * .7, sol);
        ctx.quadraticCurveTo(fx + R * 1.15, sol, fx + R * 1.15, sol - R * .25);
        ctx.bezierCurveTo(fx + R * 1.15, sol - R * .9, fx + col, sol - R * 1.2, fx + col, sol - R * 1.7);
        ctx.lineTo(fx + col, haut);
        rempli ? ctx.fill() : ctx.stroke();
      };
      const jauge = haut + (sol - R * 1.7 - haut) * .35;
      ctx.save(); ctx.beginPath(); ctx.rect(0, jauge, w, h); ctx.clip();
      ctx.globalAlpha = .13; panse(true); ctx.restore();
      ctx.globalAlpha = .5; ctx.lineWidth = 1.8; panse(false);
      ctx.lineWidth = 1.4; trait(ctx, fx - col - 5, jauge, fx + col + 5, jauge);
      ctx.globalAlpha = .4; ctx.fillRect(fx - col - 2, haut - 12, col * 2 + 4, 12);
      // ---- pipette jaugée à deux traits, au-dessus d'un bécher ----
      if (!etroit || w > 420) {
        const px = etroit ? w * .58 : w * .42, py0 = hb * .05, renfl = hb * .3, py1 = hb * .62;
        ctx.globalAlpha = .45; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px - 2.5, py0); ctx.lineTo(px - 2.5, renfl - 22); ctx.quadraticCurveTo(px - 11, renfl - 14, px - 11, renfl);
        ctx.lineTo(px - 11, renfl + 26); ctx.quadraticCurveTo(px - 11, renfl + 36, px - 2.5, renfl + 44); ctx.lineTo(px - 1, py1);
        ctx.moveTo(px + 2.5, py0); ctx.lineTo(px + 2.5, renfl - 22); ctx.quadraticCurveTo(px + 11, renfl - 14, px + 11, renfl);
        ctx.lineTo(px + 11, renfl + 26); ctx.quadraticCurveTo(px + 11, renfl + 36, px + 2.5, renfl + 44); ctx.lineTo(px + 1, py1);
        ctx.stroke();
        ctx.lineWidth = 1.2; trait(ctx, px - 7, renfl - 34, px + 7, renfl - 34); trait(ctx, px - 7, renfl + 56, px + 7, renfl + 56);
        ctx.globalAlpha = .12; ctx.fillRect(px - 2, renfl - 34, 4, 22); ctx.fillRect(px - 10, renfl - 12, 20, 40);
        // bécher
        const bw = 64, bh = hb * .2, by = sol - bh;
        ctx.globalAlpha = .45; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(px - bw / 2 - 5, by - 3); ctx.lineTo(px - bw / 2, by); ctx.lineTo(px - bw / 2, sol); ctx.lineTo(px + bw / 2, sol); ctx.lineTo(px + bw / 2, by); ctx.stroke();
        ctx.globalAlpha = .12; ctx.fillRect(px - bw / 2 + 2, by + bh * .45, bw - 4, bh * .55 - 2);
      }
      // ---- tubes d'une échelle de teinte ----
      if (!etroit) {
        const t0 = w * .74, ty = sol - hb * .42;
        for (let k = 0; k < 5; k++) {
          const tx = t0 + k * 30;
          ctx.globalAlpha = .45; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(tx - 8, ty); ctx.lineTo(tx - 8, sol - 8); ctx.arc(tx, sol - 8, 8, Math.PI, 0, true); ctx.lineTo(tx + 8, ty); ctx.stroke();
          ctx.globalAlpha = .06 + k * .07;
          ctx.beginPath(); ctx.moveTo(tx - 7, ty + hb * .14); ctx.lineTo(tx - 7, sol - 8); ctx.arc(tx, sol - 8, 7, Math.PI, 0, true); ctx.lineTo(tx + 7, ty + hb * .14); ctx.fill();
        }
        ctx.globalAlpha = .35; ctx.lineWidth = 1.2; ctx.strokeRect(t0 - 16, ty + 18, 150, 8);
      }
      // formules en filigrane
      ctx.font = `600 18px ${police()}`; ctx.globalAlpha = .18;
      ctx.fillText('c₀ × V₀ = c₁ × V₁', w * .06, h * .44);
      ctx.font = `500 15px ${police()}`; ctx.globalAlpha = .14;
      ctx.fillText('n = m / M', w * .1, h * .58);
      ctx.fillText('f = V₁ / V₀', w * .26, h * .3);
    },

    // Atome : noyau, couches n = 1, 2, 3 en pointillés avec leurs électrons (sodium : 2, 8, 1), couche externe
    // entourée ; à droite, les cases 1s 2s 2p 3s 3p remplies ensemble, le long d'une flèche « Énergie »
    atome(ctx, w, h, c, rnd) {
      const hb = h / (1 + (reduit ? 0 : F));          // hauteur visible de l'en-tête
      const p = 24;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1;
      for (let x = 0, i = 0; x <= w; x += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, x, 0, x, h); }
      for (let y = 0, i = 0; y <= h; y += p, i++) { ctx.globalAlpha = i % 5 ? .04 : .09; trait(ctx, 0, y, w, y); }
      const etroit = w < 700;
      const R3 = Math.min(hb * .4, etroit ? w * .2 : 150), R = [0, R3 * .42, R3 * .71, R3];
      const xc = etroit ? w * .8 : Math.max(w * .5, w - 310 - R3), yc = hb * .5;   // à droite du texte, les cases encore plus à droite
      // couches en pointillés et leurs noms
      ctx.lineWidth = 1.6; ctx.setLineDash([5, 5]);
      for (let n = 1; n <= 3; n++) { ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(xc, yc, R[n], 0, 7); ctx.stroke(); }
      ctx.setLineDash([]);
      // couche externe entourée (comme au tableau)
      ctx.globalAlpha = .25; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(xc, yc, R[3] - 9, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(xc, yc, R[3] + 9, 0, 7); ctx.stroke();
      // noyau : protons (pleins) et neutrons (cerclés)
      const rn = Math.max(3, R3 * .035), pas = rn * 1.15;
      for (let k = 0; k < 23; k++) {
        const r = pas * Math.sqrt(k + .5), a = k * 2.39996;
        const x = xc + r * Math.cos(a), y = yc + r * Math.sin(a);
        ctx.beginPath(); ctx.arc(x, y, rn, 0, 7);
        if (Math.floor((k + 1) * 11 / 23) > Math.floor(k * 11 / 23)) { ctx.globalAlpha = .55; ctx.fill(); }
        else { ctx.globalAlpha = .45; ctx.lineWidth = 1; ctx.stroke(); }
      }
      // électrons sur les couches (2, 8, 1)
      const re = Math.max(3.5, R3 * .045);
      const places = { 1: [180, 0], 2: [-90, 90, 0, 180, -45, 135, 45, -135], 3: [-67.5] };
      [[1, 2], [2, 8], [3, 1]].forEach(([n, k]) => {
        for (let i = 0; i < k; i++) {
          const a = places[n][i] * Math.PI / 180, x = xc + R[n] * Math.cos(a), y = yc + R[n] * Math.sin(a);
          ctx.globalAlpha = .7; ctx.beginPath(); ctx.arc(x, y, re, 0, 7); ctx.fill();
        }
      });
      // cases 1s | 2s 2p | 3s 3p le long de la flèche « Énergie »
      if (!etroit) {
        const x0 = xc + R3 + 50, yb = hb * .42, bh = 26, s = 28, pp = 46;
        const cases = [['1s', s, 2], ['2s', s, 2], ['2p', pp, 6], ['3s', s, 1], ['3p', pp, 0]];
        const ecart = [0, 14, 4, 14, 4];
        let x = x0;
        ctx.font = `600 11px ${police()}`; ctx.textAlign = 'center';
        cases.forEach(([nom, l, k], i) => {
          x += ecart[i];
          ctx.globalAlpha = .45; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, yb, l, bh, 5) : ctx.rect(x, yb, l, bh); ctx.stroke();
          ctx.globalAlpha = .5; ctx.fillText(nom, x + l / 2, yb - 6);
          for (let j = 0; j < k; j++) {
            const cx = l === s ? x + l / 2 + (j ? 6 : -6) : x + l / 2 + ((j % 3) - 1) * 13, cy = l === s ? yb + bh / 2 : yb + (j < 3 ? 9 : 18);
            ctx.globalAlpha = .7; ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, 7); ctx.fill();
          }
          x += l;
        });
        // couche externe entourée dans les cases aussi
        ctx.globalAlpha = .3; ctx.lineWidth = 1.4;
        const xe = x0 + 2 * s + pp + 14 + 4 + 14 - 4;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(xe, yb - 4, s + pp + 4 + 8, bh + 8, 9) : ctx.rect(xe, yb - 4, s + pp + 12, bh + 8); ctx.stroke();
        const ya = yb + bh + 22;
        ctx.globalAlpha = .45; ctx.lineWidth = 1.4; trait(ctx, x0, ya, x + 8, ya);
        ctx.beginPath(); ctx.moveTo(x + 14, ya); ctx.lineTo(x + 5, ya - 4); ctx.lineTo(x + 5, ya + 4); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = .5; ctx.textAlign = 'right'; ctx.fillText('Énergie', x + 14, ya + 16);
        ctx.textAlign = 'left';
      }
      // configuration en filigrane
      ctx.font = `600 18px ${police()}`; ctx.globalAlpha = .18; ctx.textAlign = 'left';
      ctx.fillText('1s² 2s² 2p⁶ 3s¹', w * .06, hb * .9);
      ctx.font = `500 15px ${police()}`; ctx.globalAlpha = .14;
      if (!etroit) ctx.fillText('Na → Na⁺ + e⁻', w * .3, hb * .96);
    },

    // Formules écrites en quinconce, plus ou moins marquées
    formules(ctx, w, h, c, rnd, liste) {
      const f = FORMULES[liste] || FORMULES.physique;
      ctx.fillStyle = c; ctx.textBaseline = 'middle';
      let i = 0;
      for (let y = 30, ligne = 0; y < h; y += 58, ligne++) {
        let x = -rnd() * 160 - (ligne % 2) * 80;
        while (x < w) {
          const t = f[i++ % f.length], taille = 16 + Math.floor(rnd() * 3) * 5;
          ctx.font = `${taille > 20 ? 600 : 500} ${taille}px ${police()}`;
          ctx.globalAlpha = .1 + rnd() * .3;
          ctx.fillText(t, x, y + (rnd() - .5) * 10);
          x += ctx.measureText(t).width + 48 + rnd() * 60;
        }
      }
    }
  };

  // dessins animés : redessinés régulièrement (temps en s passé au dessin), sauf si moins d'animations est demandé
  const ANIMES = { oscillo: true };

  /* ---------- Dessin et parallaxe ---------- */
  function peindre(hero, t) {
    const cv = hero.querySelector('canvas');
    const hb = hero.offsetHeight;
    if (!cv || !hb) return;                         // en-tête masqué : on dessinera plus tard
    cv.style.height = (hb * (1 + (reduit ? 0 : F))) + 'px';
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = cv.clientWidth, h = cv.clientHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    const st = getComputedStyle(hero);
    ctx.fillStyle = st.getPropertyValue('--paper').trim() || '#f3f1ec'; ctx.fillRect(0, 0, w, h);
    const [nom, option] = (hero.dataset.dessin || 'graphique').split(':');
    (dessins[nom] || dessins.graphique)(ctx, w, h, st.getPropertyValue('--accent').trim() || '#2952c8', graine(7), option, t || 0);
    ctx.globalAlpha = 1;
    hero.dataset.peint = innerWidth + 'x' + hb;
  }

  function deplacer(hero) {
    if (reduit) return;
    const r = hero.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const cv = hero.querySelector('canvas');
    if (cv) cv.style.transform = `translate3d(0, ${Math.max(0, -r.top) * F}px, 0)`;
  }

  const heros = () => document.querySelectorAll('.app-hero');
  function toutPeindre(force) {
    heros().forEach(hero => {
      if (force || hero.dataset.peint !== innerWidth + 'x' + hero.offsetHeight) peindre(hero);
      deplacer(hero);
    });
  }

  function demarrer() {
    toutPeindre(true);
    let attente = false;
    addEventListener('scroll', () => {
      if (!attente) { attente = true; requestAnimationFrame(() => { heros().forEach(deplacer); attente = false; }); }
    }, { passive: true });
    addEventListener('resize', () => toutPeindre(false));
    if (document.fonts) document.fonts.ready.then(() => toutPeindre(true));
    // dessins animés (oscillo) : environ 20 images par seconde, seulement s'ils sont visibles
    if (!reduit) {
      let avant = 0;
      const boucle = now => {
        if (now - avant > 50) {
          avant = now;
          heros().forEach(hero => {
            if (!ANIMES[(hero.dataset.dessin || '').split(':')[0]]) return;
            const r = hero.getBoundingClientRect();
            if (r.bottom > 0 && r.top < innerHeight) peindre(hero, now / 1000);
          });
        }
        requestAnimationFrame(boucle);
      };
      if (Array.from(heros()).some(hero => ANIMES[(hero.dataset.dessin || '').split(':')[0]])) requestAnimationFrame(boucle);
    }
    // en-tête ajouté, masqué puis réaffiché par l'application : on (re)dessine si besoin
    // (on ignore les modifications faites par ce script sur les canvas eux-mêmes)
    new MutationObserver(recs => {
      if (recs.every(r => r.target.tagName === 'CANVAS')) return;
      requestAnimationFrame(() => toutPeindre(false));
    })
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
