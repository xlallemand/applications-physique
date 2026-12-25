/* ============================================================
   Gaz parfait : PV = nRT — outils communs (objet GP)
   (repris de travail-force/modules/tf.js, préfixe gp-)

   Écriture des nombres
     GP.fmt(v, dec)          v avec dec décimales, virgule, signe − (U+2212), espace des milliers
     GP.cs(v, n)             v avec n chiffres significatifs (écriture a × 10ⁿ au-delà de 10 000
                             ou en dessous de 0,001)
     GP.lire(texte)          nombre tapé par l'élève (virgule ou point, − ou -, espaces,
                             « 2,5e5 », « 2,5 × 10^5 ») ; NaN sinon
   Panneau des questions
     GP.question(zone, q)    une question, sans points :
       q.type 'choix'  : { options: [[v, texte]], bonne, indices: { v: diagnostic } }
       q.type 'nombre' : { label, unite, valeur (nombre ou fonction), rel | tol, calc (icône
                           calculatrice), diag(v) → diagnostic, affiche (réponse montrée) }
       q.type 'phrase' : { morceaux: ['texte', { options: [...], bonne, indices }, …] }
       q.type 'grille' : { options: [[v, texte]], lignes: [{ label, bonne, indices, indice }] }
       communs : { enonce, solution, surReussite() } → { reussie(), el }
       Retours : « Juste ! » / « C'est juste. », « Ce n'est pas ça. » + diagnostic ;
       « Afficher la réponse » après une erreur.
     GP.suite(zone, parties, opts)   questions qui s'enchaînent : chaque partie réussie fait
                             apparaître la suivante (défilement automatique du panneau).
       opts = { defile (élément qui défile), fin() }
     GP.champ(opts)          champ numérique avec bouton ± → { el, input }
   Écriture
     GP.fr(num, den)         fraction en colonne (trait de la longueur du plus long des deux termes)
     GP.demo(lignes)         démonstration, une étape par ligne (modèle : ET.demo de energie-travail) :
                             une ligne qui commence par « ⟺ », « = » ou « ≈ » est décalée ;
                             une ligne qui commence par « > » est un commentaire
   ============================================================ */
