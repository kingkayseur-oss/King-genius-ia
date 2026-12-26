import C from './_cles.js';
export default async function handler(req, res) {
  try {
    const key = C.IMAGE_KEY;
    const r = await fetch('https://gen.pollinations.ai/image/' + encodeURIComponent(String(req.query.q||'').slice(0,500)) + '?safe=true' + (key ? '&key='+key : ''));
    if (!r.ok) return res.status(502).send('image indisponible');
    res.setHeader('Content-Type', r.headers.get('content-type') || 'image/jpeg');
    res.status(200).send(Buffer.from(await r.arrayBuffer()));
  } catch { res.status(502).send('image indisponible'); }
}
