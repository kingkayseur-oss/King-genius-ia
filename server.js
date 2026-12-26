import express from 'express';
import fs from 'fs';
import C from './api/_cles.js';
import chat, { ask } from './api/chat.js';
import image from './api/image.js';
import login from './api/login.js';
import compte from './api/compte.js';
for (const [k,v] of Object.entries(C)) if (v && !process.env[k]) process.env[k] = v;

if (fs.existsSync('.env')) for (const l of fs.readFileSync('.env','utf8').split(/\r?\n/)) {
  const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
}
const E = process.env;
const app = express();
app.use(express.json({limit:'8mb'}));
// Seuls ces fichiers sont publics
for (const f of ['index.html','plus.js','config.js','holo.js','ui.js','lui.jpg','createur.jpg','scene3d.js'])
  app.get(f === 'index.html' ? ['/', '/index.html'] : '/' + f, (req,res) => res.sendFile(f, {root: process.cwd()}));
app.set('trust proxy', 1);
const hits = new Map();
setInterval(() => hits.clear(), 60000);
app.use('/api', (req,res,next) => {
  const n = (hits.get(req.ip)||0)+1; hits.set(req.ip,n);
  n > 15 ? res.status(429).json({error:'Trop de demandes, attends une minute.'}) : next();
});

app.post('/api/chat', chat);
app.get('/api/image', image);
app.post('/api/login', login);
app.post('/api/compte', compte);

let sock;
const chats = new Map();
async function startWA() {
  const B = await import('@whiskeysockets/baileys');
  const pino = (await import('pino')).default;
  const { state, saveCreds } = await B.useMultiFileAuthState('session');
  const { version } = await B.fetchLatestBaileysVersion();
  sock = (B.makeWASocket || B.default)({ auth:state, version, logger:pino({level:'silent'}) });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', ({connection, lastDisconnect}) => {
    if (connection === 'open') console.log('WhatsApp connecté');
    if (connection === 'close') {
      if (lastDisconnect?.error?.output?.statusCode === B.DisconnectReason.loggedOut) { fs.rmSync('session',{recursive:true,force:true}); sock = null; }
      else setTimeout(() => startWA().catch(console.error), 4000);
    }
  });
  sock.ev.on('messages.upsert', async ({messages, type}) => {
    if (type !== 'notify') return;
    for (const msg of messages) {
      const id = msg.key.remoteJid;
      if (msg.key.fromMe || !msg.message || id.endsWith('@g.us') || id === 'status@broadcast') continue;
      try { await onWA(B, msg, id); }
      catch (e) { console.error(e.message); await sock.sendMessage(id, {text:'Je n’ai pas réussi, réessaie.'}).catch(()=>{}); }
    }
  });
}

