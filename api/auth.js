import C from './_cles.js';
export default async function handler(req, res) {
  if (req.method === 'GET') return res.status(200).json({ google: C.GOOGLE_CLIENT_ID || '', github: C.GITHUB_ID || '' });
  const { credential, github } = req.body || {};
  try {
    if (credential) {
      const u = await (await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential))).json();
      if (u.aud !== C.GOOGLE_CLIENT_ID || String(u.email_verified) !== 'true') throw 0;
      return res.status(200).json({ nom: u.name || u.email, email: u.email });
    }
    const t = await (await fetch('https://github.com/login/oauth/access_token', { method:'POST',
      headers:{Accept:'application/json','Content-Type':'application/json'},
      body: JSON.stringify({ client_id:C.GITHUB_ID, client_secret:C.GITHUB_SECRET, code:github }) })).json();
    if (!t.access_token) throw 0;
    const u = await (await fetch('https://api.github.com/user', { headers:{Authorization:'Bearer '+t.access_token,'User-Agent':'king-genius'} })).json();
    return res.status(200).json({ nom: u.name || u.login, email: u.email || u.login + ' (GitHub)' });
  } catch { res.status(401).json({ error:'Connexion refusée.' }); }
}
