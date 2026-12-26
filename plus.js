const css=el('style',`aside{overflow:auto;max-height:100dvh}@media(max-width:720px){aside{max-height:34dvh}}
#av{position:fixed;right:14px;top:14px;width:84px;text-align:center;font-size:52px;pointer-events:none}#av b{display:inline-block}#hand{position:absolute;right:-6px;bottom:0;font-size:26px;opacity:0;display:inline-block}
.talk b{animation:t .35s infinite alternate}.wave #hand{opacity:1;animation:w .4s 6 alternate}
@keyframes t{to{transform:translateY(-6px) scale(1.08)}}@keyframes w{to{transform:rotate(35deg)}}
.item{font-size:13px;white-space:nowrap;overflow:hidden;min-height:42px}select{font:inherit;padding:8px;border-radius:12px;background:#12301f;color:#e9f5ee;width:100%}
dialog input,dialog textarea{border:1px solid #2b6045;border-radius:12px}`);document.head.append(css);
const side=$('aside'), btn=(t,f,p=side)=>{const b=el('button',t);b.onclick=f;p.append(b);return b};
const read=()=>{try{return JSON.parse(localStorage.chats||'[]')}catch{return[]}};
let current=Date.now(), project=localStorage.project||'';
const av=el('div');av.id='av';av.innerHTML='<b>🤖</b><span id="hand">👋</span>';document.body.append(av);
const pickAv=el('select');['🤖','🧑🏾','👩🏾','🦁','🍀'].forEach(a=>pickAv.add(new Option('Avatar '+a,a)));
pickAv.onchange=()=>{av.querySelector('b').textContent=localStorage.av=pickAv.value};
if(localStorage.av){pickAv.value=localStorage.av;pickAv.onchange()}
const voice=el('select');voice.add(new Option('Voix coupée',''));
const voices=()=>{voice.length=1;speechSynthesis.getVoices().filter(v=>/^(fr|en)/.test(v.lang)).forEach(v=>voice.add(new Option(v.name,v.name)))};
if(window.speechSynthesis){voices();speechSynthesis.onvoiceschanged=voices}
side.append(pickAv,voice);
function onReply(q,r){
  if(/salut|bonjour|bonsoir|hello/i.test(q)){av.classList.remove('wave');void av.offsetWidth;av.classList.add('wave')}
  if(voice.value){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(r.replace(/```[\s\S]*?```/g,''));u.voice=speechSynthesis.getVoices().find(v=>v.name===voice.value);u.onstart=()=>av.classList.add('talk');u.onend=u.onerror=()=>av.classList.remove('talk');speechSynthesis.speak(u)}
  const all=read().filter(c=>c.id!==current);
  all.unshift({id:current,project,title:history[0].content.slice(0,30),messages:history});
  try{localStorage.chats=JSON.stringify(all.slice(0,30))}catch{}
  list();
}
const saved=el('div');saved.style.display='contents';
function list(){
  saved.textContent='';
  read().forEach(c=>btn((c.project?'📁 '+c.project+' : ':'💬 ')+c.title,()=>{
    current=c.id;project=c.project;history.length=0;$('#log').textContent='';
    c.messages.forEach(m=>{history.push(m);add(m.content.split('\n\nFichier joint')[0],m.role==='user'?'user':'ai')});
  },saved).className='item');
}
btn('Nouveau projet',()=>{const n=prompt('Nom du projet (vide = aucun)',project);if(n===null)return;project=localStorage.project=n.trim();current=Date.now();history.length=0;$('#log').textContent='';add('Projet actif : '+(project||'aucun'),'ai')});
btn('Je suis le créateur',()=>{const c=prompt('Code créateur');if(c){sessionStorage.code=c;add('Code enregistré. Il sera vérifié par le serveur.','ai')}});
function modal(title){const d=el('dialog');d.append(el('h3',title));document.body.append(d);return d}
const field=(d,ph,tag='input',type)=>{const i=el(tag);i.placeholder=ph;if(type)i.type=type;d.append(i);return i};
// Terminal JavaScript isolé dans le navigateur
const term=modal('Terminal JavaScript'), code=field(term,'console.log(2+2)','textarea'), out=el('pre');
btn('Exécuter',()=>{
  out.textContent='';
  const url=URL.createObjectURL(new Blob(['console.log=(...a)=>postMessage(a.join(" "));onmessage=e=>{try{(0,eval)(e.data)}catch(x){postMessage(String(x))}}']));
  const w=new Worker(url);w.onmessage=e=>out.textContent+=e.data+'\n';w.postMessage(code.value);setTimeout(()=>w.terminate(),5000);
},term);term.append(out);btn('Fermer',()=>term.close(),term);btn('Terminal',()=>term.showModal());
// GitHub : le jeton reste dans le navigateur
const g=modal('Mon GitHub'), tok=field(g,'Jeton GitHub','input','password'), repo=field(g,'pseudo/depot'), name=field(g,'Nouveau nom ou chemin du fichier'), body=field(g,'Contenu du fichier','textarea'), res=el('pre');
async function gh(path,method='GET',data){
  const r=await fetch('https://api.github.com'+path,{method,headers:{Authorization:'Bearer '+tok.value},body:data&&JSON.stringify(data)});
  const j=await r.json();if(!r.ok){const e=Error(j.message);e.status=r.status;throw e}return j;
}
const act=(label,fn)=>btn(label,async()=>{res.textContent='…';try{res.textContent=await fn()}catch(e){res.textContent='Erreur : '+e.message}},g);
act('Voir mes dépôts',async()=>(await gh('/user/repos?sort=updated')).map(r=>r.full_name).join('\n'));
act('Créer un dépôt privé',async()=>confirm('Créer '+name.value+' ?')?(await gh('/user/repos','POST',{name:name.value,private:true})).html_url:'Annulé');
act('Renommer le dépôt',async()=>confirm('Renommer '+repo.value+' en '+name.value+' ?')?(await gh('/repos/'+repo.value,'PATCH',{name:name.value})).html_url:'Annulé');
act('Ajouter ou remplacer le fichier',async()=>{
  if(!confirm('Écrire '+name.value+' dans '+repo.value+' ?'))return 'Annulé';
  const p='/repos/'+repo.value+'/contents/'+name.value.split('/').map(encodeURIComponent).join('/');
  let sha;try{sha=(await gh(p)).sha}catch(e){if(e.status!==404)throw e}
  await gh(p,'PUT',{message:'Mise à jour par King Genius',content:btoa(String.fromCharCode(...new TextEncoder().encode(body.value))),sha});return 'Fichier envoyé';
});
g.append(res);btn('Fermer',()=>g.close(),g);btn('GitHub',()=>g.showModal());
side.append(saved);list();
// Image et micro
const bar=$('#bar'), img=el('input');img.type='file';img.accept='image/*';
img.onchange=async()=>{if(!img.files[0])return;const b=await createImageBitmap(img.files[0]),k=Math.min(1,1024/Math.max(b.width,b.height)),c=el('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);window.pic=c.toDataURL('image/jpeg',.8);pb.textContent='✅';img.value=''};
const pb=el('button','🖼️');pb.onclick=()=>img.click();
const mic=el('button','🎤');mic.onclick=()=>{const S=window.SpeechRecognition||window.webkitSpeechRecognition;if(!S)return add('Micro non pris en charge par ce navigateur. Essaie Chrome.','ai');const r=new S();r.lang='fr-FR';mic.textContent='🔴';r.onresult=e=>{$('#q').value=e.results[0][0].transcript;send()};r.onend=()=>mic.textContent='🎤';r.start()};
bar.insertBefore(pb,$('#q'));bar.insertBefore(mic,$('#send'));
$('#send').addEventListener('click',()=>pb.textContent='🖼️');
$('#send').textContent='➤';
// Proposition WhatsApp, une fois par visite
if(NUMERO_IA && !sessionStorage.choix){
  const d=el('div');d.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;max-width:440px;margin:auto;background:#12301f;border:1px solid #6ee7a0;border-radius:20px;padding:16px;display:grid;gap:10px;z-index:5';
  d.append(el('p','Veux-tu continuer la discussion sur WhatsApp ?'));
  const close=()=>{sessionStorage.choix=1;d.remove()};
  btn('Accepter',()=>{close();location.href='https://wa.me/'+NUMERO_IA+'?text=Salut'},d);
  btn('Annuler, rester sur le site',close,d);document.body.append(d);
}
