document.head.append(el('style',`
html body{background:#000}#burger,#low{display:none!important}
html body #drawer{display:flex;flex-direction:column;flex-wrap:nowrap;position:fixed;top:0;bottom:0;left:0;right:auto;width:min(320px,84vw);max-height:none;overflow-y:auto;background:#1b1d1f;padding:22px 16px 0;gap:4px;z-index:6;transform:translateX(-105%);transition:transform .25s;border-radius:0;border:0}
html body.side #drawer{transform:none;box-shadow:0 0 0 100vmax #0009}
#drawer>*{flex:none}#drawer button{background:none;border:0;text-align:left;padding:12px 10px;font-size:15px}#drawer button:hover{background:#ffffff14}
#drawer .brand{font-size:24px}#cherche{background:#ffffff12;border:0;border-radius:30px;padding:11px 16px;margin:8px 0}
#pied{position:sticky;bottom:0;margin-top:auto;display:flex;justify-content:space-between;background:#1b1d1f;padding:12px 0}
#drawer #pied button{border-radius:30px;padding:12px 22px;background:#10b981;color:#04150e;font-weight:700}
.rond{position:absolute;top:10px;z-index:3;background:#2a2c2e;border-radius:40px;padding:4px;display:flex}
.rond button,html body #dots{position:static;background:none;border:0;font-size:22px;padding:6px 14px}
html body #log{padding-top:74px}html body .user{background:#0b3b2c;border-radius:26px}
footer{font-size:10px}html body #bar{background:#2a2c2e;border:0;box-shadow:none;border-radius:34px;align-items:center;gap:2px}
html body #bar button{background:none;border:0;font-size:20px;padding:8px 11px}
html body #bar #send,html body #bar #vox{background:#10b981;color:#fff;border-radius:50%;width:44px;height:44px;padding:0;text-align:center;flex:none}
.actions{display:flex;gap:4px;margin-top:8px}.actions button{background:none;border:0;opacity:.7;padding:6px 10px}
#orbe{display:none;width:min(260px,66vw);aspect-ratio:1;border-radius:50%;background:linear-gradient(160deg,#10b981 35%,#d1fae5 55%,#67e8f9);background-size:100% 220%;animation:ciel 4s ease-in-out infinite alternate}
.orbe #orbe{display:block}.orbe #fig,.orbe #base,.orbe #holo .chips{display:none}
#orbe.parle{animation:ciel 1s infinite alternate,batt .45s infinite alternate}
@keyframes ciel{to{background-position:0 100%}}@keyframes batt{to{transform:scale(1.09)}}`));
side.id='drawer';
const cherche=el('input');cherche.id='cherche';cherche.placeholder='🔍 Rechercher une discussion';
cherche.oninput=()=>side.querySelectorAll('.item').forEach(i=>i.hidden=!i.textContent.toLowerCase().includes(cherche.value.toLowerCase()));
side.querySelector('.brand').after(cherche);
const item=(t,f)=>{const b=btn(t,f);cherche.after(b);return b};
item('🖼️ Images',()=>{$('#q').value='/image ';$('#q').focus()});
const pied=el('div');pied.id='pied';side.append(pied);
btn('✎ Chat',()=>location.reload(),pied);
btn('KK',()=>[...side.querySelectorAll('button')].find(b=>b.textContent==='Je suis le créateur').click(),pied);
[...side.querySelectorAll('button')].filter(b=>['✕ Fermer','Nouveau chat'].includes(b.textContent)).forEach(b=>b.hidden=true);
document.addEventListener('click',e=>{if(document.body.classList.contains('side')&&!e.target.closest('#drawer,#ouvre,dialog'))document.body.classList.remove('side')});
const gauche=el('div','','rond');gauche.style.left='12px';btn('≡',()=>document.body.classList.add('side'),gauche).id='ouvre';
const droite=el('div','','rond');droite.style.right='12px';btn('✎',()=>location.reload(),droite);droite.append(dots);main.append(gauche,droite);
// Mode vocal avec orbe
const orbe=el('div');orbe.id='orbe';holo.prepend(orbe);
const vox=el('button','ılı');vox.id='vox';vox.setAttribute('aria-label','Mode vocal');bar.append(vox);
const croix=el('button','✕');croix.hidden=true;bar.append(croix);
function fin(){main.classList.remove('holo','orbe');ecoute=false;cur?.abort();maj();window.speechSynthesis?.cancel()}
vox.onclick=()=>{main.classList.add('holo','orbe');ecoute=true;eveil=Date.now()+36e5;maj();speak('Salut boss, je t’écoute.')};
croix.onclick=fin;
setInterval(()=>{
  const vocal=main.classList.contains('orbe'),ecrit=!!$('#q').value.trim()||!!tray.children.length;
  if(vocal&&!main.classList.contains('holo'))main.classList.remove('orbe');
  if(vocal&&ecoute)eveil=Date.now()+36e5;
  orbe.classList.toggle('parle',!!window.speechSynthesis?.speaking);
  croix.hidden=!vocal;vox.hidden=vocal||ecrit;$('#send').hidden=!ecrit;
},300);
$('#q').placeholder='Demander à King Genius';
// Actions sous les reponses
const avant=onReply;
onReply=(q,r)=>{
  avant(q,r);const d=[...$('#log').querySelectorAll('.msg.ai')].pop();if(!d)return;
  const a=el('div','','actions');d.append(a);
  btn('⧉ Copier',()=>navigator.clipboard.writeText(r),a);
  btn('🔊 Écouter',()=>speak(r.replace(/```[\s\S]*?```/g,'')),a);
  if(navigator.share)btn('↗ Partager',()=>navigator.share({text:r}).catch(()=>{}),a);
};
// Compte : email + code, sauvegarde sur le serveur
let profil=null;try{profil=JSON.parse(sessionStorage.profil||localStorage.profil||'null')}catch{}
const initiales=n=>n.trim().split(/[\s_]+/).slice(0,2).map(m=>[...m][0]||'').join('').toUpperCase();
const moi=[...pied.children].find(b=>b.textContent==='KK');
[...side.querySelectorAll('button')].filter(b=>b.textContent==='Je suis le créateur').forEach(b=>b.hidden=true);
function applique(){
  moi.textContent=initiales(profil.nom)+(profil.admin?' 👑':'');
  if(profil.admin)sessionStorage.code=profil.code;else sessionStorage.removeItem('code');
}
async function synchro(envoi){
  const r=await post('/api/compte',{email:profil.email,code:profil.code,nom:profil.nom,chats:envoi?read():undefined});
  if(!envoi){const ids=new Set(r.chats.map(c=>c.id));localStorage.chats=JSON.stringify([...r.chats,...read().filter(c=>!ids.has(c.id))].sort((a,b)=>b.id-a.id).slice(0,30));list()}
  return r;
}
const envoiPost=post;post=(url,corps)=>{if(url==='/api/chat'&&profil?.connu)corps.nom=profil.nom;return envoiPost(url,corps)};
moi.onclick=async()=>{
  if(!confirm('Connecté : '+profil.nom+'. Se déconnecter ?'))return;
  try{await synchro(true)}catch{if(!confirm('Sauvegarde impossible. Te déconnecter quand même et perdre les dernières discussions ?'))return}
  ['profil','chats','project'].forEach(k=>localStorage.removeItem(k));sessionStorage.clear();location.reload();
};
if(profil){applique();synchro().catch(()=>{})}else{
  const d=modal('Bienvenue sur King Genius 🍀');
  const nom=field(d,'Ton nom (nouveau compte)'),email=field(d,'Ton email','input','email'),code=field(d,'Ton code','input','password');
  const case_=(texte)=>{const l=el('label'),c=el('input');c.type='checkbox';c.checked=true;c.style.marginRight='8px';l.append(c,texte);d.append(l);return c};
  const connu=case_('Que l’IA me reconnaisse'),rester=case_('Rester connecté'),msg=el('p');d.append(msg);
  d.addEventListener('cancel',e=>e.preventDefault());
  btn('Continuer',async()=>{
    msg.textContent='Connexion…';
    profil={nom:nom.value.trim(),email:email.value.trim(),code:code.value,connu:connu.checked};
    try{
      const r=await synchro();profil.nom=r.nom;profil.admin=r.admin;
      (rester.checked?localStorage:sessionStorage).profil=JSON.stringify(profil);
      applique();d.close();add('Bienvenue '+profil.nom+(r.admin?', mon créateur 👑':' 🍀'),'ai');
    }catch(e){profil=null;msg.textContent=e.message}
  },d);
  d.showModal();
}
const apres=onReply;onReply=(q,r)=>{apres(q,r);if(profil)synchro(true).catch(()=>{})};
// Theme sobre et professionnel
document.head.append(el('style',`html body{background:#0f1115;font-family:system-ui,sans-serif}html body #bar{background:#1c1f26;border:1px solid #2c313a;border-radius:26px}
.rond{background:#1c1f26;border:1px solid #2c313a}html body #drawer,#pied{background:#15181e}button,.btn,select{font-size:14px;border-radius:12px;padding:8px 14px}
html body .user{background:#242833;border-radius:20px}#hero h1{font-size:26px;color:#e8eaed;background:none}#hero svg{width:64px;height:64px;filter:none}
.chips button{font-size:13px;background:#1c1f26;border-color:#2c313a}pre{border:1px solid #2c313a;font-size:13px}`));
// Conversation vocale : on parle, il repond, puis il reecoute
let conv=false,rc=null,parlant=false,attente=false;
const Reco=window.SpeechRecognition||window.webkitSpeechRecognition;
const langue=el('select');[['fr-FR','Je parle français'],['en-US','I speak English'],['es-ES','Hablo español'],['ar-SA','أتكلم العربية']].forEach(([v,t])=>langue.add(new Option(t,v)));side.insertBefore(langue,pied);
const detecte=()=>'fr-FR';
speak=t=>{
  if(!window.speechSynthesis){sub.textContent=t;return}
  speechSynthesis.cancel();parlant=true;rc?.abort();
  const l=detecte(t),vs=speechSynthesis.getVoices().filter(v=>v.lang.startsWith(l.slice(0,2)));
  const v=vs.find(v=>v.name===voice.value)||vs.find(v=>/thomas|henri|paul|daniel|\bmale|frd|natural/i.test(v.name))||vs[0];
  const bouts=(t.match(/[^.!?\n]+[.!?]*/g)||[t]).filter(x=>x.trim());
  const fini=()=>{parlant=false;fig.classList.remove('parle')};
  bouts.forEach((x,i)=>{const u=new SpeechSynthesisUtterance(x);u.lang=l;if(v)u.voice=v;u.pitch=.9;u.onstart=()=>fig.classList.add('parle');u.onerror=fini;if(i===bouts.length-1)u.onend=fini;speechSynthesis.speak(u)});
  setTimeout(()=>{if(!speechSynthesis.speaking)fini()},4000);
};
function demarre(){
  ecoute=false;cur?.abort();conv=true;
  if(!Reco)sub.textContent='Ce navigateur n’écoute pas. Ouvre le site dans Chrome.';
}
vox.onclick=()=>{main.classList.add('holo','orbe');demarre();speak('Je t’écoute.')};
[...side.querySelectorAll('button')].find(b=>b.textContent==='🔮 Mode hologramme').addEventListener('click',demarre);
oreille.hidden=true;
[orbe,fig].forEach(x=>x.onclick=()=>{speechSynthesis.cancel();parlant=false});
setInterval(()=>{
  if(!main.classList.contains('holo')){conv=false;rc?.abort();return}
  if(parlant&&!speechSynthesis.speaking&&!speechSynthesis.pending)parlant=false;
  if(!conv||rc||parlant||$('#send').disabled||!Reco)return;
  if(attente){attente=false;const d=[...$('#log').querySelectorAll('.msg.ai')].pop();if(d&&!d.querySelector('.actions'))sub.textContent=d.textContent.slice(0,160)}
  const r=rc=new Reco();r.lang=langue.value;
  r.onresult=e=>{const t=e.results[0][0].transcript;sub.textContent='« '+t+' »';$('#q').value=t;attente=true;send()};
  r.onerror=e=>{if(/not-allowed|audio-capture|service/.test(e.error)){conv=false;sub.textContent='Autorise le micro pour ce site dans Chrome.'}};
  r.onend=()=>{if(rc===r)rc=null};
  try{r.start()}catch{rc=null}
},600);
// Connexion du numero WhatsApp de l'IA (admin)
const w=modal('WhatsApp de l’IA'),pw=field(w,'Code admin','input','password'),tel=field(w,'Numéro avec indicatif','input','tel'),rep=el('p');w.append(rep);
btn('Obtenir le code',async()=>{rep.textContent='Patiente…';try{rep.textContent=(await post('/api/whatsapp',{password:pw.value,phone:tel.value})).message}catch(e){rep.textContent=e.message}},w);
btn('Fermer',()=>w.close(),w);
if(profil?.admin)side.insertBefore(el('button','📱 WhatsApp de l’IA'),pied).onclick=()=>w.showModal();
// Apparence
document.head.append(el('style',`html body{background:radial-gradient(70% 45% at 50% -5%,#10b98130,transparent),radial-gradient(45% 40% at 100% 100%,#6366f128,transparent),radial-gradient(#ffffff0d 1px,transparent 1px) 0 0/22px 22px,#0c0e13}
button,.btn{background:#ffffff0d;border:1px solid #ffffff1c;transition:.15s}button:hover{background:#ffffff1a}button:active{transform:scale(.96)}
dialog{border:1px solid #ffffff1c;border-radius:24px;background:#15181e;box-shadow:0 30px 80px #000c}dialog::backdrop{background:#000a;backdrop-filter:blur(6px)}
dialog button{background:linear-gradient(135deg,#10b981,#0891b2);border:0;color:#fff;text-align:center;font-weight:600}dialog label{display:flex;align-items:center;font-size:14px}dialog label input{width:auto}`));
// Hologramme : francais, micro demande des l'entree
langue.value='fr-FR';langue.hidden=true;
const demarreAvant=demarre;demarre=()=>{demarreAvant();navigator.mediaDevices?.getUserMedia({audio:true}).then(f=>f.getTracks().forEach(t=>t.stop())).catch(()=>{conv=false;sub.textContent='Autorise le micro pour ce site.'})};
const parle=speak;speak=t=>{parle(t);setTimeout(()=>{parlant=false;fig.classList.remove('parle')},t.length*100+6000)};
document.head.append(el('style',`html body{background:linear-gradient(135deg,#2a0a5e 0%,#0b1026 45%,#04372f 100%) fixed}
html body #bar{padding:12px 10px;border-radius:30px}html body #q{font-size:17px;min-height:52px;padding:14px 8px}
html body .danse{display:block;width:180px;height:8px;border-radius:9px;background:#ffffff1a;overflow:hidden;position:relative}.danse i{display:none}
.danse:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#8b5cf6,#10b981);animation:rempli 1.6s ease-in-out infinite;transform-origin:left}
@keyframes rempli{0%{transform:scaleX(0)}80%,100%{transform:scaleX(1)}}.mention{font-size:11px;opacity:.6}`));
const mention=el('div','King Genius est une IA et peut faire des erreurs.','mention');$('footer').append(mention);
// Edit video signe, fait dans le telephone
const choix=el('input');choix.type='file';choix.accept='image/*';
choix.onchange=async()=>{
  if(!choix.files[0])return;
  if(!window.MediaRecorder)return add('Ce navigateur ne sait pas créer la vidéo. Essaie Chrome.','ai');
  const titre=prompt('Texte de ton edit','')||'';
  const b=await createImageBitmap(choix.files[0]);choix.value='';
  const c=el('canvas');c.width=720;c.height=1280;const x=c.getContext('2d');
  const enr=new MediaRecorder(c.captureStream(30)),morceaux=[];
  const d=add('Création de ton edit (8 secondes, garde la page ouverte)…','ai');
  enr.ondataavailable=e=>morceaux.push(e.data);
  enr.onstop=()=>{const blob=new Blob(morceaux,{type:enr.mimeType}),v=el('video');v.src=URL.createObjectURL(blob);v.controls=true;v.style.width='220px';d.textContent='';d.append(v);btn('Télécharger',()=>save(blob,'king-genius-edit.'+(blob.type.includes('mp4')?'mp4':'webm')),d)};
  enr.start();const t0=performance.now();
  (function image(){
    const t=(performance.now()-t0)/1000,battement=t%1,k=Math.max(720/b.width,1280/b.height)*(1.05+t*.02+(battement<.15?.12-battement*.8:0));
    x.filter=manga?'grayscale(1) contrast(2.1) brightness(1.1)':Math.floor(t/2)%2?'contrast(1.3) saturate(1.6)':'contrast(1.15) brightness(1.05)';
    x.drawImage(b,(720-b.width*k)/2,(1280-b.height*k)/2,b.width*k,b.height*k);x.filter='none';
    if(battement<.08){x.fillStyle='rgba(255,255,255,.35)';x.fillRect(0,0,720,1280)}
    if(manga){x.fillStyle='#0003';for(let i=0;i<720;i+=14)for(let j=0;j<1280;j+=14)x.fillRect(i,j,3,3);x.strokeStyle='#000';x.lineWidth=5;for(let i=0;i<40;i++){const a=Math.random()*6.29;x.beginPath();x.moveTo(360+Math.cos(a)*520,640+Math.sin(a)*780);x.lineTo(360+Math.cos(a)*900,640+Math.sin(a)*1300);x.stroke()}x.lineWidth=20;x.strokeRect(10,10,700,1260);if(battement<.3){x.font='bold 110px sans-serif';x.fillStyle='#fff';x.strokeText('BOOM!',60,180);x.fillText('BOOM!',60,180)}}
    x.textAlign='center';x.fillStyle='#fff';x.shadowColor='#000';x.shadowBlur=14;
    x.font='bold 58px sans-serif';x.fillText(titre,360,1050,660);x.font='28px sans-serif';x.fillText('King Genius 🍀 by King Kayseur',360,1230);x.shadowBlur=0;
    if(t<8)requestAnimationFrame(image);else enr.stop();
  })();
};
side.insertBefore(el('button','🎬 Edit vidéo'),pied).onclick=()=>choix.click();
// Photo du createur
document.head.append(el('style',`.createur{display:flex;align-items:center;gap:12px;margin:8px 0;font-size:13px}.createur img{width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid #10b981}
#hero .createur{justify-content:center;margin-top:18px}`));
const carte=()=>{const d=el('div','','createur'),i=el('img');i.src='createur.jpg';i.alt='King Kayseur';d.append(i,el('span','Créé par King Kayseur 👑'));return d};
side.querySelector('.brand').after(carte());
$('#hero')?.append(carte());
// Hologramme 3D
const lib=el('script');lib.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
lib.onload=()=>{const s=el('script');s.src='scene3d.js';document.body.append(s)};document.body.append(lib);
// Nettoyage, voix francaise, style et camera
[...side.querySelectorAll('button')].filter(b=>/GitHub|WhatsApp/.test(b.textContent)).forEach(b=>b.remove());
langue.textContent='';[['fr-FR','Français'],['en-US','English'],['ln-CD','Lingala']].forEach(([v,t])=>langue.add(new Option(t,v)));langue.hidden=false;voice.hidden=true;
speak=t=>{
  if(!window.speechSynthesis){sub.textContent=t;return}
  speechSynthesis.cancel();rc?.abort();parlant=true;
  const l=langue.value==='en-US'?'en-US':'fr-FR',vs=speechSynthesis.getVoices().filter(v=>v.lang.replace('_','-').startsWith(l.slice(0,2)));
  const v=vs.find(v=>v.lang.replace('_','-')===l)||vs[0];
  const bouts=(t.replace(/```[\s\S]*?```/g,'').replace(/[*#`]|\p{Extended_Pictographic}/gu,'').match(/[^.!?\n]+[.!?]*/g)||[]).filter(x=>x.trim());
  const fini=()=>{parlant=false;fig.classList.remove('parle')};if(!bouts.length)return fini();
  bouts.forEach((x,i)=>{const u=new SpeechSynthesisUtterance(x);u.lang=l;if(v)u.voice=v;u.rate=.85;u.onerror=fini;if(i===bouts.length-1)u.onend=fini;speechSynthesis.speak(u)});
};
let camera=null;
const vue=el('video');vue.muted=vue.autoplay=vue.playsInline=true;vue.style.cssText='position:absolute;left:12px;top:70px;width:96px;border-radius:14px;z-index:3;border:2px solid #10b981';vue.hidden=true;main.append(vue);
btn('📷 Caméra',async()=>{
  if(camera){camera.getTracks().forEach(t=>t.stop());camera=null;vue.hidden=true;return}
  try{camera=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});vue.srcObject=camera;vue.hidden=false}catch{sub.textContent='Autorise la caméra.'}
},tools);
const poste=post;post=(u,b)=>{
  if(u==='/api/chat'){
    const nom={'en-US':'anglais','ln-CD':'lingala'}[langue.value];
    if(nom)b.messages=b.messages.map((m,i)=>i===b.messages.length-1?{...m,content:m.content+'\n(Réponds en '+nom+'.)'}:m);
    if(camera&&main.classList.contains('holo')&&vue.videoWidth){const c=el('canvas');c.width=640;c.height=640*vue.videoHeight/vue.videoWidth;c.getContext('2d').drawImage(vue,0,0,c.width,c.height);b.image=c.toDataURL('image/jpeg',.7)}
  }
  return poste(u,b);
};
document.head.append(el('style',`html body{background:linear-gradient(160deg,#064e3b 0%,#0b1020 45%,#3b0764 100%) fixed}
html body .msg.user{background:#059669;color:#fff}html body .msg.ai{background:#050608;border:1px solid #ffffff22;border-radius:18px;padding:14px 16px}
.msg.ai:after{content:'King Genius est une IA et peut faire des erreurs.';display:block;font-size:10px;opacity:.5;margin-top:8px}.mention{display:none}
.signature{display:inline-block;margin-top:4px;font:italic 700 15px Sora,sans-serif;background:linear-gradient(90deg,#34d399,#fde68a,#c084fc);-webkit-background-clip:text;color:transparent;border-bottom:2px solid #34d399;padding-bottom:2px}`));
const pieds=$('footer');[...pieds.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());
pieds.append(el('span','Powered by Mr_king_kayseur','signature'));
$('#q').placeholder='Message…';
// Creation : video, musique, manga
let manga=false;
const image_=[...side.querySelectorAll('button')].find(b=>b.textContent==='🖼️ Images');
[['🎞️ Vidéo','/video '],['🎵 Musique / chanson','/musique ']].forEach(([t,c])=>{const b=el('button',t);b.onclick=()=>{$('#q').value=c;$('#q').focus()};image_.after(b)});
const edit_=[...side.querySelectorAll('button')].find(b=>b.textContent==='🎬 Edit vidéo');
edit_.onclick=()=>{manga=false;choix.click()};
const bm=el('button','💥 Edit manga');bm.onclick=()=>{manga=true;choix.click()};image_.after(bm);
const envoyerAvant=send;
send=async()=>{
  const m=$('#q').value.trim().match(/^\/(video|musique)\s+(.+)/i);
  if(!m)return envoyerAvant();
  $('#q').value='';add(m[0],'user');const d=add('Création en cours, cela peut prendre quelques minutes…','ai'),video=m[1].toLowerCase()==='video';
  try{
    const r=await fetch('/api/image?type='+(video?'video':'music')+'&q='+encodeURIComponent(m[2]));
    if(!r.ok)throw Error(await r.text());
    const blob=await r.blob(),lecteur=el(video?'video':'audio');lecteur.src=URL.createObjectURL(blob);lecteur.controls=true;lecteur.style.maxWidth='100%';
    d.textContent='';d.append(lecteur);btn('Télécharger',()=>save(blob,'king-genius.'+(video?'mp4':'mp3')),d);
  }catch(e){d.textContent=e.message}
};
$('#send').onclick=send;
$('.signature').textContent='®ʙʏ ᴍʀ ᴋɪɴɢ ᴋᴀʏsᴇᴜʀ ᴛʜᴇ ɢʟɪᴛᴄʜ ᴅᴇᴠ';
