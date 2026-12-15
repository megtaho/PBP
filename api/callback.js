// Retour de GitHub après connexion : échange le code contre un jeton et le transmet
// à la fenêtre de l'espace /admin (protocole Decap CMS), uniquement pour ce site.
module.exports = async (req, res) => {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const origin = `https://${host}`;
  const url = new URL(req.url, origin);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookie = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith('decap_oauth_state='));
  const expected = cookie ? cookie.split('=')[1] : '';

  const reply = (status, payload) => {
    const msg = JSON.stringify(`authorization:github:${status}:${JSON.stringify(payload)}`).replace(/</g, '\\u003c');
    const allowed = JSON.stringify(origin);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Set-Cookie', 'decap_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
    res.setHeader('Cache-Control', 'no-store');
    res.end(`<!doctype html><meta charset="utf-8"><title>Connexion</title><p>Connexion en cours…</p><script>
(function () {
  var allowed = ${allowed};
  function receive(e) {
    if (e.origin !== allowed) return;
    window.removeEventListener('message', receive);
    window.opener.postMessage(${msg}, allowed);
  }
  window.addEventListener('message', receive);
  window.opener && window.opener.postMessage('authorizing:github', allowed);
})();
</script>`);
  };

  if (!code || !state || !expected || state !== expected) {
    reply('error', { message: 'Connexion refusée (état invalide). Réessayez.' });
    return;
  }
  try {
    const r = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.OAUTH_CLIENT_ID,
        client_secret: process.env.OAUTH_CLIENT_SECRET,
        code,
        redirect_uri: `${origin}/api/callback`,
      }),
    });
    const data = await r.json();
    if (!data.access_token) {
      reply('error', { message: data.error_description || 'Connexion GitHub impossible.' });
      return;
    }
    reply('success', { token: data.access_token, provider: 'github' });
  } catch (e) {
    reply('error', { message: 'Connexion GitHub impossible.' });
  }
};
