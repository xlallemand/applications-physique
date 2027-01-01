/* ============================================================
   Programme de révision : page de l'élève
   (contenu des séances : plan.js)

   - La séance du jour s'affiche selon la date de l'appareil.
   - Une étape ouvre la page de l'application dans un cadre (iframe) de cette page : même site,
     donc la fin d'un cours (SOM.marquer({ fait })) et la note d'une série (SOM.marquer({ note }))
     sont relevées ici, sans rien changer dans les applications.
   - Le compte rendu du jour est écrit automatiquement ; un bouton l'ouvre dans WhatsApp.
     Numéro du destinataire : ancre du lien (#t=33612345678, préparé par envoi.html), jamais
     écrit dans le dépôt. Sans numéro, WhatsApp demande à qui envoyer le message.

   Données : localStorage « programme-revision »
     { v: 1, tel, jours: { 'AAAA-MM-JJ': {          jour où le travail a été fait
         t:    { cle: secondes },                    temps de travail par page
         r:    [{ c: cle, h: ms, note, err, n }],    résultats (note sur 20 ; err : questions avec erreur)
         q:    { cle: [numéro, total] },             série commencée, pas finie
         noms: { cle: titre },                       pages hors programme
         mot, envoi } } }
     cle = <application>/<page>, ex. 'titrages-1re/module_1_questions'
   ============================================================ */