async function pollen(path) {
  const r = await fetch('https://gen.pollinations.ai/' + path + (path.includes('?')?'&':'?') + 'key=' + E.IMAGE_KEY);
  if (!r.ok) throw new Error('Pollinations ' + r.status);
  return Buffer.from(await r.arrayBuffer());
}
// Vocaux et images : compris par l'API Gemini
async function understand(data, mime, prompt, owner) {
  return ask([{role:'user', content:[{type:'text',text:prompt},{type:'image_url',image_url:{url:`data:${mime};base64,${data.toString('base64')}`}}]}], owner);
}
const used = new Map();
setInterval(() => used.clear(), 60000);
async function onWA(B, msg, id) {
  const n = (used.get(id)||0)+1; used.set(id,n); if (n > 10) return;
  const owner = !!E.OWNER_NUMBER && (msg.key.remoteJidAlt||id).split('@')[0] === E.OWNER_NUMBER;
  const m = msg.message, send = c => sock.sendMessage(id, c, {quoted:msg});
  if (!chats.has(id)) {
    chats.set(id, []);
    await sock.sendMessage(id, {video: fs.readFileSync('media/bienvenue.mp4'), gifPlayback:true, caption:'Salut 👋 Moi c’est *King Genius* 🍀, une IA spécialisée en informatique et cybersécurité, créée par Mr_king_kayseur.\nÉcris-moi, envoie un vocal ou une photo. Tape /menu pour voir les commandes.'});
    await sock.sendMessage(id, {sticker: fs.readFileSync('media/sticker.webp')});
    if (/^(salut|bonjour|bonsoir|hello|cc|slt)\W*$/i.test(m.conversation || m.extendedTextMessage?.text || '')) return;
  }
  const media = m.audioMessage || m.imageMessage;
  if (media) {
    if (Number(media.fileLength) > 8e6) return send({text:'Fichier trop lourd (8 Mo maximum).'});
    const data = await B.downloadMediaMessage(msg, 'buffer', {});
    const prompt = m.audioMessage ? 'Écoute ce vocal et réponds à la personne.' : (m.imageMessage.caption || 'Décris cette image.');
    return send({text: await understand(data, media.mimetype.split(';')[0], prompt, owner)});
  }
  const text = m.conversation || m.extendedTextMessage?.text;
  if (!text) return;
  const [cmd, ...rest] = text.trim().split(/\s+/), arg = rest.join(' ');
  if (cmd === '/menu') return send({text:'🍀 King Genius\n/image description\n/vocal question\n/musique nom\nTu peux aussi envoyer un vocal ou une photo.'});
  if (cmd === '/image') return send({image: await pollen('image/' + encodeURIComponent(arg) + '?safe=true'), caption:'🍀 ' + arg});
  if (cmd === '/musique') {
    const list = fs.existsSync('music') ? fs.readdirSync('music').filter(f => f.endsWith('.mp3')) : [];
    const f = arg && list.find(x => x.toLowerCase().includes(arg.toLowerCase()));
    return f ? send({audio: fs.readFileSync('music/'+f), mimetype:'audio/mpeg'}) : send({text:'Musiques disponibles :\n' + (list.join('\n') || 'aucune')});
  }
  if (cmd === '/envoyer' && owner) {
    const to = rest[0]?.replace(/\D/g,''), body = rest.slice(1).join(' ');
    if (!to || !body) return send({text:'Format : /envoyer numero message'});
    await sock.sendMessage(to+'@s.whatsapp.net', {text:body});
    return send({text:'Message envoyé.'});
  }
  const q = cmd === '/vocal' ? arg : text;
  const h = [...(chats.get(id)||[]), {role:'user',content:q}].slice(-10);
  const reply = await ask(h, owner);
  chats.set(id, [...h, {role:'assistant',content:reply}]);
  if (cmd === '/vocal') return send({audio: await pollen('audio/' + encodeURIComponent(reply.slice(0,600)) + '?voice=nova'), mimetype:'audio/mpeg'});
  await send({text:reply});
}

app.post('/api/whatsapp', async (req,res) => {
  const { password, phone } = req.body;
  if (!E.ADMIN_PASSWORD || E.ADMIN_PASSWORD.length < 8 || password !== E.ADMIN_PASSWORD) return res.status(403).json({error:'Mot de passe admin incorrect (ou absent de .env).'});
  try {
    if (!sock) await startWA();
    if (sock.authState.creds.registered) return res.json({message:'WhatsApp est déjà connecté.'});
    await new Promise(r => setTimeout(r, 3000));
    const code = await sock.requestPairingCode(String(phone).replace(/\D/g,''));
    res.json({message:'Code de liaison : ' + code});
  } catch (e) { console.error(e); res.status(500).json({error:'Connexion impossible, réessaie.'}); }
});

if (fs.existsSync('session/creds.json')) startWA().catch(console.error);
const port = E.SERVER_PORT || E.PORT || 3000;
app.listen(port, '0.0.0.0', () => console.log('King Genius 🍀 sur le port ' + port));
