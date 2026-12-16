/* Actualités : lit content/articles.json (rempli depuis l'espace /admin) et affiche
   la liste, les 3 derniers articles sur l'accueil, ou un article seul. */
(() => {
  const lists = document.querySelectorAll('[data-news="list"], [data-news="latest"]');
  const single = document.querySelector('[data-news="article"]');
  if (!lists.length && !single) return;

  const en = document.documentElement.lang === 'en';
  const base = en ? '../' : '';
  const T = en
    ? { wait: 'Your article is going online (1 to 2 minutes). This page will refresh by itself…', read: 'Read', other: 'In French', auto: 'Translated from French', note: 'This article was written in French and translated automatically by Google Translate.', orig: 'Read the original', notfound: 'This article could not be found.', error: 'News could not be loaded.' }
    : { wait: 'Votre article est en cours de mise en ligne (1 à 2 minutes). Cette page se mettra à jour toute seule…', read: 'Lire', other: 'En anglais', notfound: 'Cet article est introuvable.', error: 'Les actualités n\'ont pas pu être chargées.' };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const fmt = (d) => {
    const t = new Date(String(d).slice(0, 10) + 'T12:00:00');
    return isNaN(t) ? '' : t.toLocaleDateString(en ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  // Les images ajoutées dans l'admin sont enregistrées en /images/articles/… : on ne garde que ce dossier ou une adresse https.
  const src = (p) => {
    p = String(p || '');
    if (/^https:\/\//.test(p)) return p;
    if (/^\/?images\/articles\//.test(p)) return base + p.replace(/^\//, '');
    return '';
  };
  const CAT = { 'Actualité': 'News', 'Communiqué': 'Press release', 'Événement': 'Event', 'Plaidoyer': 'Advocacy', 'Presse': 'Press' };
  const meta = (a) => [en ? CAT[a.categorie] || a.categorie : a.categorie, fmt(a.date), a.tr ? T.auto : (a.langue || 'fr') !== (en ? 'en' : 'fr') ? T.other : ''].filter(Boolean).map(esc).join(' · ');

  // Version anglaise : les articles écrits en français sont traduits automatiquement (Google Traduction),
  // avec un cache dans le navigateur. En cas d'échec, l'article reste en français.
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const gtrans = (text) => {
    text = String(text || '');
    if (!text.trim()) return Promise.resolve(text);
    const key = 'pbp-tr:' + hash(text);
    try { const c = localStorage.getItem(key); if (c) return Promise.resolve(c); } catch (e) {}
    // Les adresses (liens, images) sont mises de côté pour ne pas être traduites.
    const urls = [];
    const safe = text.replace(/\]\(([^)\s]+)([^)]*)\)|https?:\/\/[^\s)<>]+/g, (m, u, rest) => {
      urls.push(u !== undefined ? m.slice(1) : m);
      return (u !== undefined ? ']' : '') + 'PBPX' + (urls.length - 1) + 'Q';
    });
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 6000);
    return fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=fr&tl=en&dt=t', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: 'q=' + encodeURIComponent(safe),
      signal: ctl.signal,
    })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((j) => {
        let out = j[0].map((x) => x[0]).join('');
        out = out.replace(/PBPX\s*(\d+)\s*Q/g, (m, i) => (urls[i] !== undefined ? urls[i] : m));
        if (/PBPX/.test(out)) throw new Error('placeholder');
        try { localStorage.setItem(key, out); } catch (e) {}
        return out;
      })
      .finally(() => clearTimeout(timer));
  };
  const translate = (a, full) => {
    if (!en || (a.langue || 'fr') !== 'fr') return Promise.resolve(a);
    const parts = [a.titre, a.resume].concat(full ? [a.texte] : []);
    return Promise.all(parts.map(gtrans))
      .then(([titre, resume, texte]) => ({ ...a, titre, resume, texte: full ? texte : a.texte, tr: true }))
      .catch(() => a);
  };

  const card = (a) => {
    const im = src(a.image);
    return `<a class="news-card" href="article.html?a=${encodeURIComponent(a.id)}">
      <span class="news-img">${im ? `<img src="${esc(im)}" alt="${esc(a.image_alt || '')}" loading="lazy" decoding="async">` : '<span class="news-ph" aria-hidden="true"></span>'}</span>
      <span class="news-txt"><span class="news-meta">${meta(a)}</span><h3>${esc(a.titre)}</h3>${a.resume ? `<p>${esc(a.resume)}</p>` : ''}<span class="go">${T.read}</span></span>
    </a>`;
  };

  // ?attente=1 (ouvert depuis l'admin après « Publier ») : on patiente le temps de la mise en ligne.
  const waiting = new URLSearchParams(location.search).has('attente');
  let tries = 0;
  const load = () => fetch(base + 'content/articles.json' + (waiting ? '?t=' + Date.now() : ''), { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      const all = (data.articles || [])
        .filter((a) => a && a.titre && a.publie !== false)
        .map((a) => ({ ...a, id: slug(a.titre) }))
        .sort((x, y) => String(y.date || '').localeCompare(String(x.date || '')));

      lists.forEach(async (el) => {
        const items = await Promise.all((el.dataset.news === 'latest' ? all.slice(0, Number(el.dataset.limit) || 3) : all).map((a) => translate(a, false)));
        el.innerHTML = items.map(card).join('');
        if (el.dataset.news === 'latest') {
          const sec = el.closest('section');
          if (sec) sec.hidden = !items.length;
        } else {
          const empty = el.parentElement.querySelector('[data-news-empty]');
          if (empty) empty.hidden = !!items.length;
        }
      });

      if (single) {
        const id = new URLSearchParams(location.search).get('a');
        const found = all.find((x) => x.id === id);
        const msg = single.querySelector('[data-news-msg]');
        if (!found) {
          if (waiting && tries++ < 30) { msg.textContent = T.wait; setTimeout(load, 10000); return; }
          msg.textContent = T.notfound;
          return;
        }
        if (waiting) history.replaceState(null, '', location.pathname + '?a=' + encodeURIComponent(found.id));
        return translate(found, true).then((a) => showArticle(a, msg));
      }
    })
    .catch(() => {
      lists.forEach((el) => { if (el.dataset.news === 'list') el.innerHTML = `<p class="news-empty">${T.error}</p>`; });
      if (single) single.querySelector('[data-news-msg]').textContent = T.error;
    });
  load();

  function showArticle(a, msg) {
    msg.hidden = true;
    const head = single.querySelector('.news-head');
    head.querySelector('.news-meta').innerHTML = meta(a);
    head.querySelector('h1').textContent = a.titre;
    head.hidden = false;
    document.title = a.titre + ' — Paris Black Pride';
    const im = src(a.image);
    if (im) {
      const fig = single.querySelector('.news-cover');
      fig.querySelector('img').src = im;
      fig.querySelector('img').alt = a.image_alt || '';
      fig.hidden = false;
    }
    const body = single.querySelector('.news-body');
    const md = String(a.texte || '');
    if (window.marked && window.DOMPurify) {
      body.innerHTML = window.DOMPurify.sanitize(window.marked.parse(md));
    } else {
      body.innerHTML = md.split(/\n{2,}/).map((p) => `<p>${esc(p)}</p>`).join('');
    }
    body.querySelectorAll('a[href^="http"]').forEach((l) => { l.target = '_blank'; l.rel = 'noopener'; });
    if (a.tr) {
      const note = document.createElement('p');
      note.className = 'news-trnote';
      note.innerHTML = `${esc(T.note)} <a href="../article.html?a=${encodeURIComponent(a.id)}" lang="fr">${esc(T.orig)}</a>`;
      body.before(note);
    }
  }
})();
