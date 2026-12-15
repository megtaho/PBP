/* Actualités : lit content/articles.json (rempli depuis l'espace /admin) et affiche
   la liste, les 3 derniers articles sur l'accueil, ou un article seul. */
(() => {
  const lists = document.querySelectorAll('[data-news="list"], [data-news="latest"]');
  const single = document.querySelector('[data-news="article"]');
  if (!lists.length && !single) return;

  const en = document.documentElement.lang === 'en';
  const base = en ? '../' : '';
  const T = en
    ? { read: 'Read', other: 'In French', notfound: 'This article could not be found.', error: 'News could not be loaded.' }
    : { read: 'Lire', other: 'En anglais', notfound: 'Cet article est introuvable.', error: 'Les actualités n\'ont pas pu être chargées.' };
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
  const meta = (a) => [a.categorie, fmt(a.date), (a.langue || 'fr') !== (en ? 'en' : 'fr') ? T.other : ''].filter(Boolean).map(esc).join(' · ');

  const card = (a) => {
    const im = src(a.image);
    return `<a class="news-card" href="article.html?a=${encodeURIComponent(a.id)}">
      <span class="news-img">${im ? `<img src="${esc(im)}" alt="${esc(a.image_alt || '')}" loading="lazy" decoding="async">` : '<span class="news-ph" aria-hidden="true"></span>'}</span>
      <span class="news-txt"><span class="news-meta">${meta(a)}</span><h3>${esc(a.titre)}</h3>${a.resume ? `<p>${esc(a.resume)}</p>` : ''}<span class="go">${T.read}</span></span>
    </a>`;
  };

  fetch(base + 'content/articles.json', { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      const all = (data.articles || [])
        .filter((a) => a && a.titre && a.publie !== false)
        .map((a) => ({ ...a, id: slug(a.titre) }))
        .sort((x, y) => String(y.date || '').localeCompare(String(x.date || '')));

      lists.forEach((el) => {
        const items = el.dataset.news === 'latest' ? all.slice(0, Number(el.dataset.limit) || 3) : all;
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
        const a = all.find((x) => x.id === id);
        const msg = single.querySelector('[data-news-msg]');
        if (!a) { msg.textContent = T.notfound; return; }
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
      }
    })
    .catch(() => {
      lists.forEach((el) => { if (el.dataset.news === 'list') el.innerHTML = `<p class="news-empty">${T.error}</p>`; });
      if (single) single.querySelector('[data-news-msg]').textContent = T.error;
    });
})();
