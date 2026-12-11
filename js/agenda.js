// Paris Black Pride — agenda, prochain rendez-vous, artistes (données : js/data.js)
(() => {
  const data = window.PBP || { events: [], artists: [] };
  const en = document.documentElement.lang === 'en';
  const L = en ? 'en' : 'fr';
  const locale = en ? 'en-GB' : 'fr-FR';
  const t = (o) => (o && typeof o === 'object' ? o[L] || o.fr : o || '');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const base = document.body.dataset.base || '';

  const EVENT_CATS = {
    marche: { fr: 'Marche', en: 'March' },
    culture: { fr: 'Culture', en: 'Culture' },
    savoirs: { fr: 'Rencontres', en: 'Talks' },
    sante: { fr: 'Santé', en: 'Health' },
    atelier: { fr: 'Ateliers', en: 'Workshops' },
    fete: { fr: 'Fêtes', en: 'Parties' }
  };
  const ARTIST_CATS = {
    scene: { fr: 'Scène', en: 'Stage' },
    visuel: { fr: 'Arts visuels', en: 'Visual arts' },
    talk: { fr: 'Paroles & savoirs', en: 'Talks' },
    atelier: { fr: 'Ateliers', en: 'Workshops' },
    createur: { fr: 'Créateur·ices', en: 'Makers' }
  };
  const TXT = {
    all: { fr: 'Tout', en: 'All' },
    example: { fr: 'Exemple', en: 'Example' },
    ics: { fr: 'Ajouter au calendrier', en: 'Add to calendar' },
    more: { fr: 'Infos & inscription', en: 'Info & tickets' },
    photos: { fr: 'Retour en images', en: 'Photos & videos' },
    none: { fr: 'Aucun rendez-vous dans cette catégorie pour le moment.', en: 'No events in this category yet.' },
    noArtist: { fr: 'Programmation bientôt annoncée.', en: 'Line-up coming soon.' },
    filter: { fr: 'Filtrer par catégorie', en: 'Filter by category' }
  };

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const d = (s) => { const [y, m, j] = s.split('-').map(Number); return new Date(y, m - 1, j); };
  const end = (e) => d(e.fin || e.date);
  const events = (data.events || []).slice().sort((a, b) => d(a.date) - d(b.date));
  const upcoming = events.filter((e) => end(e) >= today);
  const past = events.filter((e) => end(e) < today).reverse();

  const fmt = (date, o) => date.toLocaleDateString(locale, o);
  const dateLine = (e) => {
    const s = d(e.date);
    let txt = fmt(s, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    if (e.fin) txt = `${fmt(s, { day: 'numeric', month: 'long' })} – ${fmt(d(e.fin), { day: 'numeric', month: 'long', year: 'numeric' })}`;
    if (e.debut) txt += ` · ${e.debut}${e.heureFin ? '–' + e.heureFin : ''}`;
    return txt;
  };

  // Fichier .ics (calendrier) généré dans le navigateur, sans service tiers
  const ics = (e) => {
    const ymd = (s) => s.replace(/-/g, '');
    const next = (s) => { const x = d(s); x.setDate(x.getDate() + 1); return `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}`; };
    const clean = (s) => String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
    let when;
    if (e.debut) {
      const hs = e.debut.replace(':', '') + '00';
      let endDate = ymd(e.fin || e.date);
      if (e.heureFin && e.heureFin < e.debut) endDate = next(e.fin || e.date); // finit après minuit
      const he = (e.heureFin || e.debut).replace(':', '') + '00';
      when = `DTSTART;TZID=Europe/Paris:${ymd(e.date)}T${hs}\r\nDTEND;TZID=Europe/Paris:${endDate}T${he}`;
    } else {
      when = `DTSTART;VALUE=DATE:${ymd(e.date)}\r\nDTEND;VALUE=DATE:${next(e.fin || e.date)}`;
    }
    const body = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Paris Black Pride//Agenda//FR', 'BEGIN:VEVENT',
      `UID:${ymd(e.date)}-${t(e.titre).replace(/\W+/g, '-').toLowerCase()}@parisblackpride`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      when, `SUMMARY:${clean(t(e.titre))}`, `LOCATION:${clean(t(e.lieu))}`,
      `DESCRIPTION:${clean(t(e.texte))}${e.lien ? '\\n' + e.lien : ''}`, 'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body);
  };

  const card = (e, isPast) => {
    const s = d(e.date);
    const cat = EVENT_CATS[e.cat] ? t(EVENT_CATS[e.cat]) : '';
    const file = `${t(e.titre).replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.ics`;
    return `<li class="ev${isPast ? ' is-past' : ''}" data-cat="${esc(e.cat)}">
      <time class="ev-date" datetime="${esc(e.date)}"><span class="ev-day">${s.getDate()}</span><span class="ev-month">${esc(fmt(s, { month: 'short' }).replace('.', ''))} ${s.getFullYear()}</span></time>
      <div class="ev-body">
        <p class="ev-meta"><span class="ev-cat">${esc(cat)}</span>${e.exemple ? `<span class="badge">${t(TXT.example)}</span>` : ''}</p>
        <h3>${esc(t(e.titre))}</h3>
        <p class="ev-when">${esc(dateLine(e))}<br>${esc(t(e.lieu))}${e.prix ? ` · ${esc(t(e.prix))}` : ''}</p>
        ${e.texte ? `<p class="ev-text">${esc(t(e.texte))}</p>` : ''}
        ${isPast && e.galerie ? `<p class="ev-links"><a class="ev-link" href="${esc(e.galerie)}">${t(TXT.photos)}</a></p>` : ''}
        ${isPast ? '' : `<p class="ev-links">${e.lien ? `<a class="ev-link" href="${esc(e.lien)}" target="_blank" rel="noopener">${t(TXT.more)}<span class="sr"> (${en ? 'new tab' : 'nouvel onglet'})</span></a>` : ''}<a class="ev-link" href="${ics(e)}" download="${esc(file)}">${t(TXT.ics)}</a></p>`}
      </div>
    </li>`;
  };

  // Filtres accessibles (boutons à bascule)
  const filters = (wrap, cats, items, onChange) => {
    if (!wrap) return;
    const used = Object.keys(cats).filter((k) => items.some((i) => i.cat === k));
    if (used.length < 2) { wrap.hidden = true; return; } // pas de filtre utile
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', t(TXT.filter));
    wrap.innerHTML = [['all', TXT.all], ...used.map((k) => [k, cats[k]])]
      .map(([k, lab], i) => `<button type="button" class="chip" data-f="${k}" aria-pressed="${i === 0}">${esc(t(lab))}</button>`).join('');
    wrap.addEventListener('click', (ev) => {
      const b = ev.target.closest('.chip'); if (!b) return;
      wrap.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
      onChange(b.dataset.f);
    });
  };

  // ---- Page agenda
  const list = document.getElementById('agendaList');
  if (list) {
    const empty = document.getElementById('agendaEmpty');
    const render = (f) => {
      const items = upcoming.filter((e) => f === 'all' || e.cat === f);
      list.innerHTML = items.map((e) => card(e, false)).join('');
      empty.textContent = items.length ? '' : t(TXT.none);
      empty.hidden = !!items.length;
    };
    filters(document.getElementById('agendaFilters'), EVENT_CATS, upcoming, render);
    render('all');
    const pastList = document.getElementById('agendaPast');
    if (pastList) {
      pastList.innerHTML = past.map((e) => card(e, true)).join('');
      document.getElementById('archives').hidden = !past.length;
    }
  }

  // ---- Accueil : prochain rendez-vous
  const next = document.getElementById('nextEvent');
  if (next && upcoming.length) {
    const e = upcoming[0];
    const s = d(e.date);
    const set = (k, v) => {
      const el = next.querySelector(`[data-next="${k}"]`);
      if (!el) return;
      el.textContent = v;
      el.hidden = !v;
    };
    set('title', t(e.titre));
    set('when', `${dateLine(e)} — ${t(e.lieu)}`);
    set('place', t(e.lieu));
    set('date', e.fin
      ? `${fmt(s, { day: 'numeric', month: 'long' })} – ${fmt(d(e.fin), { day: 'numeric', month: 'long', year: 'numeric' })}`
      : fmt(s, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    set('time', e.debut ? `${en ? 'from' : 'à partir de'} ${e.debut}${e.heureFin ? (en ? ' to ' : ' à ') + e.heureFin : ''}` : '');
    set('price', e.prix ? t(e.prix) : '');
    const link = next.querySelector('[data-next="link"]');
    if (link && e.lien) {
      link.href = e.lien;
      link.target = '_blank';
      link.rel = 'noopener';
    }
    if (e.exemple) next.querySelector('[data-next="badge"]').hidden = false;
    next.hidden = false;
  }

  // ---- Page artistes
  const grid = document.getElementById('artistGrid');
  if (grid) {
    const artists = data.artists || [];
    const initials = (n) => n.replace(/[^\p{L}\s._-]/gu, '').split(/[\s._-]+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    const render = (f) => {
      const items = artists.filter((a) => f === 'all' || a.cat === f);
      grid.innerHTML = items.length ? items.map((a, i) => `<li class="artist" style="--i:${i}">
        ${a.video ? `<button type="button" class="vid-toggle" aria-label="${en ? 'Pause video' : 'Mettre la vidéo en pause'} : ${esc(a.nom)}" data-name="${esc(a.nom)}"></button>` : ''}
        ${(a.posts || []).length && a.photo ? `<a class="artist-link" href="${esc(a.posts[0])}" target="_blank" rel="noopener">${a.video ? `<div class="artist-img has-video"><video class="artist-video" muted loop playsinline preload="none" poster="${base}${esc(a.photo)}" aria-label="${esc(t(a.alt) || a.nom)}"><source src="${base}${esc(a.video)}" type="video/mp4"></video></div>` : `<div class="artist-img"${a.photo ? ` style="background-image:url('${base}${esc(a.photo)}')" role="img" aria-label="${esc(t(a.alt) || a.nom)}"` : ' aria-hidden="true"'}>${a.photo ? '' : `<span${a.exemple ? ' class="is-label"' : ''}>${esc(a.exemple ? t(ARTIST_CATS[a.cat] || '') : initials(a.nom))}</span>`}</div>`}<span class="artist-play">${en ? 'See on Instagram' : 'Voir sur Instagram'}<span class="sr"> (${en ? 'new tab' : 'nouvel onglet'})</span></span></a>` : `<div class="artist-img"${a.photo ? ` style="background-image:url('${base}${esc(a.photo)}')" role="img" aria-label="${esc(t(a.alt) || a.nom)}"` : ' aria-hidden="true"'}>${a.photo ? '' : `<span${a.exemple ? ' class="is-label"' : ''}>${esc(a.exemple ? t(ARTIST_CATS[a.cat] || '') : initials(a.nom))}</span>`}</div>`}
        ${ARTIST_CATS[a.cat] || a.exemple ? `<p class="ev-meta"><span class="ev-cat">${esc(t(ARTIST_CATS[a.cat] || ''))}</span>${a.exemple ? `<span class="badge">${t(TXT.example)}</span>` : ''}</p>` : ''}
        <h3>${esc(a.nom)}</h3>
        ${a.role ? `<p class="artist-role">${esc(t(a.role))}</p>` : ''}
        ${a.bio ? `<p class="artist-bio">${esc(t(a.bio))}</p>` : ''}
        ${a.instagram ? `<a class="ev-link" href="${esc(a.instagram)}" target="_blank" rel="noopener">Instagram ${esc(a.handle || '')}<span class="sr"> (${en ? 'new tab' : 'nouvel onglet'})</span></a>` : ''}
        ${(a.posts || []).length > 1 ? `<p class="post-more">${a.posts.slice(1).map((u, i) => `<a class="ev-link" href="${esc(u)}" target="_blank" rel="noopener">${en ? 'Another post' : 'Autre publication'} ${i + 2}<span class="sr"> (Instagram, ${en ? 'new tab' : 'nouvel onglet'})</span></a>`).join(' ')}</p>` : ''}
      </li>`).join('') : `<li class="artist-empty">${t(TXT.noArtist)}</li>`;
    };
    filters(document.getElementById('artistFilters'), ARTIST_CATS, artists, render);
    render('all');
  }

  // ---- Vidéos des artistes : boucles muettes, lues seulement à l'écran
  if (grid) {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const userPaused = new Set();
    const label = (b, v) => {
      const n = b.dataset.name;
      b.setAttribute('aria-label', v.paused ? `${en ? 'Play video' : 'Lire la vidéo'} : ${n}` : `${en ? 'Pause video' : 'Mettre la vidéo en pause'} : ${n}`);
      b.classList.toggle('is-paused', v.paused);
    };
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting && !calm && !userPaused.has(v.currentSrc || v.querySelector('source').src)) v.play().catch(() => {});
      else v.pause();
    }), { threshold: 0.35 });
    const wire = () => grid.querySelectorAll('.artist').forEach((li) => {
      const v = li.querySelector('.artist-video'); const b = li.querySelector('.vid-toggle');
      if (!v || v.dataset.wired) return;
      v.dataset.wired = '1';
      io.observe(v);
      v.addEventListener('play', () => label(b, v));
      v.addEventListener('pause', () => label(b, v));
      label(b, v);
      b.addEventListener('click', () => {
        const key = v.querySelector('source').src;
        if (v.paused) { userPaused.delete(key); v.play().catch(() => {}); } else { userPaused.add(key); v.pause(); }
      });
    });
    new MutationObserver(wire).observe(grid, { childList: true });
    wire();
  }

  // ---- Formulaire « appel à artistes » (à brancher sur un outil de formulaire : data-endpoint)
  const form = document.getElementById('artistForm');
  if (form) {
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const msg = document.getElementById('artistMsg');
      const url = form.dataset.endpoint;
      try {
        if (url) {
          const r = await fetch(url, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
          if (!r.ok) throw new Error();
        }
        form.querySelector('.form-grid').hidden = true;
        msg.textContent = en ? 'Thank you, your application has been received. We will get back to you by email.' : 'Merci, votre candidature est bien reçue. Nous vous répondrons par e-mail.';
      } catch {
        msg.textContent = en ? 'Sending failed. Please try again or write to us by email.' : "L'envoi a échoué. Réessayez ou écrivez-nous par e-mail.";
      }
      msg.hidden = false;
      msg.focus();
    });
  }
})();
