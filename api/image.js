import C from './_cles.js';
export default async function handler(req, res) {
  const type = req.query.type, q = encodeURIComponent(String(req.query.q||'').slice(0,500));
  const chemin = type === 'video' ? `video/${q}?duration=5` : type === 'music' ? `audio/${q}?model=elevenmusic&duration=30` : `image/${q}?safe=true`;
  const key = process.env.IMAGE_KEY || C.IMAGE_KEY;
  if (!key) return res.status(400).send('Ajoute IMAGE_KEY dans Render.');
  try {
    const r = await fetch('https://gen.pollinations.ai/' + chemin + '&key=' + key);
    if (r.status === 402) return res.status(402).send('Solde insuffisant : cette création demande des crédits Pollen payants.');
    if (!r.ok) return res.status(502).send('Création impossible (erreur ' + r.status + ').');
    res.setHeader('Content-Type', r.headers.get('content-type') || 'application/octet-stream');
    res.status(200).send(Buffer.from(await r.arrayBuffer()));
  } catch { res.status(502).send('Service indisponible, réessaie.'); }
}
