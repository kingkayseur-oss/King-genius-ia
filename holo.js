document.head.append(el('style',`
body{background:radial-gradient(60% 50% at 10% 0,#7c3aed88,transparent),radial-gradient(50% 50% at 100% 30%,#06b6d477,transparent),radial-gradient(70% 60% at 50% 110%,#10b98177,transparent),#070b1f fixed}
aside{background:#ffffff0d;backdrop-filter:blur(18px);border-right:1px solid #ffffff1a}
button,.btn,select{background:#ffffff12;border-color:#ffffff24}#send{background:linear-gradient(135deg,#34d399,#22d3ee)}
#bar{background:#0b1030cc;border-color:#ffffff33;box-shadow:0 8px 30px #0006}pre{background:#030616}
.user{background:linear-gradient(135deg,#4f46e5aa,#0d9488aa)}dialog{background:#111736;border-color:#ffffff30}
#hero svg{width:128px;height:128px;filter:drop-shadow(0 0 24px #34d399aa)}
#av,aside select:first-of-type{display:none}main{position:relative}
#dots{position:absolute;right:12px;top:10px;z-index:3;font-size:22px;padding:4px 15px}
#menu{position:absolute;right:12px;top:58px;z-index:3;display:grid;gap:6px;background:#111736;padding:8px;border-radius:16px}#menu[hidden]{display:none}
#holo{display:none;flex:1;min-height:0;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:16px}
.holo #holo{display:flex}.holo #log{display:none}
#fig{position:relative;width:min(270px,62vw);aspect-ratio:3/4;max-height:42vh;animation:fl 4s ease-in-out infinite}
#fig img,#fig svg{width:100%;height:100%;object-fit:cover;border-radius:45%;opacity:.88;filter:sepia(1) hue-rotate(140deg) saturate(2.5) drop-shadow(0 0 22px #22d3ee);-webkit-mask:radial-gradient(#000 55%,transparent 72%);mask:radial-gradient(#000 55%,transparent 72%)}
#fig:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 4px,#67e8f933 4px 5px);border-radius:45%}
#base{width:220px;height:26px;border-radius:50%;background:radial-gradient(#67e8f9cc,transparent 70%)}
#fig.parle{animation:pa .4s ease-in-out infinite alternate}#main-hand{position:absolute;right:0;bottom:20%;font-size:44px;animation:wv .5s 6 alternate;z-index:1}
@keyframes fl{50%{transform:translateY(-10px)}}@keyframes pa{to{transform:scale(1.05);filter:brightness(1.4)}}@keyframes wv{to{transform:rotate(35deg)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}`));
const logo='<defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a7f3d0"/><stop offset=".5" stop-color="#10b981"/><stop offset="1" stop-color="#0891b2"/></linearGradient></defs><g fill="url(#lg)"><circle cx="35" cy="35" r="21"/><circle cx="65" cy="35" r="21"/><circle cx="35" cy="65" r="21"/><circle cx="65" cy="65" r="21"/></g><circle cx="50" cy="50" r="23" fill="#0b1030" stroke="#fde68a" stroke-width="2"/><text x="50" y="57" text-anchor="middle" font-size="19" font-weight="700" fill="#fde68a">KG</text>';
if($('#hero svg'))$('#hero svg').innerHTML=logo;
// Menu a 3 points
[...side.querySelectorAll('button')].find(b=>b.textContent==='Rejoindre le dev')?.remove();
const main=$('main'), menu=el('div');menu.id='menu';menu.hidden=true;
const dots=btn('⋮',()=>menu.hidden=!menu.hidden,main);dots.id='dots';dots.setAttribute('aria-label','Menu');main.append(menu);
btn('Contacter le dev',()=>{menu.hidden=true;$('#dev').showModal()},menu);
// Hologramme
const holo=el('div');holo.id='holo';main.insertBefore(holo,$('footer'));
const fig=el('div');fig.id='fig';
const base=el('div');base.id='base';const sub=el('p');holo.append(fig,base,sub);
function show(src){
  if(src){const i=new Image();i.src=src;i.alt='Hologramme';fig.replaceChildren(i)}
  else fig.innerHTML='<svg viewBox="0 0 100 133" fill="#9ee"><circle cx="50" cy="45" r="25"/><path d="M12 133c0-36 17-55 38-55s38 19 38 55z"/><g fill="#046"><circle cx="41" cy="43" r="4"/><circle cx="59" cy="43" r="4"/><path d="M40 56q10 8 20 0z"/></g></svg>';
}
show(localStorage.holo);
function keep(blob){createImageBitmap(blob).then(b=>{const k=Math.min(1,600/Math.max(b.width,b.height)),c=el('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',.8);try{localStorage.holo=d}catch{}show(d);sub.textContent=''})}
const tools=el('div');tools.className='chips';tools.style.marginTop=0;holo.append(tools);
const file=el('input');file.type='file';file.accept='image/*';file.onchange=()=>file.files[0]&&keep(file.files[0]);
btn('Mon image',()=>file.click(),tools);
btn('Le décrire',async()=>{const t=prompt('Décris ton hologramme');if(!t)return;sub.textContent='Création…';const r=await fetch('/api/image?q='+encodeURIComponent('portrait, centered, dark background, '+t));if(r.ok)keep(await r.blob());else sub.textContent='Création impossible : ajoute IMAGE_KEY dans api/_cles.js'},tools);
btn('Quitter',()=>{main.classList.remove('holo');window.speechSynthesis?.cancel()},tools);
function speak(t){
  if(!window.speechSynthesis){sub.textContent=t;return}
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';const v=speechSynthesis.getVoices().find(v=>v.name===voice.value);if(v)u.voice=v;
  u.onstart=()=>fig.classList.add('parle');u.onend=()=>fig.classList.remove('parle');u.onerror=()=>{fig.classList.remove('parle')};speechSynthesis.speak(u);
}
btn('🔮 𝐌𝐎𝐃𝐄 𝐇𝐎𝐋𝐎𝐆𝐑𝐀𝐌𝐌𝐄',()=>{
  main.classList.add('holo');sub.textContent='';
  const h=el('span','👋');h.id='main-hand';holo.append(h);h.style.position='fixed';setTimeout(()=>h.remove(),3000);
  speak('Salut ! Moi, c’est 𝐊𝐈𝐍𝐍𝐆 𝐆𝐄𝐍𝐈𝐔𝐒. De quoi veux-tu parler ?');
});
const before=onReply;
onReply=(q,r)=>{before(q,r);if(main.classList.contains('holo')){const code=r.includes('```');speak(r.replace(/```[\s\S]*?```/g,'').replace(/[*#`]/g,'')+(code?' Le code est dans la discussion, quitte le mode hologramme pour le voir.':''))}};
// Telephone : le panneau s'ouvre avec le bouton ☰
document.head.append(el('style',`#burger{display:none}
@media(max-width:720px){aside{display:none}body.side aside{display:flex;position:fixed;inset:0;max-height:none;width:auto;z-index:4;background:#0b1030f5;align-content:flex-start;overflow:auto}
#burger{display:block;position:absolute;left:12px;top:10px;z-index:3;padding:6px 14px}#log{padding-top:70px}#bar{gap:5px}#bar button{padding:8px 10px}}`));
btn('☰',()=>document.body.classList.add('side'),main).id='burger';
side.addEventListener('click',e=>{if(e.target.closest('button'))document.body.classList.remove('side')});
btn('✕ Fermer',()=>{},side);
$('#q').placeholder='Message…';
btn('🔮 Hologramme',()=>[...side.querySelectorAll('button')].find(b=>b.textContent==='🔮 Mode hologramme').click(),menu).addEventListener('click',()=>menu.hidden=true);
// Menu en bas, sans terminal
[...side.querySelectorAll('button')].find(b=>b.textContent==='Terminal')?.remove();
$('#burger').remove();
const open=btn('☰ Menu',()=>document.body.classList.toggle('side'),$('footer'));open.id='low';
document.head.append(el('style',`#low{display:none}
@media(max-width:720px){#low{display:block;margin:0 auto 6px;padding:7px 26px;border-radius:30px}#log{padding-top:60px}
body.side aside{display:grid;grid-template-columns:1fr 1fr;gap:10px;top:auto;max-height:78dvh;border-radius:28px 28px 0 0;border-top:2px solid #34d399;padding:20px;box-shadow:0 -12px 40px #000a}
body.side aside .brand,body.side aside select,body.side aside .item{grid-column:1/-1}
body.side aside button{text-align:center;padding:16px 8px;border-radius:18px;background:linear-gradient(135deg,#4f46e555,#0d948855)}}
#fig.prof{width:min(230px,58vw);aspect-ratio:2/3;max-height:46vh;animation:none}
#fig.prof svg{opacity:1;filter:drop-shadow(0 0 14px #22d3ee);mask:none;-webkit-mask:none;border-radius:0}#fig.prof:after{display:none}
.arm,.leg,.mouth{transform-box:fill-box;transform-origin:50% 0}.mouth{transform-origin:center}
.parle.prof{animation:walk 5s ease-in-out infinite!important}.parle .mouth{animation:mo .22s infinite alternate}
.parle .arm{animation:ge 1.3s ease-in-out infinite alternate}.parle .arm.r{animation:gr 1s ease-in-out infinite alternate}
.parle .leg{animation:le .5s ease-in-out infinite alternate}.parle .leg.r{animation-direction:alternate-reverse}
@keyframes walk{25%{transform:translateX(-32px)}75%{transform:translateX(32px)}}@keyframes mo{from{transform:scaleY(.3)}to{transform:scaleY(1.5)}}
@keyframes ge{to{transform:rotate(30deg)}}@keyframes gr{to{transform:rotate(-70deg)}}@keyframes le{from{transform:rotate(7deg)}to{transform:rotate(-7deg)}}`));
const PROF=`<svg viewBox="0 0 200 300" role="img" aria-label="Professeur King Genius">
<g class="leg"><path d="M74 185h24l-3 95H78z" fill="#1e293b"/><ellipse cx="83" cy="283" rx="17" ry="8" fill="#111"/></g>
<g class="leg r"><path d="M102 185h24l-4 95h-17z" fill="#1e293b"/><ellipse cx="117" cy="283" rx="17" ry="8" fill="#111"/></g>
<g class="arm"><path d="M68 102L44 172l15 6 22-58z" fill="#243b6b"/><circle cx="51" cy="180" r="10" fill="#a5694a"/></g>
<g class="arm r"><path d="M132 102l24 70-15 6-22-58z" fill="#243b6b"/><circle cx="149" cy="180" r="10" fill="#a5694a"/></g>
<path d="M63 108q5-17 37-17t37 17l-7 82H70z" fill="#2d4a85"/><path d="M84 93l16 58 16-58z" fill="#fff"/><path d="M96 98h8l5 36-9 11-9-11z" fill="#10b981"/>
<rect x="90" y="76" width="20" height="20" fill="#935a3d"/><circle cx="68" cy="55" r="6" fill="#a5694a"/><circle cx="132" cy="55" r="6" fill="#a5694a"/>
<ellipse cx="100" cy="55" rx="31" ry="34" fill="#a5694a"/><path d="M76 70q24 30 48 0-4 24-24 24T76 70z" fill="#21150f"/>
<path d="M68 42q2-34 32-34t32 34z" fill="#111827"/><path d="M98 36q34-5 48 8-24 2-48 0z" fill="#10b981"/>
<g fill="none" stroke="#0b0f19" stroke-width="2.5"><circle cx="86" cy="54" r="10"/><circle cx="114" cy="54" r="10"/><path d="M96 54h8M76 52l-8-2M124 52l8-2"/></g>
<g fill="#1a0f0a"><circle cx="86" cy="54" r="3"/><circle cx="114" cy="54" r="3"/></g><path d="M100 57l-4 12h8" fill="none" stroke="#7d472e" stroke-width="2"/>
<ellipse class="mouth" cx="100" cy="78" rx="9" ry="3" fill="#7f1d1d"/></svg>`;
const image=show;
show=src=>{fig.classList.toggle('prof',!src);if(src)image(src);else fig.innerHTML=PROF};
show(localStorage.holo);
btn('Le prof',()=>{delete localStorage.holo;show()},tools);
// Hologramme photo (image fixe) et voix d'homme si l'appareil en a une
document.head.append(el('style',`#fig img{filter:brightness(1.5) sepia(.5) hue-rotate(150deg) saturate(1.8) drop-shadow(0 0 22px #22d3ee)}`));
show(localStorage.holo||'lui.jpg');
btn('La photo',()=>{delete localStorage.holo;show('lui.jpg')},tools);
speak=t=>{
  if(!window.speechSynthesis){sub.textContent=t;return}
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(t),all=speechSynthesis.getVoices();u.lang='fr-FR';u.pitch=.85;u.rate=1;
  const v=all.find(v=>v.name===voice.value)||all.find(v=>/^fr/.test(v.lang)&&/thomas|henri|paul|daniel|nicolas|frb|frd|\bmale/i.test(v.name));if(v)u.voice=v;
  u.onstart=()=>fig.classList.add('parle');u.onend=u.onerror=()=>fig.classList.remove('parle');speechSynthesis.speak(u);
};
// Pieces jointes avec apercu
$('#clip').style.display=pb.style.display='none';
let items=[];
const tray=el('div');tray.style.cssText='display:flex;gap:8px;overflow-x:auto;margin-bottom:6px';bar.before(tray);
const media=(f,url,w)=>{
  if(f.type.startsWith('image/')){const i=el('img');i.src=url;i.alt=f.name;i.style.cssText='width:'+w+';max-height:220px;object-fit:cover;border-radius:12px;display:block';return i}
  if(f.type.startsWith('audio/')){const d=el('div','🎵 '+f.name),a=el('audio');a.src=url;a.controls=true;a.style.cssText='display:block;width:220px;max-width:100%';d.append(a);return d}
  return el('span','📄 '+f.name);
};
function draw(){tray.textContent='';items.forEach((x,n)=>{const c=el('div');c.style.cssText='flex:none;display:flex;gap:4px;align-items:start';c.append(media(x.f,x.url,'64px'));btn('✕',()=>{items.splice(n,1);draw()},c).style.padding='2px 8px';tray.append(c)})}
const pick=el('input');pick.type='file';pick.multiple=true;pick.accept='image/*,audio/*,.zip,.js,.json,.py,.html,.css,.txt,.md';
pick.onchange=()=>{for(const f of pick.files)items.push({f,url:URL.createObjectURL(f)});pick.value='';draw()};
const plus=el('button','＋');plus.setAttribute('aria-label','Ajouter un fichier');plus.onclick=()=>pick.click();bar.prepend(plus);
// Dictee en direct : on relit puis on envoie
let rec=null;
function stop(){const r=rec;rec=null;r?.abort();mic.textContent='🎤'}
mic.onclick=()=>{
  if(rec)return stop();
  const S=window.SpeechRecognition||window.webkitSpeechRecognition;if(!S)return add('Dictée non prise en charge ici. Essaie Chrome.','ai');
  let done=$('#q').value;
  const r=rec=new S();r.lang='fr-FR';r.interimResults=true;mic.textContent='⏹️';
  r.onresult=e=>{let t='',fin=false;for(const x of e.results){t+=x[0].transcript;fin=x.isFinal}$('#q').value=(done+' '+t).trim();if(fin)done=$('#q').value};
  r.onerror=e=>{if(e.error!=='no-speech'){stop();add('Micro indisponible : autorise-le dans le navigateur.','ai')}};
  r.onend=()=>{if(rec===r)try{r.start()}catch{stop()}};r.start();
};
const envoyer=send;
send=async()=>{
  if($('#send').disabled)return;stop();
  const list=items;items=[];draw();
  let photo=null;
  for(const {f} of list){
    if(f.type.startsWith('image/')&&!photo){const b=await createImageBitmap(f),k=Math.min(1,1024/Math.max(b.width,b.height)),c=el('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.8)}
    else if(!/^(image|audio)\//.test(f.type))await $('#file').onchange({target:{files:[f],value:''}});
  }
  const text=$('#q').value.trim();
  if(!text&&!list.length)return;
  const onlyMusic=!text&&list.length&&list.every(x=>x.f.type.startsWith('audio/'));
  let bubble;
  if(onlyMusic)bubble=add('','user');
  else{window.pic=photo;if(!text)$('#q').value=photo?'Décris cette image.':'Regarde ce fichier.';envoyer();bubble=[...document.querySelectorAll('.msg.user')].pop()}
  list.forEach(x=>bubble.append(media(x.f,x.url,'100%')));$('#log').scrollTop=1e9;
};
$('#send').onclick=send;
// Photo reelle uniquement, et appel vocal « Genius »
[...tools.children].find(b=>b.textContent==='Le prof')?.remove();
const reel=show;show=src=>reel(src||'lui.jpg');
let ecoute=false,cur=null,eveil=0;
const oreille=btn('👂 Appeler Genius',()=>{ecoute=!ecoute;if(!ecoute)cur?.abort();maj()},tools);
function maj(){oreille.textContent=ecoute?'👂 J’écoute « Genius »':'👂 Appeler Genius'}
function entendu(t){
  const appel=/g[eé]niu?s|génie|genious/i.test(t);
  if(!appel&&Date.now()>eveil)return;
  eveil=Date.now()+40000;
  const reste=t.replace(/g[eé]niu?s|génie|genious/ig,'').replace(/^[\s,!.]+|[\s,!.?]+$/g,'');
  if(/fils de (k|c)(ay|ai|al|a)[sz]/i.test(t))return speak('Oui, c’est moi, je suis le fils de Kayseur.');
  if(!reste||/^(salut|bonjour|bonsoir|hey|yo)( ça va)?$/i.test(reste))return speak('Salut boss, comment tu vas ? Qu’est-ce qu’on fait aujourd’hui ? Je peux discuter, t’aider pour tes devoirs ou te poser un rap.');
  $('#q').value=reste;send();
}
setInterval(()=>{
  const S=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!main.classList.contains('holo')){if(ecoute){ecoute=false;maj()}cur?.abort();return}
  if(window.speechSynthesis?.speaking||$('#send').disabled){cur?.abort();return}
  if(!ecoute||cur||!S)return;
  const r=cur=new S();r.lang='fr-FR';
  r.onresult=e=>entendu(e.results[0][0].transcript);
  r.onerror=e=>{if(/not-allowed|audio-capture/.test(e.error)){ecoute=false;maj();sub.textContent='Autorise le micro dans Chrome.'}};
  r.onend=()=>{if(cur===r)cur=null};
  try{r.start()}catch{cur=null}
},700);
mic.addEventListener('click',()=>{ecoute=false;cur?.abort();maj()});
btn('🎤 Rap battle',()=>{$('#q').value='Fais-moi un couplet de rap battle original, court et en français.';send()},tools);
// Barre fixe en bas, seuls les messages defilent
document.head.append(el('style',`html,body{overflow:hidden;overscroll-behavior:none}body{position:fixed;inset:0;height:100dvh}
main{min-height:0;height:100%}#log{min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}footer{flex:none}
.danse{display:flex;gap:14px;font-size:38px}.danse i{font-style:normal;animation:dz .45s ease-in-out infinite alternate}.danse i+i{animation-delay:.22s}
@keyframes dz{from{transform:rotate(-14deg)}to{transform:rotate(14deg) translateY(-8px)}}`));
new MutationObserver(()=>{
  for(const d of $('#log').querySelectorAll('.msg.ai')){
    if(!d.textContent.startsWith('King Genius réfléchit')||d.querySelector('.danse'))continue;
    const fichier=history.at(-1)?.content.includes('Fichier joint');
    const etapes=[fichier?'Lecture du fichier…':'Lecture de ton message…','Réflexion…','Rédaction de la réponse…','Encore un instant…'];
    const box=el('div','', 'danse'),t=el('small',etapes[0]);box.append(el('i','</>'),el('i','¤'));d.append(box,t);
    let n=0;const minuteur=setInterval(()=>{if(!t.isConnected)return clearInterval(minuteur);t.textContent=etapes[n=Math.min(n+1,etapes.length-1)]},1800);
  }
}).observe($('#log'),{childList:true});
