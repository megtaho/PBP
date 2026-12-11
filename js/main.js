// Paris Black Pride
(() => {
  const root = document.documentElement;
  const header = document.getElementById('header');
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('menu');

  requestAnimationFrame(() => root.classList.add('is-loaded'));

  // Header : fond au scroll, masqué quand on descend, visible quand on remonte
  let lastY = window.scrollY;
  const alwaysSolid = document.body.dataset.header === 'solid';
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', alwaysSolid || y > 40);
    const menuOpen = menu && !menu.hidden;
    header.classList.toggle('hide', !menuOpen && y > 400 && y > lastY);
    lastY = y;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu mobile
  if (toggle && menu) {
    const en = document.documentElement.lang === 'en';
    const setMenu = (open) => {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? (en ? 'Close menu' : 'Fermer le menu') : (en ? 'Open menu' : 'Ouvrir le menu'));
      document.body.classList.toggle('menu-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) menu.querySelector('a').focus();
      else toggle.focus({ preventScroll: true });
    };
    // Garder le focus clavier dans le menu ouvert
    menu.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const items = [toggle, ...menu.querySelectorAll('a')];
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    });
    toggle.addEventListener('click', () => setMenu(menu.hidden));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  }

  // Images : affichées seulement si le fichier existe
  document.querySelectorAll('[data-img]').forEach((el) => {
    const img = new Image();
    img.onload = () => {
      // URL absolue : sinon le chemin serait résolu depuis css/style.css
      el.style.setProperty('--src', `url("${img.src}")`);
      el.classList.add('has-img');
    };
    img.src = el.dataset.img;
  });

  // Vidéo d'accueil : bouton pause, et pas de lecture auto si l'utilisateur limite les animations
  const video = document.querySelector('.hero-video');
  const vBtn = document.getElementById('videoToggle');
  if (video && vBtn) {
    const en = document.documentElement.lang === 'en';
    const label = () => {
      vBtn.textContent = video.paused ? (en ? 'Play video' : 'Lire la vidéo') : (en ? 'Pause video' : 'Mettre la vidéo en pause');
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { video.removeAttribute('autoplay'); video.pause(); }
    video.addEventListener('loadeddata', () => { vBtn.hidden = false; label(); });
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    vBtn.addEventListener('click', () => (video.paused ? video.play() : video.pause()));
  }

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Barre de progression de lecture
  const bar = document.createElement('div');
  bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  // Effet de profondeur (parallaxe) sur les grandes images
  const layers = calm ? [] : [...document.querySelectorAll('.hero-media, .hero-video, .march-img, .unity-img')];
  let ticking = false;
  const frame = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    layers.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const shift = (r.top + r.height / 2 - innerHeight / 2) * -0.12;
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.14)`;
    });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();

  // Apparitions en cascade dans les grilles
  document.querySelectorAll('.gallery, .polaroids, .actions, .claims, .values, .health-grid, .spaces, .three, .rows, .footer-nav').forEach((list) => {
    [...list.children].forEach((child, i) => {
      child.classList.add('reveal', 'stagger');
      child.style.setProperty('--i', list.matches('.gallery') ? i % 4 : list.matches('.polaroids') ? i % 6 : i);
    });
  });

  // Galeries : n'afficher que les premières photos, bouton « Voir toutes »
  document.querySelectorAll('.gallery[data-more], .polaroids[data-more]').forEach((gallery) => {
    if (!gallery.querySelector('.more')) return;
    gallery.classList.add('collapsed');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn gallery-toggle';
    btn.setAttribute('aria-controls', gallery.id);
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = `${gallery.dataset.more} (${gallery.children.length})`;
    btn.addEventListener('click', () => {
      const open = gallery.classList.toggle('collapsed') === false;
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? gallery.dataset.less : `${gallery.dataset.more} (${gallery.children.length})`;
      if (!open) gallery.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
    gallery.after(btn);
  });

  // Film de la soirée : toujours muet, lecture quand il est visible, bouton pause
  const film = document.querySelector('.film-video');
  if (film) {
    const en = document.documentElement.lang === 'en';
    const play = film.closest('.debate-film').querySelector('[data-film="play"]');
    film.muted = true;
    let userPaused = calm; // « réduire les animations » : pas de lecture automatique
    const sync = () => {
      play.classList.toggle('is-paused', film.paused);
      play.setAttribute('aria-label', film.paused ? (en ? 'Play' : 'Lire la vidéo') : (en ? 'Pause' : 'Mettre en pause'));
    };
    film.addEventListener('play', sync);
    film.addEventListener('pause', sync);
    play.addEventListener('click', () => {
      if (film.paused) { userPaused = false; film.play(); } else { userPaused = true; film.pause(); }
    });
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !userPaused) film.play().catch(() => {});
      else if (!entry.isIntersecting && !film.paused) film.pause();
    }, { threshold: 0.4 }).observe(film);
    sync();
  }

  // Visionneuse plein écran pour la galerie (flèches, clavier, glisser)
  const bento = document.querySelector('.polaroids');
  if (bento && typeof HTMLDialogElement === 'function') {
    const en = document.documentElement.lang === 'en';
    const items = [...bento.querySelectorAll('.pol-item')];
    const dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', en ? 'Photo viewer' : 'Visionneuse de photos');
    dlg.innerHTML = `
      <div class="lb-top"><span class="lb-count" aria-live="polite"></span>
        <button type="button" class="lb-btn lb-close" aria-label="${en ? 'Close' : 'Fermer'}">✕</button></div>
      <div class="lb-stage">
        <button type="button" class="lb-btn lb-prev" aria-label="${en ? 'Previous photo' : 'Photo précédente'}">‹</button>
        <img alt="">
        <button type="button" class="lb-btn lb-next" aria-label="${en ? 'Next photo' : 'Photo suivante'}">›</button>
      </div>
      <p class="lb-cap"><strong></strong><span></span></p>`;
    document.body.appendChild(dlg);
    const img = dlg.querySelector('img');
    let cur = 0;
    const show = (i) => {
      cur = (i + items.length) % items.length;
      const b = items[cur];
      const thumb = b.querySelector('img');
      img.src = b.dataset.full;
      img.alt = thumb.alt;
      img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
      dlg.querySelector('.lb-count').textContent = `${cur + 1} / ${items.length}`;
      dlg.querySelector('.lb-cap strong').textContent = b.querySelector('.pol-cap strong').textContent;
      dlg.querySelector('.lb-cap span').textContent = b.dataset.credit || '';
      [items[cur + 1], items[cur - 1]].forEach((n) => { if (n) new Image().src = n.dataset.full; });
    };
    let opener = null;
    items.forEach((b, i) => b.addEventListener('click', () => {
      opener = b; show(i); dlg.showModal(); document.body.classList.add('lb-open');
    }));
    dlg.addEventListener('close', () => { document.body.classList.remove('lb-open'); if (opener) opener.focus(); });
    dlg.querySelector('.lb-close').addEventListener('click', () => dlg.close());
    dlg.querySelector('.lb-prev').addEventListener('click', () => show(cur - 1));
    dlg.querySelector('.lb-next').addEventListener('click', () => show(cur + 1));
    let swiped = false;
    dlg.addEventListener('click', (e) => { if (swiped) { swiped = false; return; } if (e.target === dlg || e.target.classList.contains('lb-stage')) dlg.close(); });
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') show(cur + 1);
      if (e.key === 'ArrowLeft') show(cur - 1);
    });
    let x0 = null;
    const stage = dlg.querySelector('.lb-stage');
    stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    stage.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) { swiped = true; show(cur + (dx < 0 ? 1 : -1)); }
    });
  }

  // Apparition au scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // Newsletter (à brancher sur un service d'e-mailing)
  const form = document.getElementById('newsletterForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.querySelector('.field').hidden = true;
      document.getElementById('formMsg').hidden = false;
    });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Menus déroulants (Actions, Paris Black Pride 2027)
  const ddBtns = [...document.querySelectorAll('.nav-dd-btn')];
  const closeDd = (except) => ddBtns.forEach((b) => { if (b !== except) b.setAttribute('aria-expanded', 'false'); });
  ddBtns.forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = b.getAttribute('aria-expanded') !== 'true';
      closeDd(b);
      b.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav-dd')) closeDd(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openBtn = ddBtns.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (openBtn) { closeDd(); openBtn.focus(); }
  });
  document.querySelectorAll('.nav-dd').forEach((dd) => {
    dd.addEventListener('focusout', (e) => { if (!dd.contains(e.relatedTarget)) closeDd(); });
  });

  // Recherche dans le site
  const searchBtn = document.getElementById('searchOpen');
  if (searchBtn) {
    const en = document.documentElement.lang === 'en';
    const IDX = en ? [
      ['Home', 'index.html', 'Paris Black Pride'],
      ['About us', 'about.html', 'Who we are, our mission'],
      ['Our stories', 'about.html#stories', 'About us'],
      ['Human rights', 'about.html#rights', 'Actions'],
      ['Voices', 'about.html#voices', 'About us'],
      ['Health & care', 'about.html#health', 'Actions'],
      ['Culture & knowledge', 'about.html#culture', 'Actions'],
      ['Black Joy', 'about.html#joy', 'Actions'],
      ['Diasporas', 'about.html#diasporas', 'About us'],
      ['News', 'index.html#actualites', 'Latest from the association'],
      ['Paris Black Pride 2027', 'index.html#pbp-2027', '15–19 September 2027'],
      ['Training', 'index.html#formations', 'Actions'],
      ['Resources', 'index.html#ressources', 'Educational resources'],
      ['Events', 'agenda.html', 'Agenda, upcoming dates, archives'],
      ['Artists & open call', 'artists.html', 'Paris Black Pride 2027'],
      ['Debate evening: rethinking queer imaginaries', 'index.html#debat-imaginaires-queer', '2 December 2026'],
      ['Paris 2026 in pictures', 'index.html#pictures', 'Photo gallery'],
      ['Our fights', 'index.html#combats', 'Human rights, health, culture, Black Joy'],
      ['Get involved', 'index.html#act', 'Donate, volunteer, join'],
      ['Donate', 'index.html#act', 'Get involved'],
      ['Newsletter', 'index.html#newsletter', 'Follow us'],
      ['Contact', 'contact.html', 'Contact form, email'],
      ['The manifesto', 'manifesto.html', 'Paris Black Pride 2027'],
      ['Legal notice', 'legal-notice.html', ''],
      ['Privacy', 'privacy.html', ''],
      ['Terms', 'terms.html', '']
    ] : [
      ['Accueil', 'index.html', 'Paris Black Pride'],
      ["L'association", 'association.html', 'Qui sommes-nous, notre mission'],
      ['Nos récits', 'association.html#recits', "L'association"],
      ['Droits humains', 'association.html#droits', 'Actions'],
      ['Nos voix', 'association.html#voix', "L'association"],
      ['Santé & soin', 'association.html#sante', 'Actions'],
      ['Culture & savoirs', 'association.html#culture', 'Actions'],
      ['Black Joy', 'association.html#joie', 'Actions'],
      ['Diasporas', 'association.html#diasporas', "L'association"],
      ['Les actualités', 'index.html#actualites', "Les nouvelles de l'association"],
      ['Paris Black Pride 2027', 'index.html#pbp-2027', 'Du 15 au 19 septembre 2027'],
      ['Les formations', 'index.html#formations', 'Actions'],
      ['Ressources pédagogiques', 'index.html#ressources', 'Les ressources'],
      ['Agenda', 'agenda.html', 'Rendez-vous à venir et archives'],
      ['Artistes & appel à candidatures', 'artistes.html', 'Paris Black Pride 2027'],
      ['Soirée débat : repenser les imaginaires queer', 'index.html#debat-imaginaires-queer', '2 décembre 2026'],
      ['Paris 2026 en images', 'index.html#images', 'Galerie photo'],
      ['Nos combats', 'index.html#combats', 'Droits humains, santé, culture, Black Joy'],
      ["S'impliquer", 'index.html#agir', 'Don, bénévolat, adhésion'],
      ['Faire un don', 'index.html#agir', "S'impliquer"],
      ['Newsletter', 'index.html#newsletter', 'Suivez-nous'],
      ['Contact', 'contact.html', 'Formulaire de contact, e-mail'],
      ['Le manifeste', 'manifeste.html', 'Paris Black Pride 2027'],
      ['Mentions légales', 'mentions-legales.html', ''],
      ['Confidentialité', 'confidentialite.html', ''],
      ['Conditions', 'conditions.html', '']
    ];
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const dlg = document.createElement('dialog');
    dlg.className = 'search-dlg';
    dlg.setAttribute('aria-label', en ? 'Search the site' : 'Rechercher sur le site');
    dlg.innerHTML = `<div class="search-head">${searchBtn.innerHTML}<input type="search" name="q" placeholder="${en ? 'Search…' : 'Rechercher…'}" aria-label="${en ? 'Search' : 'Rechercher'}" autocomplete="off"><button type="button" class="search-close">${en ? 'Close' : 'Fermer'}</button></div><div class="search-results" role="list"></div>`;
    document.body.appendChild(dlg);
    const input = dlg.querySelector('input');
    const out = dlg.querySelector('.search-results');
    const render = () => {
      const q = norm(input.value.trim());
      const hits = q ? IDX.filter(([t, , s]) => norm(t + ' ' + s).includes(q)) : IDX.slice(0, 10);
      out.innerHTML = hits.length
        ? hits.map(([t, u, s]) => `<a role="listitem" href="${u}"><strong>${esc(t)}</strong>${s ? `<span>${esc(s)}</span>` : ''}</a>`).join('')
        : `<p class="search-empty">${en ? 'No results.' : 'Aucun résultat.'}</p>`;
    };
    input.addEventListener('input', render);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { const a = out.querySelector('a'); if (a) a.click(); }
    });
    out.addEventListener('click', (e) => { if (e.target.closest('a')) dlg.close(); });
    dlg.querySelector('.search-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => searchBtn.focus());
    searchBtn.addEventListener('click', () => { input.value = ''; render(); dlg.showModal(); input.focus(); });
  }
  // Formulaire de contact (envoi via Web3Forms vers la boîte de l'association)
  const cf = document.getElementById('contactForm');
  if (cf) {
    const ok = document.getElementById('cfOk');
    const err = document.getElementById('cfErr');
    const btn = cf.querySelector('.cf-submit');
    const label = btn.textContent;
    if (/[?&](envoye|sent)=1/.test(location.search)) ok.hidden = false;
    cf.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (cf.querySelector('.hp').checked) return; // robot
      ok.hidden = true; err.hidden = true;
      btn.disabled = true; btn.textContent = cf.dataset.sending;
      // Mail reçu par l'association : champs en français, dans un ordre lisible
      const v = (n) => (cf.elements[n] ? cf.elements[n].value.trim() : '');
      const fd = new FormData();
      fd.append('access_key', v('access_key'));
      fd.append('from_name', 'Paris Black Pride · Formulaire de contact');
      fd.append('subject', `Nouveau message : ${v('objet')} (${v('name')})`);
      fd.append('replyto', v('email'));
      fd.append('Nom', v('name'));
      fd.append('E-mail', v('email'));
      fd.append('Objet', v('objet'));
      fd.append('Message', v('message'));
      fd.append('Envoyé depuis', document.documentElement.lang === 'en' ? 'Version anglaise du site' : 'Version française du site');
      fd.append('Pour répondre', 'Cliquez simplement sur « Répondre » : la réponse partira vers l’adresse de la personne.');
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 30000);
      let r;
      try {
        // Envoi « simple » (sans en-têtes personnalisés) : pas de requête préalable bloquée
        r = await fetch(cf.dataset.endpoint, { method: 'POST', body: fd, signal: ctrl.signal });
      } catch (_) {
        // Réseau ou navigateur qui bloque l'envoi en arrière-plan : envoi classique du formulaire
        clearTimeout(timer);
        HTMLFormElement.prototype.submit.call(cf);
        return;
      }
      clearTimeout(timer);
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.success === true) {
        cf.reset();
        ok.hidden = false;
        ok.scrollIntoView({ block: 'center' });
      } else {
        err.hidden = false;
      }
      btn.disabled = false; btn.textContent = label;
    });
  }
})();
