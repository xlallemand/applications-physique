/* ============================================================
   Séries notées sur 20 de « Proportionnalité » (six séries)
     PT.serie({ app, badge, titre, intro, questions: () => [q], revoir, suite })
       q = { theme, consigne, enonce, parties, bilan }
     2 points du premier coup, 1 point après au moins une erreur, 0 si la réponse est affichée.
   Parties d'une question :
     'choix'  : options [{ id, label }] mélangées (sauf melanger: false), bonne, indices[id] ou indice
     'perso'  : monter(zone, api) → { montrer() } (glisser-déposer : ptPartieGlisser, PT.partieTri)
     p.solution : explication affichée une fois la question réussie ou la réponse affichée
   Questions : situations.js (module 1), calculs.js (module 2), graphiques.js (module 3).
   ============================================================ */
(function () {
  'use strict';

  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function melanger(t) {
    const a = t.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const hasard = t => t[Math.floor(Math.random() * t.length)];
  const defiler = e => setTimeout(() => e && e.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);

  // Choix parmi des boutons : p.options [{ id, label }], p.bonne, p.indice ou p.indices[id], p.colonne
  function pChoix(zone, p, api) {
    const box = el('div', 'ph-choix' + (p.colonne ? ' ph-choix-col' : ''));
    zone.appendChild(box);
    const opts = p.melanger === false ? p.options : melanger(p.options);
    const bs = opts.map(o => {
      const b = el('button', 'btn-secondary', o.label);
      b.type = 'button';
      box.appendChild(b);
      b.onclick = () => {
        if (api.fini() || b.disabled) return;
        if (o.id === p.bonne) {
          b.classList.add('juste');
          bs.forEach(x => { x.b.disabled = true; });
          api.reussi();
        } else {
          b.classList.add('faux'); b.disabled = true;
          api.erreur((p.indices && p.indices[o.id]) || p.indice || '');
        }
      };
      return { b, o };
    });
    return { montrer() { bs.forEach(({ b, o }) => { b.disabled = true; if (o.id === p.bonne) b.classList.add('juste'); }); } };
  }


  /* ---------- Classer des étiquettes dans des paniers ----------
     PT.partieTri({ q, paniers: [{ id, label }], cartes: [{ html, bon, ex }], indice })
     Toutes les étiquettes sont posées, puis « Valider » : celles qui sont mal rangées passent en rouge
     et se déplacent encore. ex : explication, affichée dans la correction. */
  function partieTri(o) {
    const nom = id => o.paniers.find(p => p.id === id).label;
    return {
      type: 'perso', q: o.q,
      solution: o.cartes.some(c => c.ex) ? `<ul class="er-liste">${o.cartes.map(c => `<li><b>${nom(c.bon)}</b> : ${c.ex}</li>`).join('')}</ul>` : '',
      monter(zone, api) {
        const d = el('div', 'pt-tri', `<p class="pt-placer-aide">Fais glisser chaque étiquette dans un panier. Tu peux la changer de panier avant de valider.</p>
          <div class="pt-palette"></div><div class="basket-grid" style="--n:${o.paniers.length}">${o.paniers.map(p => `<div class="basket" data-panier="${p.id}"><div class="basket-title">${p.label}</div></div>`).join('')}</div>
          <div class="er-actions"><button type="button" class="btn-primary">Valider</button></div>`);
        zone.appendChild(d);
        const palette = d.querySelector('.pt-palette'), val = d.querySelector('.er-actions');
        if (window.DragDrop) DragDrop.cleanupGhosts();
        const cartes = melanger(o.cartes).map(c => {
          const e = el('div', 'basket-card', c.html);
          e.setAttribute('draggable', 'true');
          palette.appendChild(e);
          DragDrop.enable(e, {
            zoneSelector: '.basket, .pt-palette', dragOverClass: 'pt-slot-over',
            onDrop(item, z) {
              if (!z || !d.contains(z) || api.fini()) return;
              item.classList.remove('placed-wrong');
              z.appendChild(item);
              api.effacer();
            },
          });
          return { c, e };
        });
        const panier = x => x.e.parentElement.dataset.panier;
        const fermer = () => { val.remove(); d.classList.add('pt-fige'); cartes.forEach(x => { x.e.classList.remove('placed-wrong'); x.e.classList.add('placed-ok'); }); palette.hidden = true; };
        val.querySelector('button').onclick = () => {
          if (api.fini()) return;
          if (cartes.some(x => !panier(x))) { COURS.secouer(palette); api.message('Range d\'abord toutes les étiquettes.'); return; }
          const faux = cartes.filter(x => panier(x) !== x.c.bon);
          faux.forEach(x => x.e.classList.add('placed-wrong'));
          if (!faux.length) { fermer(); api.reussi(); return; }
          api.erreur(`${faux.length > 1 ? `${faux.length} étiquettes sont mal rangées (en rouge).` : 'Une étiquette est mal rangée (en rouge).'} ${o.indice || ''}`);
        };
        return { montrer() { cartes.forEach(x => d.querySelector(`[data-panier="${x.c.bon}"]`).appendChild(x.e)); fermer(); } };
      },
    };
  }

  const PARTIES = { choix: pChoix, perso: (zone, p, api) => p.monter(zone, api) };

  /* ---------- Une question et ses parties ----------
     q.methodes : [{ id, label, parties }] : l'élève choisit d'abord sa méthode ; il peut en changer
     tant que la question n'est pas finie (les erreurs déjà faites et les réponses déjà affichées comptent). */
  function question(zone, q, cb) {
    const etat = { erreurs: 0, vue: false, fini: false };
    const n = q.parties.length;
    let rendues = 0, finies = 0;
    function partie() {
      const p = q.parties[rendues++];
      const num = n > 1 ? `<p class="ph-partie-num">Question ${rendues} / ${n}</p>` : '';
      const d = el('div', 'ph-partie', `${num}${p.q ? `<div class="ph-partie-q">${p.q}</div>` : ''}<div class="ph-partie-fig"></div><div class="ph-partie-zone"></div><div class="ph-partie-retour" aria-live="polite"></div>
        <div class="ph-partie-aide"><button type="button" class="btn-small">Afficher la réponse</button></div>`);
      zone.appendChild(d);
      if (p.figure) p.figure(d.querySelector('.ph-partie-fig'));
      const ret = d.querySelector('.ph-partie-retour'), aide = d.querySelector('.ph-partie-aide'), bRep = aide.querySelector('button');
      let finie = false, erreursIci = 0;
      const api = {
        fini: () => finie || etat.fini,
        effacer() { if (!finie) ret.innerHTML = ''; },
        message(h) { if (!finie) ret.innerHTML = `<p class="ph-msg">${h}</p>`; },
        erreur(h) {
          etat.erreurs++; erreursIci++;
          if (cb.erreur) cb.erreur();
          ret.innerHTML = `<div class="callout-danger er-retour"><p><b class="er-ko">Ce n'est pas ça.</b> ${h || ''}</p>${erreursIci >= 2 ? `<p class="er-petit">Corrige ta réponse, ou affiche la réponse (0 point pour cette question).</p>` : ''}</div>`;
          defiler(ret);
        },
        reussi(silencieux, note) { terminer(false, silencieux, note); },
      };
      const ctx = PARTIES[p.type](d.querySelector('.ph-partie-zone'), p, api);
      bRep.onclick = () => { if (finie) return; ctx.montrer(); etat.vue = true; terminer(true); };
      function terminer(vue, silencieux, note) {
        finie = true;
        aide.remove();
        const titre = vue ? 'Réponse' : (erreursIci ? 'C\'est juste.' : 'Juste !');
        const sol = p.solution;
        if (sol || vue || note) {
          ret.innerHTML = `<div class="${vue ? 'callout' : 'callout-success'} er-retour ph-solution"><p><b class="${vue ? '' : 'er-ok'}">${titre}</b>${note ? ' ' + note : ''}</p>${sol ? `<div>${typeof sol === 'function' ? sol() : sol}</div>` : ''}</div>`;
        } else if (!silencieux) {
          ret.innerHTML = '<p class="ph-ok">✓ Juste</p>';
        } else ret.innerHTML = '';
        finies++;
        if (cb.partie) cb.partie(finies - 1, vue);
        if (finies < n) {
          // la partie suivante remplace celle-ci, une fois son retour lu
          const a = el('div', 'er-actions ph-partie-suite', '<button type="button" class="btn-primary">Suite →</button>');
          d.appendChild(a);
          a.querySelector('button').onclick = () => { d.remove(); partie(); defiler(zone); };
          defiler(a);
        } else {
          etat.fini = true;
          cb.fin(etat.vue ? 0 : etat.erreurs ? 1 : 2, etat);
        }
      }
    }
    partie();
  }


  // choix de la méthode, puis parties de cette méthode
  function questionMethodes(zone, q, cb) {
    if (!q.methodes) { question(zone, q, cb); return; }
    let erreurs = 0, vue = false;             // gardées même si l'élève change ensuite de méthode
    const barre = el('div', 'pt-methodes', `<p class="ph-partie-q">Choisis ta méthode.</p><div class="pt-methodes-b">${q.methodes.map(m => `<button type="button" class="btn-secondary" data-m="${m.id}" aria-pressed="false">${m.label}</button>`).join('')}</div>`);
    const corps = el('div');
    zone.appendChild(barre); zone.appendChild(corps);
    let tour = 0;
    barre.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        const m = q.methodes.find(x => x.id === b.dataset.m), moi = ++tour;
        barre.querySelectorAll('button').forEach(x => { x.setAttribute('aria-pressed', String(x === b)); });
        corps.innerHTML = '';
        question(corps, Object.assign({}, q, { parties: m.parties() }), {
          erreur() { erreurs++; },
          partie(k, v) { if (v) vue = true; },
          fin(p) { if (moi !== tour) return; barre.remove(); cb.fin(vue ? 0 : p === 2 && erreurs ? 1 : p); },
        });
        defiler(corps);
      };
    });
  }

  /* ============================================================
     SÉRIE DE QUESTIONS NOTÉE SUR 20
     ============================================================ */
  function serie(opts) {
    const app = opts.app;
    let qs = [], idx = 0, score = 0, recap = [];
    const pts = v => `${v} pt${v > 1 ? 's' : ''}`;

    function intro() {
      app.innerHTML = `<div class="er-card"><span class="er-badge">${opts.badge}</span><h2 class="er-titre">${opts.titre}</h2>${opts.intro || ''}
        <div class="cle" style="margin:14px 0"><p><b class="cle-titre">Barème</b> · ${opts.nombre || 10} questions, notées sur 20 :</p>
          <ul class="er-liste"><li><b>2 points</b> si tout est juste du premier coup ;</li><li><b>1 point</b> si tu y arrives après au moins une erreur ;</li><li><b>0 point</b> si tu affiches la réponse.</li></ul></div>
        <button type="button" class="btn-primary" data-a="go">Commencer →</button></div>`;
      app.querySelector('[data-a="go"]').onclick = demarrer;
      window.scrollTo(0, 0);
    }
    function demarrer() { qs = SOM.sansDoublon(opts.questions); idx = 0; score = 0; recap = []; afficher(); }

    function afficher() {
      if (idx >= qs.length) return fin();
      const q = qs[idx];
      window.PT.questionEnCours = q;          // question en cours (utile pour vérifier l'application)
      app.innerHTML = `<div class="er-card ph-tete"><div class="pt-tete"><span class="er-badge">${opts.badge}</span><h2 class="er-titre">${opts.titre}</h2>
            <p class="er-meta">Question ${idx + 1}/${qs.length} · Score : <b data-a="score">${pts(score)}</b></p></div>
          <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(idx / qs.length * 100)}%"></div></div></div>
        <div class="er-card ph-question">${q.theme ? `<p class="er-q-nom">${q.theme}</p>` : ''}${q.consigne ? `<div class="er-consigne">${q.consigne}</div>` : ''}${q.enonce ? `<div class="ph-enonce">${q.enonce}</div>` : ''}
          <div data-a="parties"></div><div data-a="retour"></div><div class="er-actions" data-a="suite"></div></div>`;
      window.scrollTo(0, 0);
      // évite qu'un double appui sur « Question suivante » réponde à la nouvelle question
      app.style.pointerEvents = 'none';
      setTimeout(() => { app.style.pointerEvents = ''; }, 350);
      questionMethodes(app.querySelector('[data-a="parties"]'), q, {
        fin(p) {
          score += p; recap.push({ n: idx + 1, p });
          app.querySelector('[data-a="score"]').textContent = pts(score);
          const titre = p === 2 ? 'Bravo, juste du premier coup !' : p === 1 ? 'C\'est juste, après au moins une erreur.' : 'La réponse a été affichée.';
          app.querySelector('[data-a="retour"]').innerHTML = `<div class="${p ? 'callout-success' : 'callout'} er-retour ph-bilan"><p><b class="${p ? 'er-ok' : ''}">${titre}</b> +${pts(p)}</p>${q.bilan ? `<p>${q.bilan}</p>` : ''}</div>`;
          const s = app.querySelector('[data-a="suite"]'), der = idx === qs.length - 1;
          s.innerHTML = `<button type="button" class="btn-primary" disabled>${der ? 'Voir mon score →' : 'Question suivante →'}</button>`;
          const b = s.querySelector('button');
          setTimeout(() => { b.disabled = false; }, 450);
          b.onclick = () => { idx++; afficher(); };
          defiler(s);
        },
      });
    }

    function fin() {
      const max = qs.length * 2, note = Math.round(score / max * 20 * 2) / 2, pct = Math.round(score / max * 100);
      SOM.marquer({ note });
      const msg = score === max ? 'Tout est juste : bravo !' : pct >= 70 ? 'Très bien ! Encore un peu d\'entraînement pour le sans-faute.'
        : pct >= 50 ? 'Pas mal ! Recommence pour progresser : les questions changent à chaque fois.' : 'Continue à t\'entraîner : revois le cours, puis recommence.';
      app.innerHTML = `<div class="er-card er-fin"><span class="er-badge">${opts.badge}</span><h2 class="er-titre">Série terminée !</h2>
        ${score === max ? '<p class="er-trophee">🏆 Sans-faute !</p>' : ''}
        <div class="er-score">${COURS.fmt(note)} / 20</div><p class="er-score-pct">${pct} %</p><p class="er-contexte">${msg}</p>
        <div class="er-recap">${recap.map(r => `<div class="${r.p === 2 ? 'ok' : r.p === 1 ? 'moyen' : 'ko'}">Q${r.n}<b>${r.p}/2</b></div>`).join('')}</div>
        <div class="er-actions" style="justify-content:center"><button type="button" class="btn-secondary" data-a="re">↺ Recommencer avec d'autres questions</button>
        ${opts.revoir ? `<a class="btn-secondary" style="text-decoration:none" href="${opts.revoir.href}">${opts.revoir.label}</a>` : ''}
        ${opts.suite ? `<a class="btn-primary" style="text-decoration:none" href="${opts.suite.href}">${opts.suite.label}</a>` : ''}</div></div>`;
      app.querySelector('[data-a="re"]').onclick = demarrer;
      window.scrollTo(0, 0);
      if (score === max) confettis();
    }
    intro();
  }

  /* ---------- Confettis (sans-faute) ---------- */
  function confettis() {
    const col = ['#5a3fc4', '#16a34a', '#e8890c', '#d61f69', '#2952c8'];
    for (let i = 0; i < 70; i++) {
      const e = document.createElement('div');
      e.className = 'er-confetti';
      e.style.left = (Math.random() * 100) + 'vw';
      e.style.background = col[i % col.length];
      e.style.animationDuration = (2.2 + Math.random() * 1.6) + 's';
      e.style.animationDelay = (Math.random() * 0.8) + 's';
      document.body.appendChild(e);
      setTimeout(() => e.remove(), 4800);
    }
  }


  Object.assign(window.PT, { serie, question, partieTri, melanger, hasard, defiler });
})();