(function () {
  'use strict';

  const CLE = 'programme-revision', NB = '\u00a0';
  const SEANCES = window.PLAN.seances, DUREE = window.PLAN.duree;
  const accueil = document.getElementById('accueil'), vue = document.getElementById('vue');
  const TYPES = { cours: 'Cours', serie: 'Série de questions', fiche: 'Fiche à relire' };

  /* ---------- outils ---------- */
  const ech = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = v => String(v).replace('.', ',');
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const auj = () => iso(new Date());
  const dateDe = s => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j); };
  const jourLong = s => dateDe(s).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(' 1 ', ' 1er ');
  const jourCourt = s => dateDe(s).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
  const maj = s => s[0].toUpperCase() + s.slice(1);
  const min = s => (s < 60 ? `moins d'1${NB}min` : `${Math.round(s / 60)}${NB}min`);
  const pl = (n, mot) => `${n}${NB}${mot}${n > 1 ? 's' : ''}`;
  const cle = e => `${e.app}/${e.page}`;

  /* ---------- données ---------- */
  let D, enAttente = false;                       // enAttente : secondes de travail pas encore écrites
  function lire() {
    let x = null;
    try { x = JSON.parse(localStorage.getItem(CLE)); } catch (e) { /* stockage indisponible */ }
    if (x && typeof x === 'object' && x.jours) D = x;
    else if (!D) D = { v: 1, jours: {} };
  }
  lire();
  const sauver = () => { enAttente = false; try { localStorage.setItem(CLE, JSON.stringify(D)); } catch (e) { /* stockage indisponible */ } };
  // journal du jour (créé au premier travail)
  const journal = () => (D.jours[auj()] = D.jours[auj()] || { t: {}, r: [], q: {}, noms: {}, mot: '' });
  const jour = d => D.jours[d] || { t: {}, r: [], q: {}, noms: {}, mot: '' };
  // numéro du destinataire donné par le lien reçu
  const tel = (/[#&]t=(\d{8,15})(?!\d)/.exec(location.hash) || [])[1];
  if (tel) { D.tel = tel; sauver(); }

  const resultats = (c, d) => (d ? jour(d).r : Object.keys(D.jours).sort().reduce((l, x) => l.concat(D.jours[x].r), [])).filter(r => r.c === c);
  const faite = e => resultats(cle(e)).length > 0;
  const meilleure = e => resultats(cle(e)).reduce((m, r) => (r.note != null && (m == null || r.note > m) ? r.note : m), null);
  const socle = s => (s.etapes || []).filter(e => !e.bonus);
  const reste = s => socle(s).filter(e => !faite(e));
  const total = d => Object.values(jour(d).t).reduce((a, b) => a + b, 0);
  const actif = d => jour(d).r.length > 0 || total(d) >= 20;

  // séance affichée à l'ouverture : celle du jour ; après la fin du programme, la première inachevée
  function parDefaut() {
    const a = auj(), s = SEANCES.find(x => x.date === a);
    if (s) return s;
    if (a < SEANCES[0].date) return SEANCES[0];
    return SEANCES.find(x => !x.repos && reste(x).length) || SEANCES[SEANCES.length - 1];
  }
  let vueSeance = parDefaut(), jourAffiche = auj();

  /* ============================================================
     COMPTE RENDU (texte WhatsApp : *gras*)
     ============================================================ */
  function ligne(e, d) {
    const c = cle(e), r = resultats(c, d), t = jour(d).t[c] || 0, q = jour(d).q[c];
    const nom = `${e.titre} (${{ cours: 'cours', serie: 'série', fiche: 'fiche' }[e.type]})`, duree = t ? ` · ${min(t)}` : '';
    if (r.length) {
      const notes = r.filter(x => x.note != null), der = notes[notes.length - 1];
      let l = `✅ ${nom}${notes.length ? `${NB}: ${notes.map(x => `*${fmt(x.note)}/20*`).join(' puis ')}` : ''}${duree}`;
      if (der && der.err && der.err.length) l += `\n     Erreurs${NB}: ${der.err.join(', ')}`;
      return l;
    }
    if (faite(e)) return `✅ ${nom}${NB}: fait un autre jour`;
    if (q) return `⏳ ${nom}${NB}: arrêt à la question ${q[0]} sur ${q[1]}${duree}`;
    if (t >= 20) return `⏳ ${nom}${NB}: commencé${duree}`;
    return `⬜ ${nom}${NB}: pas fait`;
  }
  function compteRendu() {
    const d = auj(), J = jour(d), L = [`*Compte rendu · ${jourLong(d)}*`, `Temps de travail${NB}: ${min(total(d))}`];
    const vu = e => resultats(cle(e), d).length > 0 || (J.t[cle(e)] || 0) >= 20;
    const prog = new Set();
    SEANCES.forEach(s => {
      if (s.repos) return;
      s.etapes.forEach(e => prog.add(cle(e)));
      // séance du jour : toutes ses étapes ; autres séances : seulement ce qui a été travaillé aujourd'hui
      const E = s.etapes.filter(e => vu(e) || (s.date === d && !e.bonus));
      if (E.length) L.push('', `*${s.titre}*${s.date === d ? '' : ` (séance du ${jourCourt(s.date)})`}`, ...E.map(e => ligne(e, d)));
    });
    // pages ouvertes en plus du programme
    const plus = [...new Set(J.r.map(r => r.c).concat(Object.keys(J.t).filter(c => J.t[c] >= 60)))].filter(c => !prog.has(c) && !/\/(index|fiche_\w+)$/.test(c));
    if (plus.length) L.push('', '*En plus*', ...plus.map(c => {
      const n = J.r.filter(r => r.c === c && r.note != null).map(r => `*${fmt(r.note)}/20*`).join(' puis ');
      return `➕ ${J.noms[c] || c}${n ? `${NB}: ${n}` : ''}${J.t[c] ? ` · ${min(J.t[c])}` : ''}`;
    }));
    if (J.mot && J.mot.trim()) L.push('', `*Mon message*${NB}: ${J.mot.trim()}`);
    return L.join('\n');
  }
  const lienWA = () => `https://wa.me/${D.tel || ''}?text=${encodeURIComponent(compteRendu())}`;

  /* ============================================================
     PAGE DU JOUR
     ============================================================ */
  function boutonEtape(e, n, suivante, sous) {
    const f = faite(e), m = meilleure(e);
    return `<button type="button" class="pr-etape${f ? ' fait' : ''}${suivante ? ' suivante' : ''}" data-e="${cle(e)}">
      <span class="pr-num" aria-hidden="true">${f ? '✓' : n}</span>
      <span class="pr-et"><b>${e.titre}</b><small>${sous || `${TYPES[e.type]} · ${e.min} min`}</small></span>
      <span class="pr-note">${m != null ? `${fmt(m)}/20` : f ? '<span class="pr-petit">fait</span>' : '<span aria-hidden="true">›</span>'}</span></button>`;
  }
  // propositions quand la séance est finie avant la fin des 30 minutes : 3 au plus
  function enPlus(s) {
    const L = [];
    s.etapes.filter(e => e.type === 'serie' && faite(e) && meilleure(e) < 14).forEach(e => L.push([e, '↺', 'À refaire : les questions changent']));
    s.etapes.filter(e => e.bonus && !faite(e)).forEach(e => L.push([e, '+']));
    SEANCES.filter(x => !x.repos && x.date < auj() && x !== s).forEach(x => reste(x).forEach(e => L.push([e, '…', `À finir · séance du ${jourCourt(x.date)} · ${e.min} min`])));
    return L.slice(0, 3);
  }
  function rendre() {
    const s = vueSeance, a = auj(), t = total(a), dujour = s === parDefaut();
    document.documentElement.dataset.matiere = s.matiere || 'physique';
    let h = dujour ? '' : '<button type="button" class="btn-small pr-retour" data-a="auj">← Séance du jour</button>';
    h += `<p class="pr-jour">${s.date === a ? 'Aujourd\'hui · ' : ''}${maj(jourLong(s.date))}</p><h1>${s.titre}</h1>`;
    if (s.repos) h += '<p class="pr-but">Bonne année ! On reprend demain.</p>';
    else {
      const S = socle(s), R = reste(s), n = S.length - R.length, suiv = R[0];
      h += `<p class="pr-but">${s.but}</p>
        <div class="pr-av"><div class="progress-bar" aria-hidden="true"><div class="progress-fill" style="width:${n / S.length * 100}%"></div></div>${n}/${pl(S.length, 'étape')}</div>
        <div class="pr-etapes">${S.map((e, i) => boutonEtape(e, i + 1, e === suiv)).join('')}</div>`;
      if (suiv) h += `<button type="button" class="btn-primary pr-go" data-e="${cle(suiv)}">${n || jour(a).t[cle(suiv)] ? `Continuer : étape ${S.indexOf(suiv) + 1}` : 'Commencer'} →</button>`;
      if (t >= DUREE * 60) h += `<p class="pr-info"><b>${min(t)} de travail aujourd'hui : bravo !</b> Tu peux t'arrêter là${suiv ? ', tu finiras une prochaine fois' : ''}.</p>`;
      else if (!suiv) {
        const P = enPlus(s);
        h += `<p class="pr-info"><b>Séance terminée, bravo !</b>${actif(a) ? ' Tu peux envoyer ton compte rendu.' : ''}</p>`;
        if (P.length) h += `<h2>S'il te reste du temps</h2><div class="pr-etapes">${P.map(([e, ic, sous]) => boutonEtape(e, ic, false, sous)).join('')}</div>`;
      }
    }
    // compte rendu : toujours celui du travail fait aujourd'hui
    const J = jour(a), pret = !!(actif(a) && (t >= DUREE * 60 || (parDefaut().etapes && !reste(parDefaut()).length)));
    if (actif(a)) {
      h += `<section class="pr-cr${pret ? ' pret' : ''}" id="cr"><h2>Mon compte rendu du jour</h2>
        <p>Il est déjà écrit : ce que tu as fait, tes notes et le temps passé.</p>
        <label for="mot">Un point qui te bloque, une question ? (facultatif)</label>
        <textarea id="mot" rows="2">${ech(J.mot || '')}</textarea>
        <a class="pr-wa" data-a="wa" href="${ech(lienWA())}">Envoyer sur WhatsApp</a>
        <p class="pr-petit" data-a="etat">${J.envoi ? `Ouvert dans WhatsApp à ${heure(J.envoi)}. Tu peux le renvoyer si tu as travaillé depuis.` : 'WhatsApp s\'ouvre avec le message prêt : appuie sur la flèche d\'envoi.'}</p>
        <details><summary>Voir le message</summary><pre data-a="texte">${ech(compteRendu())}</pre><button type="button" class="btn-small" data-a="copier">Copier le message</button></details></section>`;
    } else if (!s.repos) {
      h += '<p class="pr-petit" style="margin-top:18px">Pendant la séance, ton compte rendu s\'écrit tout seul : ce que tu as fait, tes notes et le temps passé. À la fin, un bouton l\'envoie sur WhatsApp.</p>';
    }
    // toutes les séances
    h += `<h2>Toutes les séances</h2><div class="pr-plan">${SEANCES.map((x, i) => {
      const j = `<span class="pr-ligne-j">${maj(jourCourt(x.date))}</span><span class="pr-ligne-t">${x.titre}</span>`;
      if (x.repos) return `<div class="pr-ligne repos">${j}</div>`;
      const S = socle(x), n = S.length - reste(x).length;
      return `<button type="button" class="pr-ligne${x === s ? ' ici' : ''}" data-s="${i}">${j}<span class="pr-ligne-n${n === S.length ? ' fait' : ''}">${n === S.length ? '✓' : n ? `${n}/${S.length}` : ''}</span></button>`;
    }).join('')}</div>`;
    accueil.innerHTML = h;
  }
  const heure = ms => new Date(ms).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  function majMessage() {
    const a = accueil.querySelector('[data-a="wa"]'), p = accueil.querySelector('[data-a="texte"]');
    if (a) a.href = lienWA();
    if (p) p.textContent = compteRendu();
  }

  accueil.addEventListener('click', ev => {
    const b = ev.target.closest('[data-e], [data-s], [data-a]');
    if (!b) return;
    if (b.dataset.e) ouvrir(b.dataset.e);
    else if (b.dataset.s) { vueSeance = SEANCES[+b.dataset.s]; rendre(); scrollTo(0, 0); }
    else if (b.dataset.a === 'auj') { vueSeance = parDefaut(); rendre(); scrollTo(0, 0); }
    else if (b.dataset.a === 'wa') {
      majMessage();
      journal().envoi = Date.now(); sauver();
      accueil.querySelector('[data-a="etat"]').textContent = `Ouvert dans WhatsApp à ${heure(Date.now())}. N'oublie pas d'appuyer sur la flèche d'envoi.`;
    } else if (b.dataset.a === 'copier') copier(b);
  });
  accueil.addEventListener('input', ev => { if (ev.target.id === 'mot') { journal().mot = ev.target.value; sauver(); majMessage(); } });
  function copier(b) {
    const ok = () => { b.textContent = 'Message copié ✓'; };
    // secours : ancienne méthode de copie, sans autorisation du navigateur
    const secours = () => {
      const z = document.createElement('textarea');
      z.value = compteRendu(); z.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(z); z.select();
      try { if (document.execCommand('copy')) ok(); } catch (e) { /* copie impossible : le message reste affiché */ }
      z.remove();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(compteRendu()).then(ok, secours); else secours();
  }

  /* ============================================================
     ÉTAPE OUVERTE : l'application dans un cadre
     ============================================================ */
  let V = null;               // { e, s, cadre, win, themes, dernier } étape ouverte
  const trouver = c => { for (const s of SEANCES) for (const e of s.etapes || []) if (cle(e) === c) return { s, e }; return null; };
  const $ = a => vue.querySelector(`[data-v="${a}"]`);
  // nouveau cadre à chaque fois : le changement d'adresse d'un cadre existant compterait dans l'historique
  function cadre(src, titre) {
    const f = document.createElement('iframe');
    f.src = '/physique-chimie/applications/' + src; f.title = titre; f.allow = 'fullscreen; clipboard-write';
    return f;
  }

  function ouvrir(c) {
    const { s, e } = trouver(c);
    accueil.dataset.y = scrollY;
    accueil.hidden = true; vue.hidden = false;
    if (V && V.e === e) {                          // étape déjà ouverte, pas finie : reprise où elle en était
      V.dernier = Date.now(); history.pushState({ vue: 1 }, ''); return;
    }
    V = { e, s, themes: [], dernier: Date.now() };
    vue.innerHTML = `<div class="pr-bandeau" data-v="bandeau"></div>
      <div class="pr-cadre" data-v="cadre"></div><div class="pr-bas" data-v="bas" hidden></div>`;
    bandeau();
    charger();
    history.pushState({ vue: 1 }, '');
    if (e.type === 'fiche') barre('<b>Relis la méthode</b>, puis passe aux questions.', [['relu', 'C\'est relu ✓']], true);
  }
  function bandeau() {
    const S = socle(V.s), i = S.indexOf(V.e);
    $('bandeau').innerHTML = `<button type="button" data-b="fermer">← Programme</button>
      <span>${i >= 0 ? `Étape ${i + 1}/${S.length} · ` : ''}${V.e.titre}</span>${V.e.fiche ? '<button type="button" data-b="fiche">Fiche</button>' : ''}`;
  }
  function charger() {
    const z = $('cadre');
    z.innerHTML = '';
    V.themes = []; V.win = null; V.charge = 0;
    V.cadre = cadre(`${V.e.app}/modules/${V.e.page}.html`, V.e.titre);
    V.cadre.addEventListener('load', () => { if (V) { V.charge = Date.now(); tic(); } });
    z.appendChild(V.cadre);
  }
  function fermer() {
    if (vue.hidden) return;
    fermerFiche();
    vue.hidden = true; accueil.hidden = false;
    if (V && V.fini) { V = null; vue.innerHTML = ''; }   // étape finie : on repartira de zéro ; sinon elle reste en place
    ecrire(); rendre();
    scrollTo(0, +accueil.dataset.y || 0);
    if (history.state && history.state.vue) history.replaceState(null, '');
  }
  function fermerFiche() { const f = vue.querySelector('.pr-aide'); if (f) f.remove(); }
  function ouvrirFiche() {
    if (vue.querySelector('.pr-aide')) return;
    const d = document.createElement('div');
    d.className = 'pr-aide';
    d.innerHTML = '<div class="pr-bandeau"><span>Fiche récapitulative</span><button type="button" data-b="fermer-fiche">✕ Fermer</button></div><div class="pr-cadre"></div>';
    d.lastChild.appendChild(cadre(V.e.fiche, 'Fiche récapitulative'));
    vue.appendChild(d);
    d.querySelector('button').focus();
  }
  // retour du téléphone : ferme la fiche, puis l'étape
  addEventListener('popstate', () => {
    if (vue.hidden) return;
    if (vue.querySelector('.pr-aide')) { fermerFiche(); history.pushState({ vue: 1 }, ''); } else fermer();
  });

  // barre du bas : texte et boutons [[action, libellé], …], le dernier est le bouton principal
  function barre(texte, boutons, neutre) {
    const b = $('bas');
    b.hidden = false; b.classList.toggle('neutre', !!neutre);
    b.innerHTML = `<p>${texte}</p><div class="pr-bas-b">${boutons.map(([a, t], i) => `<button type="button" class="${i === boutons.length - 1 ? 'btn-primary' : 'btn-secondary'}" data-b="${a}">${t}</button>`).join('')}</div>`;
  }
  const apres = () => { const R = reste(V.s); return R.find(x => x !== V.e) || null; };
  const boutonSuite = () => (apres() ? ['suite', 'Étape suivante →'] : ['fermer', 'Terminer →']);
  function etapeFinie(r) {
    V.fini = true;
    if (r.note == null) return barre(`<b>${V.e.type === 'fiche' ? 'Fiche relue' : 'Cours terminé'} ✓</b>${V.e.type === 'cours' ? ' Lis bien « À retenir » avant de continuer.' : ''}`, [boutonSuite()]);
    const txt = r.note >= 14 ? 'Très bien !' : 'Série finie, c\'est le plus important. S\'il te reste du temps, refais-la : les questions changent.';
    barre(`<b>${fmt(r.note)}/20 ✓</b> ${txt}`, [['refaire', '↺ Refaire'], boutonSuite()]);
  }
  vue.addEventListener('click', ev => {
    const b = ev.target.closest('[data-b]');
    if (!b) return;
    const a = b.dataset.b;
    if (a === 'fermer') fermer();
    else if (a === 'fiche') ouvrirFiche();
    else if (a === 'fermer-fiche') fermerFiche();
    else if (a === 'relu') { noter(cle(V.e), {}); suite(); }
    else if (a === 'suite') suite();
    else if (a === 'refaire') { V.fini = false; $('bas').hidden = true; charger(); }
    else if (a === 'recharger') charger();
  });
  function suite() {
    const e = apres();
    if (!e) return fermer();
    V = null;
    vue.hidden = true;
    if (history.state && history.state.vue) history.replaceState(null, '');
    ouvrir(cle(e));
  }

  /* ---------- ce qui se passe dans le cadre ---------- */
  function noter(c, info) {
    const J = journal(), r = { c, h: Date.now() };
    if (info.note != null) { r.note = info.note; if (info.err) r.err = info.err; }
    else if (J.r.some(x => x.c === c)) return null;            // cours ou fiche : une fois par jour suffit
    J.r.push(r); delete J.q[c]; sauver();
    return r;
  }
  // page affichée dans le cadre : <application>/<page>
  function pageDe(win) {
    const p = win.location.pathname.split('/').map(decodeURIComponent), f = (p.pop() || 'index.html').replace(/\.html$/, '');
    let d = p.pop(); if (d === 'modules') d = p.pop();
    return `${d}/${f}`;
  }
  // relève la fin des cours et les notes : SOM.marquer de la page est complétée, pas remplacée
  function brancher(win) {
    win.__programme = true;
    const c = pageDe(win), SOM = win.SOM, origine = SOM.marquer, doc = win.document;
    journal().noms[c] = (doc.title || c).split(' — ')[0];
    SOM.marquer = function (info) {
      const x = origine.apply(this, arguments);
      const themes = V ? V.themes.slice() : [];
      // le bilan de la série (points par question) est écrit juste après l'enregistrement de la note
      setTimeout(() => {
        const i = Object.assign({}, info);
        if (i.note != null) i.err = [...new Set([...doc.querySelectorAll('.er-recap > div')]
          .map((q, k) => [parseInt((q.querySelector('b') || {}).textContent, 10), themes[k + 1] || `question ${k + 1}`])
          .filter(q => q[0] < 2).map(q => `${q[1]} (${q[0]}/2)`))];
        const r = noter(c, i);
        if (V && V.win === win && c === cle(V.e) && (i.note != null || !V.fini)) etapeFinie(r || {});
      }, 80);
      return x;
    };
    ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'].forEach(t => win.addEventListener(t, () => { if (V) V.dernier = Date.now(); }, { capture: true, passive: true }));
  }
  // toutes les secondes : page branchée si besoin, question en cours, temps de travail
  let nTic = 0;
  function tic(compter) {
    if (auj() !== jourAffiche) { jourAffiche = auj(); if (vue.hidden) { vueSeance = parDefaut(); rendre(); } }
    if (!V || vue.hidden) return;
    let win = null;
    try { win = V.cadre.contentWindow; if (win.document.readyState === 'loading' || win.location.href === 'about:blank') return; } catch (e) { win = null; }
    if (!win) return sansAcces();
    if (!win.SOM) { if (V.charge && Date.now() - V.charge > 1500) absente(); return; }
    if (!win.__programme) { brancher(win); V.win = win; V.themes = []; }
    const c = pageDe(win), J = journal(), doc = win.document;
    // l'élève est passé tout seul (lien de l'application) à une autre étape du programme : le bandeau suit
    const autre = c !== cle(V.e) && trouver(c);
    if (autre && autre.e.type !== 'fiche') { V.e = autre.e; V.s = autre.s; V.fini = false; $('bas').hidden = true; bandeau(); }
    const m = /Question\s+(\d+)\s*\/\s*(\d+)/.exec((doc.querySelector('.er-meta') || {}).textContent || '');
    if (m) {
      // thème de la question, sans le bouton d'aide que certaines séries placent à côté
      const nom = doc.querySelector('.er-q-nom'), t = nom && nom.cloneNode(true);
      if (t) t.querySelectorAll('button').forEach(b => b.remove());
      V.themes[+m[1]] = t ? t.textContent.replace(/\s+/g, ' ').trim() : '';
      if (!J.r.some(r => r.c === c)) J.q[c] = [+m[1], +m[2]];
    }
    // temps compté si la page est visible et utilisée depuis moins de 3 minutes
    if (compter && document.visibilityState === 'visible' && Date.now() - V.dernier < 180000) {
      J.t[c] = (J.t[c] || 0) + 1;
      enAttente = true;
      if (++nTic % 5 === 0) sauver();
    }
  }
  setInterval(() => tic(true), 1000);
  ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => { if (V) V.dernier = Date.now(); }));
  // le lien reçu ouvre un nouvel onglet à chaque fois : un ancien onglet ne doit jamais écraser le travail fait
  // dans un autre. Il n'écrit que ce qu'il a compté, et relit les données quand il redevient visible.
  const ecrire = () => { if (enAttente) sauver(); };
  const reprendre = () => { ecrire(); lire(); if (vue.hidden) rendre(); };
  addEventListener('pagehide', ecrire);
  addEventListener('storage', e => { if (e.key === CLE) reprendre(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') return ecrire(); if (V) V.dernier = Date.now(); reprendre(); });

  // page absente du site, ou pas de connexion
  function absente() {
    if (vue.querySelector('.pr-absent')) return;
    const d = document.createElement('div');
    d.className = 'pr-absent';
    d.innerHTML = '<p><b>Cette page ne s\'ouvre pas pour l\'instant.</b></p><p>Vérifie ta connexion, puis réessaie. Sinon, passe à la suite : tu y reviendras plus tard.</p><button type="button" class="btn-primary" data-b="recharger">Réessayer</button><button type="button" class="btn-secondary" data-b="fermer">Revenir au programme</button>';
    $('cadre').appendChild(d);
  }
  // cadre illisible : sur le site, la page n'a pas pu se charger ; fichier ouvert depuis l'ordinateur (file://),
  // le navigateur interdit la lecture : l'étape se valide à la main
  function sansAcces() {
    if (location.protocol !== 'file:') { if (V.charge) absente(); return; }
    if (V.e.type !== 'fiche' && $('bas').hidden) barre('Appuie ici quand l\'étape est finie.', [['relu', 'C\'est fait ✓']], true);
  }

  rendre();
})();
