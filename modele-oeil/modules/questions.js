/* ============================================================
   Module 2 : « Questions » (série de 6 questions notée sur 20)
   (application « Modèle de l'œil », page module_2_questions)

   MO.questionsVision() → 6 questions, dans l'ordre du simulateur :
     1. place de l'image (œil myope ou hypermétrope) ; 2. reconnaître le défaut sur
     un schéma (l'autre défaut) ; 3. type de verre ; 4. objet qui se rapproche ;
     5. distance focale quand l'œil accommode ; 6. presbytie.
     q = { theme, q (texte), figure (SVG), options [{ t, ok, d (diagnostic) }], solution }
   MO.serie(app)          déroule la série : 2 points du premier coup, 1 point après une
                          erreur, 0 si la réponse est affichée ; note sur 20 (SOM.marquer)
   MO.schemaOeil(place)   œil réduit au repos, objet à l'infini : image 'avant'
                          ou 'arriere' de la rétine
   ============================================================ */
(function () {
  'use strict';

  const hasard = t => t[Math.floor(Math.random() * t.length)];

  /* ---------- Schéma : œil réduit qui reçoit un faisceau parallèle ---------- */
  function schemaOeil(place) {
    const xL = 150, xR = 290, y = 80, h = 26;                       // lentille, rétine, axe, demi-faisceau
    const xI = place === 'avant' ? 240 : 335;  // point image A′
    const yR = h * (1 - (xR - xL) / (xI - xL));                     // hauteur du rayon du haut sur la rétine (comptée vers le haut)
    const rayon = s => `<polyline points="20,${y - s * h} ${xL},${y - s * h} ${xR},${y - s * yR}" class="mo-q-rayon"/>`
      + (place === 'arriere' ? `<line x1="${xR}" y1="${y - s * yR}" x2="${xI}" y2="${y}" class="mo-q-rayon mo-q-pointille"/>` : '');
    return `<svg class="mo-q-schema" viewBox="0 0 370 168" role="img" aria-label="Œil réduit au repos qui reçoit des rayons parallèles : ils se croisent ${place === 'avant' ? 'avant' : 'après'} la rétine">
      <path d="M${xL} ${y - 50}C${xL + 40} ${y - 72} ${xR} ${y - 66} ${xR} ${y}S${xL + 40} ${y + 72} ${xL} ${y + 50}" class="mo-q-oeil"/>
      <line x1="14" y1="${y}" x2="356" y2="${y}" class="mo-q-axe"/>
      ${rayon(1)}${rayon(-1)}
      <path d="M${xL} ${y - 50}Q${xL + 17} ${y} ${xL} ${y + 50}Q${xL - 17} ${y} ${xL} ${y - 50}Z" class="mo-q-lentille"/>
      <path d="M${xR - 9} ${y - 34}Q${xR + 9} ${y} ${xR - 9} ${y + 34}" class="mo-q-retine"/>
      <circle cx="${xI}" cy="${y}" r="4.5" class="mo-q-point"/>
      <text x="${xI}" y="${y - 12}" class="mo-q-nom" text-anchor="middle">A′</text>
      <text x="${xL}" y="160" class="mo-q-txt" text-anchor="middle">cristallin</text>
      <text x="${xR}" y="160" class="mo-q-txt" text-anchor="middle">rétine</text>
      <text x="14" y="${y - h - 12}" class="mo-q-txt">objet à l'infini</text></svg>`;
  }

  /* ---------- Les 6 questions ---------- */
  function questionsVision() {
    const myope = Math.random() < 0.5;                 // défaut de la question 1 ; l'autre à la question 2
    const verre = Math.random() < 0.5;                 // question 3 : œil myope ou hypermétrope
    const place = m => ({
      theme: 'Où se forme l\'image ?',
      q: `Un œil <b>${m ? 'myope' : 'hypermétrope'}</b>, au repos, regarde un objet très éloigné. Où se forme l'image ?`,
      options: [
        { t: 'En avant de la rétine', ok: m, d: 'C\'est le cas de l\'œil myope, trop long. L\'œil hypermétrope est trop court : la rétine est trop près du cristallin.' },
        { t: 'Sur la rétine', d: `C'est le cas de l'œil normal : il voit net au loin sans accommoder. ${m ? 'L\'œil myope voit flou au loin.' : 'L\'œil hypermétrope au repos voit flou au loin.'}` },
        { t: 'En arrière de la rétine', ok: !m, d: 'C\'est le cas de l\'œil hypermétrope, trop court. L\'œil myope est trop long : la rétine est trop loin du cristallin.' },
      ],
      solution: m ? 'L\'œil myope est trop long : les rayons se croisent <b>en avant</b> de la rétine, l\'image reçue est floue.'
        : 'L\'œil hypermétrope est trop court : les rayons atteignent la rétine avant de se croiser. L\'image se formerait <b>en arrière</b> de la rétine.',
    });
    const schema = m => ({
      theme: 'Reconnaître un défaut',
      q: 'Cet œil est au repos et l\'objet est à l\'infini. De quel œil s\'agit-il ?',
      figure: schemaOeil(m ? 'avant' : 'arriere'),
      options: [
        { t: 'Un œil normal', d: 'Pour un œil normal au repos, les rayons se croisent exactement sur la rétine. Regarde où est A′.' },
        { t: 'Un œil myope', ok: m, d: 'Pour un œil myope, l\'image A′ est en avant de la rétine. Ici, A′ est après la rétine.' },
        { t: 'Un œil hypermétrope', ok: !m, d: 'Pour un œil hypermétrope, l\'image A′ est en arrière de la rétine. Ici, A′ est avant la rétine.' },
      ],
      solution: m ? 'A′ est en avant de la rétine : c\'est un œil <b>myope</b>.' : 'A′ est en arrière de la rétine : c\'est un œil <b>hypermétrope</b>.',
    });
    const verres = m => ({
      theme: 'Choisir un verre',
      q: `Quels verres corrigent un œil <b>${m ? 'myope' : 'hypermétrope'}</b> ?`,
      options: [
        { t: 'Des verres convergents', ok: !m, d: 'L\'œil myope fait déjà converger les rayons trop tôt : un verre convergent avancerait encore l\'image.' },
        { t: 'Des verres divergents', ok: m, d: 'L\'œil hypermétrope ne fait pas assez converger les rayons : un verre divergent reculerait encore l\'image.' },
        { t: 'Des verres plans, sans effet sur les rayons', d: `Il faut déplacer l'image jusqu'à la rétine : le verre doit dévier les rayons.` },
      ],
      solution: m ? 'L\'image se forme en avant de la rétine : un verre <b>divergent</b> la recule jusqu\'à la rétine.'
        : 'L\'image se forme en arrière de la rétine : un verre <b>convergent</b> l\'avance jusqu\'à la rétine.',
    });
    const pres = {
      theme: 'Regarder de près',
      q: 'Un œil normal regarde au loin, au repos. L\'objet se rapproche à 25 cm et l\'œil <b>n\'accommode pas</b>. Que devient l\'image ?',
      options: [
        { t: 'Elle reste sur la rétine : l\'œil est normal', d: 'La position de l\'image dépend de celle de l\'objet. Essaie sur le simulateur : œil normal, cristallin au repos, objet à 25 cm.' },
        { t: 'Elle se formerait en arrière de la rétine', ok: true },
        { t: 'Elle se forme en avant de la rétine', d: 'C\'est l\'inverse : quand l\'objet se rapproche de la lentille, l\'image s\'en éloigne.' },
      ],
      solution: 'Quand l\'objet se rapproche, l\'image s\'éloigne du cristallin : elle se formerait <b>en arrière</b> de la rétine. Pour voir net, l\'œil doit accommoder.',
    };
    const focale = {
      theme: 'Accommoder',
      q: 'Que se passe-t-il quand l\'œil <b>accommode</b> pour voir net un objet proche ?',
      options: [
        { t: 'Le cristallin se bombe et la distance focale de l\'œil diminue', ok: true },
        { t: 'Le cristallin se bombe et la distance focale de l\'œil augmente', d: 'Le cristallin se bombe, c\'est vrai. Mais une lentille plus bombée fait converger les rayons plus près d\'elle.' },
        { t: 'La rétine recule jusqu\'à l\'image', d: 'La distance entre le cristallin et la rétine ne change pas : c\'est le cristallin qui se déforme.' },
        { t: 'La pupille s\'agrandit', d: 'La pupille règle la quantité de lumière qui entre dans l\'œil, pas la position de l\'image.' },
      ],
      solution: 'Le cristallin se bombe, il fait davantage converger les rayons : la distance focale de l\'œil <b>diminue</b> et l\'image revient sur la rétine.',
    };
    const presbytie = hasard([{
      theme: 'La presbytie',
      q: 'À 60 ans, une personne dont l\'œil était normal voit net au loin, mais ne peut plus lire à 25 cm. Pourquoi ?',
      options: [
        { t: 'Son cristallin a durci : il n\'accommode presque plus', ok: true },
        { t: 'Son œil s\'est allongé : elle est devenue myope', d: 'Un œil myope voit flou au loin. Cette personne voit net au loin.' },
        { t: 'Sa rétine reçoit moins de lumière', d: 'Le problème est la position de l\'image : de près, elle se formerait en arrière de la rétine.' },
      ],
      solution: 'Avec l\'âge, le cristallin durcit et se bombe moins : l\'œil <b>accommode moins</b>, il ne voit plus net de près. C\'est la presbytie.',
    }, {
      theme: 'La presbytie',
      q: 'Une personne presbyte de 60 ans, à l\'œil normal, veut lire à 25 cm. Quelles lunettes lui faut-il ?',
      options: [
        { t: 'Des verres convergents', ok: true },
        { t: 'Des verres divergents', d: 'De près, l\'image se formerait en arrière de la rétine : un verre divergent la reculerait encore.' },
        { t: 'Aucun verre : il suffit d\'accommoder', d: 'À 60 ans, le cristallin a durci : l\'œil n\'accommode presque plus.' },
      ],
      solution: 'Son cristallin ne se bombe presque plus : un verre <b>convergent</b> ajoute la convergence qui manque pour voir de près.',
    }]);
    return [place(myope), schema(!myope), verres(verre), pres, focale, presbytie];
  }

  /* ---------- Déroulé de la série ---------- */
  function serie(app) {
    const TETE = '<span class="er-badge">MODULE 2 · QUESTIONS</span>', TITRE = 'Voir net : accommoder, corriger';
    const pts = v => `${v} pt${v > 1 ? 's' : ''}`;
    let qs = [], idx = 0, score = 0, recap = [];

    function intro() {
      app.innerHTML = `<div class="er-card">${TETE}<h2 class="er-titre">${TITRE}</h2>
        <p class="er-contexte">Où se forme l'image, quel verre choisir, comment l'œil accommode : vérifie ce que tu as compris avec le simulateur.</p>
        <div class="cle" style="margin:14px 0"><p><b class="cle-titre">Barème</b> · 6 questions, note ramenée sur 20 :</p>
          <ul class="er-liste"><li><b>2 points</b> si c'est juste du premier coup ;</li><li><b>1 point</b> si tu y arrives après au moins une erreur ;</li><li><b>0 point</b> si tu affiches la réponse.</li></ul></div>
        <button type="button" class="btn-primary" data-a="go">Commencer →</button></div>`;
      app.querySelector('[data-a="go"]').onclick = demarrer;
      window.scrollTo(0, 0);
    }
    function demarrer() { qs = questionsVision(); idx = 0; score = 0; recap = []; afficher(); }

    function afficher() {
      if (idx >= qs.length) { fin(); return; }
      const q = qs[idx];
      MO.questionEnCours = q;                          // utile pour vérifier l'application
      app.innerHTML = `<div class="er-card mo-q-tete">${TETE}<p class="er-meta">Question ${idx + 1} / ${qs.length} · Score : <b data-a="score">${pts(score)}</b></p>
          <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(idx / qs.length * 100)}%"></div></div></div>
        <div class="er-card"><p class="er-q-nom">${q.theme}</p>${q.figure || ''}<p class="mo-q-texte">${q.q}</p>
          <div class="mo-q-choix"></div><div data-a="retour" aria-live="polite"></div>
          <div class="er-actions" data-a="suite"><button type="button" class="btn-small" data-a="rep">Afficher la réponse</button></div></div>`;
      window.scrollTo(0, 0);
      const box = app.querySelector('.mo-q-choix'), retour = app.querySelector('[data-a="retour"]'), suite = app.querySelector('[data-a="suite"]');
      let erreurs = 0;
      const bs = MO.melanger(q.options).map(o => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn-secondary'; b.innerHTML = o.t;
        box.appendChild(b);
        b.onclick = () => {
          if (o.ok) { finir(erreurs ? 1 : 2); return; }
          erreurs++;
          b.classList.add('faux'); b.disabled = true;
          retour.innerHTML = `<div class="callout-danger er-retour"><p><b class="er-ko">Ce n'est pas ça.</b> ${o.d}</p></div>`;
          MO.defiler(retour);
        };
        return { b, o };
      });
      suite.querySelector('[data-a="rep"]').onclick = () => finir(0);
      // question terminée : bonne réponse en vert, explication, question suivante
      function finir(p) {
        bs.forEach(({ b, o }) => { b.disabled = true; if (o.ok) b.classList.add('juste'); });
        score += p; recap.push(p);
        app.querySelector('[data-a="score"]').textContent = pts(score);
        const titre = p === 2 ? 'Juste du premier coup !' : p === 1 ? 'C\'est juste.' : 'Réponse';
        retour.innerHTML = `<div class="${p ? 'callout-success' : 'callout'} er-retour"><p><b class="${p ? 'er-ok' : ''}">${titre}</b> (+${pts(p)})</p><p>${q.solution}</p></div>`;
        suite.innerHTML = `<button type="button" class="btn-primary" disabled>${idx === qs.length - 1 ? 'Voir mon score →' : 'Question suivante →'}</button>`;
        const b = suite.querySelector('button');
        setTimeout(() => { b.disabled = false; }, 450);     // évite un double appui
        b.onclick = () => { idx++; afficher(); };
        MO.defiler(suite);
      }
    }

    function fin() {
      const max = qs.length * 2, note = Math.round(score / max * 40) / 2;
      SOM.marquer({ note });
      const msg = score === max ? 'Tout est juste : bravo !' : note >= 10 ? 'Pas mal ! Reprends sur le simulateur les questions ratées, puis recommence.'
        : 'Refais les quatre essais du simulateur en regardant où se forme l\'image, puis recommence.';
      app.innerHTML = `<div class="er-card er-fin">${TETE}<h2 class="er-titre">Série terminée !</h2>
        <div class="er-score">${MO.fmt(note)} / 20</div><p class="er-contexte">${msg}</p>
        <div class="er-recap">${recap.map((p, i) => `<div class="${p === 2 ? 'ok' : p === 1 ? 'moyen' : 'ko'}">Q${i + 1}<b>${p} / 2</b></div>`).join('')}</div>
        <div class="er-actions" style="justify-content:center"><button type="button" class="btn-secondary" data-a="re">↺ Recommencer</button>
          <a class="btn-secondary" style="text-decoration:none" href="module_2_simulation.html">Revoir le simulateur</a>
          <a class="btn-primary" style="text-decoration:none" href="../index.html">Retour à l'accueil</a></div></div>`;
      app.querySelector('[data-a="re"]').onclick = demarrer;
      window.scrollTo(0, 0);
    }
    intro();
  }

  Object.assign(MO, { questionsVision, serie, schemaOeil });
})();