(function () {
  'use strict';

  const NB = '\u00a0';                 // espace insécable
  const MOINS = '−';              // signe moins typographique

  /* ---------- Écriture des nombres ---------- */
  // espace insécable entre les groupes de trois chiffres de la partie entière
  function milliers(s) {
    const [e, d] = s.split('.');
    const g = e.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
    return d != null ? g + ',' + d : g;
  }
  function fmt(v, dec) {
    if (dec == null) dec = 0;
    const n = Math.abs(v) < Math.pow(10, -dec) / 2 ? 0 : v;
    const s = Math.abs(n).toFixed(dec);
    return (n < 0 ? MOINS : '') + milliers(s);
  }
  // n chiffres significatifs ; écriture scientifique pour |v| ≥ 10 000 ou très petit
  function cs(v, n) {
    if (!isFinite(v)) return '?';
    if (v === 0) return '0';
    const a = Math.abs(v), p = Math.floor(Math.log10(a));
    if (p >= 4 || p < -3) {
      let m = a / Math.pow(10, p), e = p;
      m = +m.toFixed(n - 1);
      if (m >= 10) { m /= 10; e += 1; }
      return (v < 0 ? MOINS : '') + m.toFixed(n - 1).replace('.', ',') + ' × 10<sup>' + (e < 0 ? MOINS : '') + Math.abs(e) + '</sup>';
    }
    const dec = Math.max(0, n - 1 - p);
    const r = +a.toFixed(dec);
    // un arrondi qui ajoute un chiffre (9,99 → 10,0) : on garde n chiffres
    const p2 = Math.floor(Math.log10(r || 1)), dec2 = Math.max(0, n - 1 - p2);
    return (v < 0 ? MOINS : '') + milliers(r.toFixed(dec2));
  }
  // lecture d'une saisie : « 7,66 », « −7.66 », « 9,4e4 », « 9,4 × 10^4 », « 9,4x10^4 »
  function lire(t) {
    let s = String(t == null ? '' : t).trim().replace(/[\s  ]/g, '').replace(/[−–]/g, '-').replace(/,/g, '.');
    s = s.replace(/[×x*]10\^?\(?(-?\d+)\)?$/i, 'e$1');
    if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
    return parseFloat(s);
  }
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const surOrdi = () => matchMedia('(hover: hover)').matches;
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // amène un élément à l'écran dans le panneau qui défile (charte §8)
  const amener = e => { if (e && e.scrollIntoView) setTimeout(() => e.scrollIntoView({ block: 'nearest', behavior: reduit() ? 'auto' : 'smooth' }), 60); };
  const valeurDe = v => (typeof v === 'function' ? v() : v);

  /* ---------- Champ numérique avec ± ---------- */
  function champ(opts) {
    opts = opts || {};
    const d = el('span', 'gp-champ-g');
    d.innerHTML = `<button type="button" class="gp-pm" aria-label="Changer le signe">±</button><input class="gp-champ" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="${opts.aria || 'Réponse'}">`;
    const input = d.querySelector('input');
    d.querySelector('.gp-pm').onclick = () => {
      const v = input.value.trim();
      input.value = /^[-−]/.test(v) ? v.replace(/^[-−]\s*/, '') : MOINS + v;
      if (surOrdi()) input.focus();
      input.dispatchEvent(new Event('input'));
    };
    return { el: d, input };
  }

  /* ---------- Une question (sans points) ---------- */
  function question(zone, q) {
    const boite = el('div', 'gp-q');
    boite.innerHTML = `<div class="gp-q-enonce">${valeurDe(q.enonce) || ''}</div><div class="gp-q-rep" data-q="rep"></div>
      <div class="gp-q-retour" data-q="retour" aria-live="polite"></div>
      <div class="gp-q-actions">${q.regler ? `<button type="button" class="btn-small" data-q="regler">${q.reglerNom || 'Régler le simulateur'}</button>` : ''}<button type="button" class="btn-small" data-q="aide" hidden>Afficher la réponse</button></div>`;
    zone.appendChild(boite);
    const rep = boite.querySelector('[data-q="rep"]'), retour = boite.querySelector('[data-q="retour"]'), bAide = boite.querySelector('[data-q="aide"]');
    let erreurs = 0, fini = false;
    function reussi() {
      if (fini) return;
      fini = true;
      retour.innerHTML = `<div class="callout-success gp-msg-in"><b>${erreurs ? 'C\'est juste.' : 'Juste' + NB + '!'}</b> ${valeurDe(q.solution) || ''}</div>`;
      bAide.hidden = true;
      verrouiller();
      amener(retour);
      if (q.surReussite) q.surReussite();
    }
    function erreur(diag) {
      erreurs++;
      retour.innerHTML = `<div class="callout-danger gp-msg-in"><b>Ce n'est pas ça.</b> ${diag || ''}${erreurs >= 2 ? ' Corrige ta réponse, ou affiche la réponse.' : ''}</div>`;
      bAide.hidden = false;
      amener(retour);
    }
    function avertir(t) { retour.innerHTML = `<div class="callout gp-msg-in">${t}</div>`; }
    function montrer() {
      if (fini) return;
      fini = true;
      retour.innerHTML = `<div class="callout gp-msg-in"><b>Réponse${NB}:</b> ${valeurDe(q.solution) || ''}</div>`;
      bAide.hidden = true;
      verrouiller(true);
      amener(retour);
      if (q.surReussite) q.surReussite();
    }
    bAide.onclick = montrer;
    const bReg = boite.querySelector('[data-q="regler"]');
    if (bReg) bReg.onclick = () => q.regler();
    let verrouiller = () => {};

    if (q.type === 'choix') {
      rep.innerHTML = `<div class="gp-choix">${q.options.map(([v, t]) => `<button type="button" class="btn-secondary" data-v="${v}">${t}</button>`).join('')}</div>`;
      rep.querySelectorAll('[data-v]').forEach(b => {
        b.onclick = () => {
          if (fini) return;
          if (b.dataset.v === String(q.bonne)) { b.classList.add('gp-bon'); reussi(); }
          else { b.classList.add('gp-faux'); erreur((q.indices || {})[b.dataset.v]); }
        };
      });
      verrouiller = montre => rep.querySelectorAll('[data-v]').forEach(b => { b.disabled = true; if (montre && b.dataset.v === String(q.bonne)) b.classList.add('gp-bon'); });
    } else if (q.type === 'nombre') {
      const ligne = el('div', 'gp-q-ligne');
      ligne.innerHTML = `<span class="gp-q-label">${q.label || ''}</span>`;
      const c = champ({ aria: (q.label || 'Valeur').replace(/<[^>]+>/g, '') });
      ligne.appendChild(c.el);
      ligne.insertAdjacentHTML('beforeend', `<span class="gp-q-unite">${q.unite || ''}</span>${q.calc ? '<span class="calc-icone" role="img" aria-label="À calculer à la calculatrice" title="À calculer à la calculatrice"></span>' : ''}<button type="button" class="btn-primary gp-valider">Valider</button>`);
      rep.appendChild(ligne);
      const valider = () => {
        if (fini) return;
        const v = lire(c.input.value);
        if (isNaN(v)) { avertir('Écris un nombre (avec une virgule si besoin).'); return; }
        const att = valeurDe(q.valeur);
        const ok = q.tol != null ? Math.abs(v - att) <= q.tol + 1e-12 : Math.abs(v - att) <= Math.abs(att) * (q.rel || 0.01) + 1e-12;
        if (ok) reussi(); else erreur((q.diag && q.diag(v, att)) || 'Recommence le calcul.');
      };
      ligne.querySelector('.gp-valider').onclick = valider;
      c.input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
      verrouiller = montre => {
        c.input.disabled = true; ligne.querySelectorAll('button').forEach(b => { b.disabled = true; });
        if (montre && q.affiche) c.input.value = q.affiche;
      };
    } else if (q.type === 'phrase') {
      const p = el('p', 'gp-phrase');
      const trous = [];
      q.morceaux.forEach(m => {
        if (typeof m === 'string') { p.insertAdjacentHTML('beforeend', m); return; }
        const s = el('select', 'gp-trou');
        s.setAttribute('aria-label', 'Mot à choisir');
        s.innerHTML = '<option value="">…</option>' + m.options.map(o => `<option value="${o}">${o}</option>`).join('');
        p.appendChild(s);
        trous.push({ s, m });
      });
      rep.appendChild(p);
      const b = el('button', 'btn-primary gp-valider', 'Valider');
      b.type = 'button';
      rep.appendChild(b);
      b.onclick = () => {
        if (fini) return;
        if (trous.some(t => !t.s.value)) { avertir('Choisis un mot dans chaque case.'); return; }
        const faux = trous.find(t => t.s.value !== t.m.bonne);
        trous.forEach(t => t.s.classList.toggle('gp-faux', t.s.value !== t.m.bonne));
        if (!faux) reussi(); else erreur((faux.m.indices || {})[faux.s.value] || 'Relis la case en rouge.');
      };
      verrouiller = montre => { trous.forEach(t => { if (montre) t.s.value = t.m.bonne; t.s.classList.remove('gp-faux'); t.s.disabled = true; }); b.disabled = true; };
    } else if (q.type === 'grille') {
      // une ligne par élément ; une réponse par ligne (boutons ou menu déroulant)
      const g = el('div', 'gp-grille-q');
      const choix = q.lignes.map(() => null);
      q.lignes.forEach((l, i) => {
        const r = el('div', 'gp-gl');
        r.innerHTML = `<div class="gp-gl-l">${l.label}</div>` + (q.liste
          ? `<select class="gp-trou gp-gl-s" aria-label="${l.label.replace(/<[^>]+>/g, '')}"><option value="">…</option>${q.options.map(([v, t]) => `<option value="${v}">${t.replace(/<[^>]+>/g, '')}</option>`).join('')}</select>`
          : `<div class="gp-seg gp-gl-b" role="group">${q.options.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="false">${t}</button>`).join('')}</div>`);
        g.appendChild(r);
        if (q.liste) {
          const s = r.querySelector('select');
          s.onchange = () => { choix[i] = s.value || null; s.classList.remove('gp-faux'); };
        } else r.querySelectorAll('[data-v]').forEach(b => {
          b.onclick = () => {
            if (fini) return;
            choix[i] = b.dataset.v;
            r.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            r.classList.remove('gp-gl-faux');
          };
        });
      });
      rep.appendChild(g);
      const b = el('button', 'btn-primary gp-valider', 'Valider');
      b.type = 'button';
      rep.appendChild(b);
      b.onclick = () => {
        if (fini) return;
        if (choix.some(x => x == null)) { avertir('Réponds pour chaque ligne.'); return; }
        let premier = -1;
        q.lignes.forEach((l, i) => {
          const faux = choix[i] !== String(l.bonne), r = g.children[i];
          r.classList.toggle('gp-gl-faux', faux);
          if (q.liste) r.querySelector('select').classList.toggle('gp-faux', faux);
          if (faux && premier < 0) premier = i;
        });
        if (premier < 0) reussi();
        else { const l = q.lignes[premier]; erreur(((l.indices || {})[choix[premier]]) || l.indice || 'Relis la ligne en rouge.'); }
      };
      verrouiller = montre => {
        q.lignes.forEach((l, i) => {
          const r = g.children[i];
          r.classList.remove('gp-gl-faux');
          if (q.liste) { const s = r.querySelector('select'); if (montre) s.value = l.bonne; s.classList.remove('gp-faux'); s.disabled = true; }
          else r.querySelectorAll('[data-v]').forEach(x => { x.disabled = true; if (montre) x.setAttribute('aria-pressed', String(x.dataset.v === String(l.bonne))); });
        });
        b.disabled = true;
      };
    }
    return { reussie: () => fini, el: boite };
  }

  /* ---------- Questions qui s'enchaînent ---------- */
  function suite(zone, parties, opts) {
    opts = opts || {};
    let i = -1, finie = false;
    // fait défiler le panneau : la nouvelle partie en entier si possible,
    // sans cacher le retour de la partie précédente quand il y a la place
    function defiler(d) {
      const c = opts.defile;
      if (!c) { amener(d); return; }
      setTimeout(() => {
        const rc = c.getBoundingClientRect(), rd = d.getBoundingClientRect();
        const haut = rd.top - rc.top + c.scrollTop, bas = haut + rd.height;
        const prec = d.previousElementSibling, rp = prec ? prec.getBoundingClientRect() : null;
        const retourHaut = rp ? rp.bottom - rc.top + c.scrollTop - Math.min(rp.height, 110) : haut;
        let cible = Math.max(bas - c.clientHeight + 10, retourHaut - 6);
        cible = Math.min(cible, haut - 6);
        if (cible > c.scrollTop) c.scrollTo({ top: cible, behavior: reduit() ? 'auto' : 'smooth' });
      }, 80);
    }
    function suivante() {
      i++;
      if (i >= parties.length) { finie = true; if (opts.fin) opts.fin(); return; }
      let p = parties[i];
      if (typeof p === 'function') p = p();
      if (opts.surPartie) opts.surPartie(p);
      const d = el('div', 'gp-partie');
      zone.appendChild(d);
      if (p.type === 'texte') {
        d.innerHTML = p.html;
        defiler(d);
        suivante();
        return;
      }
      if (p.type === 'perso') {
        d.innerHTML = `<div class="gp-q"><div class="gp-q-enonce">${valeurDe(p.enonce) || ''}</div><div data-q="corps"></div><div class="gp-q-retour" data-q="retour" aria-live="polite"></div></div>`;
        const retour = d.querySelector('[data-q="retour"]');
        let fait = false;
        p.monter(d.querySelector('[data-q="corps"]'), {
          reussi(conclusion) {
            if (fait) return;
            fait = true;
            const t = conclusion || valeurDe(p.solution);
            if (t) retour.innerHTML = `<div class="callout-success gp-msg-in"><b>C'est fait${NB}!</b> ${t}</div>`;
            if (p.surReussite) p.surReussite();
            suivante();
          },
          fait: () => fait,
        });
      } else question(d, Object.assign({}, p, { surReussite: () => { if (p.surReussite) p.surReussite(); suivante(); } }));
      defiler(d);
    }
    suivante();
    return { index: () => i, finie: () => finie };
  }

  /* ---------- Écriture : fraction et démonstration ligne par ligne ---------- */
  const fr = (n, d) => `<span class="gp-fr"><span>${n}</span><span>${d}</span></span>`;
  function demo(lignes) {
    return `<div class="gp-demo">${lignes.map(l => {
      if (l[0] === '>') return `<p class="gp-demo-com">${l.slice(1).trim()}</p>`;
      return `<p${/^(⟺|=|≈)/.test(l) ? ' class="gp-demo-suite"' : ''}>${l}</p>`;
    }).join('')}</div>`;
  }

  window.GP = { fr, demo, NB, MOINS, fmt, cs, lire, el, surOrdi, reduit, amener, champ, question, suite };
})();
