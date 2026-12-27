(()=>{
const T=THREE, can=el('canvas');can.id='scene';holo.prepend(can);
document.head.append(el('style','#scene{width:min(330px,92vw);height:44vh;touch-action:none;flex:none}#holo #fig,#holo #base{display:none}.orbe #scene{display:none}#holo{overflow-y:auto;justify-content:flex-start;padding-top:60px}'));
let R;try{R=new T.WebGLRenderer({canvas:can,alpha:true,antialias:true})}catch{sub.textContent='La 3D n’est pas prise en charge ici.';return}
const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,.8,.1,100);cam.position.set(0,.4,9.5);
sc.add(new T.HemisphereLight(0xffffff,0x334466,.9));const dl=new T.DirectionalLight(0xffffff,.7);dl.position.set(3,5,6);sc.add(dl);
const M=c=>new T.MeshStandardMaterial({color:c,roughness:.6});
const add3=(p,g,c,x=0,y=0,z=0)=>{const m=new T.Mesh(g,M(c));m.position.set(x,y,z);p.add(m);return m};
const S=(r,a)=>new T.SphereGeometry(r,32,24,...(a||[])),C=(a,b,h)=>new T.CylinderGeometry(a,b,h,24),B=(x,y,z)=>new T.BoxGeometry(x,y,z),O=(r,t)=>new T.TorusGeometry(r,t,12,40);
const peau=0x8d5a3b,noir=0x141414,maillot=0x7c3aed,short=0x111827;
const moi=new T.Group();sc.add(moi);
add3(moi,C(.66,.46,1.5),maillot);add3(moi,C(.47,.5,.4),short,0,-.85,0);
add3(moi,B(.5,.12,.05),0xfacc15,0,.15,.6);add3(moi,C(.2,.22,.35),peau,0,.85,0);
const tete=new T.Group();tete.position.y=1.45;moi.add(tete);
add3(tete,S(.52),peau).scale.set(.92,1.1,.95);
add3(tete,S(.55,[0,Math.PI*2,0,Math.PI*.34]),noir,0,.08,-.02);
for(const x of[-.18,.18]){add3(tete,S(.075),0xffffff,x,.07,.45);add3(tete,S(.04),0x24140a,x,.07,.52);add3(tete,B(.22,.045,.05),noir,x,.21,.48);add3(tete,S(.11),peau,x*2.7,0,0)}
add3(tete,S(.075),peau,0,-.08,.51);const bouche=add3(tete,B(.26,.07,.05),0x5b1a1a,0,-.28,.45);
const lunettes=new T.Group();tete.add(lunettes);
for(const x of[-.19,.19])add3(lunettes,O(.13,.025),0x22d3ee,x,.07,.56);add3(lunettes,B(.12,.03,.03),0x22d3ee,0,.09,.56);let basses=false;
function membre(x,y,c,long,bout,r=.17){const g=new T.Group();g.position.set(x,y,0);add3(g,C(r,r*.75,long),c,0,-long/2,0);const h=add3(g,S(.17),bout,0,-long-.06,0);moi.add(g);return[g,h]}
const[bg,mg]=membre(-.8,.58,peau,1.25,peau,.19),[bd,md]=membre(.8,.58,peau,1.25,peau,.19);
const[jg,pg]=membre(-.27,-.9,peau,1.3,0xf97316,.22),[jd,pd]=membre(.27,-.9,peau,1.3,0xf97316,.22);
for(const j of[jg,jd])add3(j,C(.25,.23,.6),short,0,-.28,0);
for(const p of[pg,pd])p.scale.set(1.1,.8,1.6);
const voiture=new T.Group();sc.add(voiture);
add3(voiture,B(3.8,.9,1.6),0xd11f3a,0,-1.3,.5);add3(voiture,B(1.9,.12,1.5),0xd11f3a,0,.55,.2);
for(const x of[-.9,.9])add3(voiture,B(.1,1.4,.1),0x222222,x,-.15,.9);
for(const x of[-1.3,1.3]){add3(voiture,C(.45,.45,.3),0x111111,x,-1.8,1.35).rotation.x=Math.PI/2}
const jouet=new T.Group();add3(jouet,S(.22),0xd89b45);add3(jouet,S(.16),0xd89b45,0,.3,0);for(const x of[-.12,.12])add3(jouet,S(.07),0xd89b45,x,.44,0);md.add(jouet);
const micro=new T.Group();add3(micro,C(.05,.05,.4),0x222222,0,.1,0);add3(micro,S(.14),0x9aa4b2,0,.38,0);mg.add(micro);
let act='',t0=0,angle=0,glisse=null;
function fais(a){if(a==='lunettes')basses=!basses;act=a;t0=performance.now()/1000}
can.onpointerdown=e=>glisse=e.clientX;can.onpointerup=can.onpointercancel=()=>glisse=null;
can.onpointermove=e=>{if(glisse!==null){angle+=(e.clientX-glisse)*.012;glisse=e.clientX}};
(function boucle(){
  requestAnimationFrame(boucle);
  if(!main.classList.contains('holo')||main.classList.contains('orbe'))return;
  const w=can.clientWidth,h=can.clientHeight;if(can.width!==w||can.height!==h){R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const t=performance.now()/1000,d=t-t0,auto=act==='voiture';
  moi.position.set(0,.2+Math.sin(t*2)*.03,0);moi.rotation.y=angle;
  bg.rotation.set(0,0,-.12);bd.rotation.set(0,0,.12);jg.rotation.x=jd.rotation.x=0;
  voiture.visible=auto;jg.visible=jd.visible=!auto;jouet.visible=act==='jouet';micro.visible=act==='micro';
  tete.rotation.y=Math.sin(t*.7)*.15;
  bouche.scale.y=parlant?.5+Math.abs(Math.sin(t*14))*1.8:1;
  if(parlant){bd.rotation.z=.5+Math.sin(t*3)*.35;bg.rotation.x=Math.sin(t*2)*.3}
  if(act==='saute'){moi.position.y+=Math.abs(Math.sin(d*5))*.9;bg.rotation.z=-2.4;bd.rotation.z=2.4;if(d>2.5)act=''}
  if(act==='tourne'){moi.rotation.y+=d*4;if(d>Math.PI)act=''}
  if(act==='danse'){moi.position.x=Math.sin(t*5)*.4;bg.rotation.z=-1.5+Math.sin(t*9);bd.rotation.z=1.5+Math.sin(t*9);jg.rotation.x=Math.sin(t*9)*.4;jd.rotation.x=-jg.rotation.x}
  if(act==='salut'){bd.rotation.z=2.6+Math.sin(t*10)*.35;if(d>2.5)act=''}
  if(act==='jouet')bd.rotation.x=-1.3;
  if(act==='micro'){bg.rotation.set(-2.1,0,.55);moi.position.y+=Math.abs(Math.sin(t*6))*.08}
  if(auto){const k=Math.min(d/1.2,1);voiture.position.x=(1-k)*7;moi.position.x=(1-k)*-.5;moi.position.y=.2-.35*k;bg.rotation.x=bd.rotation.x=-1.1*k}
  moi.rotation.x=moi.rotation.z=0;lunettes.position.y+=((basses?-.14:0)-lunettes.position.y)*.15;
  if(act==='pompes'){const p=(Math.sin(d*4)+1)/2;moi.rotation.set(0,0,-1.3);moi.position.set(-.2,-1.1+p*.45,0);bg.rotation.set(0,0,1.3);bd.rotation.set(0,0,1.3);if(d>9)act=''}
  if(act==='sport'){moi.position.y+=Math.abs(Math.sin(d*4))*.35;bd.rotation.x=-2.4+Math.sin(d*8)*.7;jg.rotation.x=Math.sin(d*8)*.5;if(d>6)act=''}
  R.render(sc,cam);
})();
// Commandes vocales ou ecrites, dans l'hologramme
const ordres=[[/lunettes/i,'lunettes','Voilà, mes lunettes.'],[/pompes/i,'pompes','C’est parti pour les pompes. Un, deux, trois !'],[/retourne/i,'tourne','Je me retourne.'],[/saute|sauter/i,'saute','Regarde, je saute !'],[/voiture/i,'voiture','Je monte dans la voiture. On y va !'],[/jouet|nounours/i,'jouet','Voilà mon jouet.'],[/micro|freestyle|chante|rap/i,'micro','Micro en main. Appuie sur enregistrer et lance ton couplet.'],[/dans(e|er)\b/i,'danse','C’est parti, je danse.'],[/tourne/i,'tourne','Je tourne.'],[/salue|coucou/i,'salut','Salut boss !'],[/arrête|descends|stop/i,'','D’accord.']];
const envoie=send;
const cours=/muscu|foot|basket|dunk/i;
send=()=>{
  const q=$('#q').value.trim(),o=main.classList.contains('holo')&&!main.classList.contains('orbe')&&q.length<60&&ordres.find(o=>o[0].test(q));
  if(!o){if(main.classList.contains('holo')&&cours.test(q))fais('sport');return envoie()}
  $('#q').value='';sub.textContent='';fais(o[1]);speak(o[2]);
};
$('#send').onclick=send;
// Studio : instrumentale + ta voix, mixees dans un fichier
let studio=null;
const zone=el('div');holo.append(zone);
const rap=btn('⏺️ Enregistrer mon rap',async()=>{
  if(studio){studio();return}
  try{
    const flux=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}});
    conv=false;rc?.abort();speechSynthesis.cancel();parlant=false;fais('micro');
    const ac=new AudioContext(),dest=ac.createMediaStreamDestination(),son=ac.createGain();
    son.gain.value=.5;son.connect(dest);son.connect(ac.destination);ac.createMediaStreamSource(flux).connect(dest);
    const bruit=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);bruit.getChannelData(0).forEach((_,i,a)=>a[i]=Math.random()*2-1);
    const coup=(quand,vol,dur,f)=>{const g=ac.createGain();g.gain.setValueAtTime(vol,quand);g.gain.exponentialRampToValueAtTime(.001,quand+dur);g.connect(son);
      let s;if(f){s=ac.createOscillator();s.frequency.setValueAtTime(f,quand);s.frequency.exponentialRampToValueAtTime(40,quand+dur)}else{s=ac.createBufferSource();s.buffer=bruit}s.connect(g);s.start(quand);s.stop(quand+dur)};
    let pas=0,prochain=ac.currentTime+.1;const temps=60/90/2;
    const rythme=setInterval(()=>{while(prochain<ac.currentTime+.2){const p=pas++%8;if(p===0||p===3||p===5)coup(prochain,1,.35,150);if(p===2||p===6)coup(prochain,.5,.15);coup(prochain,.12,.04);prochain+=temps}},50);
    const enr=new MediaRecorder(dest.stream),morceaux=[];enr.ondataavailable=e=>morceaux.push(e.data);
    enr.onstop=()=>{const blob=new Blob(morceaux,{type:enr.mimeType}),a=el('audio');a.src=URL.createObjectURL(blob);a.controls=true;zone.textContent='';zone.append(a);btn('Télécharger mon son',()=>save(blob,'king-genius-rap.'+(blob.type.includes('mp4')?'m4a':'webm')),zone)};
    enr.start();rap.textContent='⏹️ Arrêter';
    studio=()=>{clearInterval(rythme);enr.stop();flux.getTracks().forEach(x=>x.stop());setTimeout(()=>ac.close(),300);studio=null;rap.textContent='⏺️ Enregistrer mon rap';fais('');conv=true};
  }catch{sub.textContent='Autorise le micro pour enregistrer.'}
},tools);
new MutationObserver(()=>{if(!main.classList.contains('holo'))studio?.()}).observe(main,{attributes:true});
})();
