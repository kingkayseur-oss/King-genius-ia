import C from './_cles.js';
import fs from 'fs';
import crypto from 'crypto';
const URL_DB = process.env.UPSTASH_REDIS_REST_URL, TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
async function db(cmd) {
  const r = await fetch(URL_DB, { method:'POST', headers:{Authorization:'Bearer '+TOKEN}, body:JSON.stringify(cmd) });
  if (!r.ok) throw new Error('base ' + r.status);
  return (await r.json()).result;
}
const local = () => { try { return JSON.parse(fs.readFileSync('comptes.json','utf8')); } catch { return {}; } };
const lire = async k => URL_DB ? JSON.parse(await db(['GET',k]) || 'null') : local()[k];
const ecrire = async (k,v) => URL_DB ? db(['SET',k,JSON.stringify(v)]) : fs.writeFileSync('comptes.json', JSON.stringify({...local(), [k]:v}));
export default async function handler(req, res) {
  try {
    const email = String(req.body?.email||'').trim().toLowerCase(), code = String(req.body?.code||'');
    const { nom, chats } = req.body || {};
    if (!email.includes('@') || !code) return res.status(400).json({error:'Entre ton email et ton code.'});
    const reserve = email === String(C.ADMIN_EMAIL||'').trim().toLowerCase();
    if (reserve && code !== C.ADMIN_PASSWORD) return res.status(401).json({error:'Code incorrect.'});
    const hacher = sel => crypto.scryptSync(code, sel, 32).toString('hex');
    let c = await lire('compte:'+email);
    if (!c) {
      const sel = crypto.randomBytes(16).toString('hex');
      c = { nom: String(nom||'').trim().slice(0,40) || (reserve ? 'King Kayseur' : email.split('@')[0]), sel, h: hacher(sel), chats: [] };
    } else if (!reserve && c.h !== hacher(c.sel)) return res.status(401).json({error:'Code incorrect.'});
    if (Array.isArray(chats) && JSON.stringify(chats).length < 500000) c.chats = chats.slice(0,30);
    await ecrire('compte:'+email, c);
    res.status(200).json({ nom:c.nom, admin:reserve, chats:c.chats });
  } catch (e) { console.error(e.message); res.status(500).json({error:'Sauvegarde indisponible, réessaie.'}); }
}
