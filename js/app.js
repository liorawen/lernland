import{SERVER,D,lies,leg,merke,abgleich,anmelden,geraet,fingerabdruck,alleKinder,aktivesKind,wechsle,neuesKind,kindWeg,pinFuerAlle,wochenGemeinsam,mediumLokal,medien,inhaltLokal,sicherung,einspielen,LAGER}from'./netz.js';
import{h,tu,sicher,fehler,melde}from'./ui.js';
import{verwaltung,verkleinern}from'./verwalten.js';
import{sage,stopp,klang,warte}from'./ton.js';
import{tag,plusTage,woche,summe,antwort,auswahl,uebungstage,wocheGeschafft,batzenJahr,geld,verbraucht,fortschritt,spass,MAX_BATZEN_JAHR,SCHLAF_TAGE,TAGE_WOCHE,ZIEL_WOCHEN}from'./stand.js';
const app=document.getElementById('app'),INHALT=await fetch('content/themen.json').then(r=>r.json());
// Beim allerersten Öffnen liefert der Hintergrunddienst eigene Bilder noch nicht aus, dann kommen sie direkt aus dem Lager.
const ausLager=async(i,n)=>{const r=await(await caches.open(LAGER)).match(n);if(r)i.src=URL.createObjectURL(await r.blob())};
const bild=(n,c='')=>{const direkt=!SERVER&&n.startsWith('medien/')&&!navigator.serviceWorker?.controller,i=h('img'+c,{src:direkt?'data:,':n.includes('/')?n:`img/${n}.webp`,alt:'',draggable:false});if(direkt)ausLager(i,n);return i};
const zeige=(kl,...k)=>{app.className=kl;app.replaceChildren(...k.flat(9).filter(Boolean));scrollTo(0,0)};
const rund=(svg,label,f)=>h('button.rund',{svg,'aria-label':label,tipp:f});
const mische=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let wo='';

/* Bildschirmzeit */
const limit=()=>Math.min(30,Math.max(5,+D.stand.einst.limit||15))*60,rest=()=>limit()-verbraucht(D.stand),fertig=()=>rest()<=0;
let letzteBeruehrung=Date.now(),letzterTakt=Date.now();
for(const e of['pointerdown','keydown'])addEventListener(e,()=>letzteBeruehrung=Date.now(),true);
const zaehlt=()=>['haus','runde','album','glas','preis'].includes(wo);
setInterval(()=>{const j=Date.now(),d=Math.min(5,Math.round((j-letzterTakt)/1000));letzterTakt=j;
 if(document.visibilityState!=='visible')return;
 if(wo==='schlaf'&&!fertig())return haus();
 if(!zaehlt()||j-letzteBeruehrung>60000)return;const t=tag(),o=(D.stand.tage[t]??={});o[geraet]=(o[geraet]||0)+d;if(o[geraet]%10<d)merke();
 if(fertig()&&['haus','album','glas'].includes(wo))schlafen()},1000);

/* Anmelden und Einrichten (mit den Eltern) */
function codeSeite(){wo='code';const f=h('input.feld',{placeholder:'abcd-efgh-jkmn',autocapitalize:'none',autocomplete:'off',spellcheck:false,'aria-label':'Zugangscode',maxLength:40}),m=h('p.fehler',{role:'alert'}),b=h('button.gross',{type:'submit'},'Weiter');
 zeige('wiese',h('form.mitte',{},bild('z_maskottchen','.motiv'),h('h1',{},'Willkommen im Lernland'),h('p',{},'Für die Eltern: Bitte gebt den Zugangscode vom Götti ein.'),f,m,b));
 app.firstChild.addEventListener('submit',async e=>{e.preventDefault();b.disabled=true;m.textContent='';try{if(await anmelden(f.value)==='goetti')location.href='goetti';else{D.stand.profil.name&&!brauchtPin()?haus(true):start()}}catch(x){m.textContent=x.status?x.message:'Keine Verbindung. Für die erste Anmeldung braucht es Internet.';b.disabled=false}})}
const pinHash=(salz,p)=>fingerabdruck(salz+':'+p);
const brauchtPin=()=>!D.stand.einst.pin||(D.server.pinNeu||0)>(D.stand.einst.pinT||0);
function pinFeld(titel,text,ok,zurueck){let p='';const pk=h('div.punkte',{'aria-live':'polite'}),m=h('p.fehler',{role:'alert'}),mal=()=>pk.textContent='●'.repeat(p.length)+'○'.repeat(4-p.length);mal();
 const taste=z=>h('button',{type:'button',tipp:async()=>{if(p.length>=4)return;p+=z;mal();if(p.length===4){const f=await ok(p);p='';if(f){m.textContent=f;mal()}}}},z);
 zeige('wiese',h('div.kopf',{},h('span.lücke'),zurueck&&rund('zu','Zurück',zurueck)),h('div.mitte',{},h('h1',{},titel),h('p',{},text),pk,m,h('div.pin',{},'123456789'.split('').map(taste),h('span'),taste('0'),h('button',{type:'button','aria-label':'Löschen',tipp:()=>{p=p.slice(0,-1);mal()}},'←'))))}
function pinSetzen(danach){wo='pin';let erste;const frage=()=>pinFeld(erste?'PIN wiederholen':'Eltern-PIN wählen',erste?'Bitte nochmals eingeben.':'Mit diesen vier Ziffern ändert nur ihr die Bildschirmzeit.',async p=>{if(!erste){erste=p;frage();return}if(p!==erste){erste=null;frage();app.querySelector('.fehler').textContent='Die beiden PIN waren verschieden.';return}
  const salz=crypto.randomUUID(),t=Date.now();D.stand.einst={...D.stand.einst,salz,pin:await pinHash(salz,p),pinT:Math.max(t,D.server.pinNeu||0),t};merke();pinFuerAlle();danach()});frage()}
function profilSeite(){wo='profil';let tier=D.stand.profil.avatar||INHALT.avatare[0];const f=h('input.feld',{placeholder:'Vorname',maxLength:16,autocomplete:'off','aria-label':'Vorname',value:D.stand.profil.name||''}),b=h('button.gross',{type:'submit'},'Los!');b.disabled=!f.value.trim();f.addEventListener('input',()=>b.disabled=!f.value.trim());
 const g=h('div.tiere12'),eigene=[...new Set([tier.startsWith('medien/')&&tier,...(D.server.inhalt.seiten||[]).flatMap(s=>s.bilder.map(b=>'medien/'+b.id))])].filter(Boolean);
 const foto=!SERVER&&h('label.eigenbild',{},'Eigenes Bild wählen',h('input',{type:'file',accept:'image/*',id:'eigenbild',onchange:tu(async e=>{const d=e.currentTarget.files[0];if(!d)return;tier='medien/'+await mediumLokal(await verkleinern(d,480));eigene.unshift(tier);klang('tipp');mal()})}));
 const mal=()=>g.replaceChildren(...[...eigene,...INHALT.avatare].map((a,i)=>h('button.platz'+(i<eigene.length?'.foto':'')+(a===tier?'.gold':''),{type:'button','aria-label':i<eigene.length?'eigenes Bild '+(i+1):a.replace('z_',''),'aria-pressed':String(a===tier),tipp:()=>{tier=a;klang('tipp');mal()}},bild(a))));mal();
 zeige('wiese',h('form.mitte',{},h('h1',{},'Wie heisst du?'),f,b,foto,g));sage('s/wer_bist');
 app.firstChild.addEventListener('submit',e=>{e.preventDefault();D.stand.profil={id:D.stand.profil.id||crypto.randomUUID(),name:f.value.trim(),avatar:tier,t:Date.now()};merke();haus(true)})}
const installiert=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;let einladung=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();einladung=e;if(wo==='installieren')installieren()});
function installieren(){wo='installieren';const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),z=(n,t)=>h('div.zeile',{},h('b.nummer',{},n),h('span',{stil:'flex:1;text-align:left'},t));
 zeige('wiese',h('div.mitte',{},bild('z_maskottchen','.motiv'),h('h1',{},'Lernland installieren'),h('div.block',{stil:'font-size:19px'},ios?[z('1','Diese Seite in Safari öffnen.'),z('2','Das Teilen-Symbol antippen, je nach iPhone zuerst die drei Punkte.'),z('3','«Zum Home-Bildschirm» wählen.'),z('4','Lernland über das neue Symbol öffnen.')]:einladung?h('p',{},'Die App kommt als Symbol auf euren Startbildschirm.'):[z('1','Diese Seite in Chrome öffnen.'),z('2','Oben rechts die drei Punkte antippen.'),z('3','«App installieren» oder «Zum Startbildschirm hinzufügen» wählen.')]),
  !ios&&einladung&&h('button.gross',{tipp:async()=>{const e=einladung;einladung=null;e.prompt();await e.userChoice;installieren()}},'Installieren'),h('button.still',{tipp:()=>{leg('imBrowser',true);start()}},'Nur im Browser ausprobieren')))}
function werSpielt(){wo='wer';zeige('wiese',h('div.mitte',{},h('h1',{},'Wer spielt?'),h('div.wahl3',{stil:'grid-template-columns:1fr 1fr'},alleKinder().map(x=>h('button.karte',{tipp:()=>{klang('tipp');wechsle(x.k);D.stand.profil.name?haus(true):profilSeite()}},bild(x.stand.profil.avatar||'fuchs'),x.stand.profil.name||'Neu')))))}
function start(){if(!SERVER&&!D.stand.profil.name&&!installiert()&&!lies('imBrowser'))return installieren();if(SERVER&&!D.angemeldet&&!D.stand.profil.name)return codeSeite();if(alleKinder().length>1&&D.stand.einst.pin)return werSpielt();if(brauchtPin()&&!D.stand.einst.pin)return pinSetzen(start);if(!D.stand.profil.name)return profilSeite();haus(true)}

/* Startseite */
const themen=()=>[...INHALT.themen,...(D.server.inhalt.themen||[]).filter(t=>t.karten.length>=2).map(t=>({...t,modus:'eigen',farbe:'#17324d'}))];
function insel(t){if(t.modus==='eigen')return h('span',{stil:'--f:'+t.farbe},bild('medien/'+(t.bild||t.karten[0].bild),'.voll'));if(t.form)return h('span',{stil:'--f:'+t.farbe},form(t.form,'#ffcf33',72));return h('span',{stil:'--f:'+t.farbe},t.icon?bild(t.icon):t.zeichen)}
function haus(gruss){if(offeneWoche())return fertig()?preisDann(schlafen):preisDann(()=>haus());if(fertig())return schlafen();wo='haus';
 const p=fortschritt(D.stand,themen()),pf=D.stand.profil;
 zeige('wiese',h('div.kopf',{},h('button.hallo',{'aria-label':pf.name,tipp:()=>alleKinder().length>1&&werSpielt()},bild(pf.avatar),pf.name),h('span.lücke'),rund('schloss','Für die Eltern',elternTor)),
  h('div.zeit',{role:'img','aria-label':`Noch ${Math.ceil(rest()/60)} Minuten`},h('i',{stil:`width:${100*rest()/limit()}%`})),
  h('div.themen',{},themen().map((t,i)=>{const k=D.stand.karten,s=t.karten.reduce((a,c)=>a+Math.min(3,k[t.id+':'+c.id]?.b||0),0)/(3*t.karten.length)*100;return h('button.thema',{'data-thema':t.id,tipp:()=>runde(t)},h('span.insel',{stil:`--p:${s.toFixed(1)}`},insel(t)),t.name)})),
  h('div.leiste',{},h('button',{tipp:album},bild('z_album'),'Album'),h('button',{tipp:glaeser},bild('z_batzen'),'Münzen')));
 const v=geld(D.stand).verdoppelt;if(v>(lies('verdoppelt:'+aktivesKind(),0))){leg('verdoppelt:'+aktivesKind(),v);return glaeser(true)}
 if(gruss)sage('s/hallo',200,'s/thema_waehlen')}
function schlafen(){wo='schlaf';zeige('nacht',h('div.kopf',{},rund('schloss','Für die Eltern',elternTor)),h('div.mitte',{},bild('z_schlaf','.motiv'),h('h1',{},'Bis morgen, '+D.stand.profil.name+'!'),h('button.hoer',{svg:'ton','aria-label':'Anhören',tipp:()=>sage('s/schlafen')}),alleKinder().length>1&&h('button.gross',{tipp:werSpielt},'Wer spielt?')));sage('s/schlafen')}

/* Aufgaben */
function form(n,f,g){const d={kreis:'<circle cx="50" cy="50" r="44"/>',dreieck:'<path d="M50 8L94 88H6z"/>',quadrat:'<rect x="10" y="10" width="80" height="80" rx="4"/>',rechteck:'<rect x="4" y="25" width="92" height="50" rx="4"/>',stern:'<path d="M50 5l13 30 33 3-25 22 8 33-29-18-29 18 8-33L4 38l33-3z"/>',herz:'<path d="M50 90C-20 45 20-5 50 24 80-5 120 45 50 90z"/>'}[n],e=h('span.klecks');e.innerHTML=`<svg viewBox="0 0 100 100" width="100%" height="100%" fill="${f}">${d}</svg>`;if(g)e.style.cssText=`width:${g}px;height:${g}px`;return e}
const menge=(m,n,z)=>h('div.menge'+(z?'.zweite':''),{},Array.from({length:n},()=>bild(m)));
function falsche(t,k,n,frage){const R=mische(t.karten.filter(x=>x.id!==k.id));if(t.modus==='zaehlen'||t.modus==='plus'||t.modus==='zahlen'){const w=frage.zahl,max=t.modus==='zahlen'?100:10,c=[];const dreh=+String(w).split('').reverse().join('');
   if(t.modus==='zahlen'&&w>12&&w<100&&dreh!==w&&dreh>9)c.push(dreh);c.push(...mische(t.modus==='zahlen'&&w>=20?[w+10,w-10,w+1,w-1]:[w+1,w-1,w+2,w-2,w+3,w-3]));return[...new Set(c)].filter(x=>x>=(t.modus==='plus'?1:0)&&x<=max&&x!==w).slice(0,n)}
 let r=R;if(t.modus==='buchstaben'){const nein={V:'FW',F:'V',W:'V',K:'QC',Q:'K',Z:'SC',S:'Z',J:'I',I:'J'}[k.id]||'';r=R.filter(x=>!nein.includes(x.id))}
 if(t.modus==='farben')r=R.filter(x=>!x.form===!k.form);return r.slice(0,n)}
function aufgabe(t,k){const b=D.stand.karten[t.id+':'+k.id]?.b||0,n=b<2?1:b<3?2:3,F={};
 const M=t.modus;let richtig,opt=x=>x,wort='';
 if(M==='zaehlen'){F.zahl=k.n;F.sagen=['s/wie_viele'];F.oben=menge(k.motiv,k.n);F.loesung=['z/'+k.n]}
 else if(M==='plus'){F.zahl=k.a+k.b;F.sagen=['s/plus'];F.oben=h('div.rechnung',{},menge('apfel',k.a),h('b',{},'+'),menge('apfel',k.b));F.loesung=['z/'+F.zahl]}
 else if(M==='zahlen'){const danach=b>=3&&k.n<100&&Math.random()<.5;F.zahl=danach?k.n+1:k.n;F.sagen=danach?['z/'+k.n,150,'s/was_kommt']:['s/welche_zahl','z/'+k.n];if(danach)F.oben=h('div.riesig',{},String(k.n));F.loesung=['z/'+F.zahl]}
 else if(M==='buchstaben'){const w=k.woerter[Math.floor(Math.random()*k.woerter.length)];F.sagen=['s/womit','n/'+w.k];F.oben=bild(w.k,'.motiv');F.loesung=[`l/${k.id}_${w.k}`];opt=x=>x.text}
 else if(M==='hoeren'){F.sagen=['s/wo_ist','w/'+k.bild];F.loesung=['w/'+k.bild];opt=x=>[bild(x.bild),h('small',{},x.wort)]}
 else if(M==='farben'){F.sagen=[k.form?'s/wo_ist':'s/wo_farbe','f/'+k.id];F.loesung=['f/'+k.id];opt=x=>x.form?form(x.form,'#1f6fe0'):h('span.klecks',{stil:`border-radius:50%;background:${x.farbe};box-shadow:inset 0 0 0 3px #0002`})}
 else if(M==='lesen'){F.sagen=['s/wie_heisst','w/'+k.bild];F.oben=bild(k.bild,'.motiv');F.loesung=['n/'+k.bild];opt=x=>x.wort;wort='.wort'}
 else if(M==='englisch'){F.sagen=['en/e/'+k.id];F.loesung=['en/e/'+k.id];opt=x=>bild(x.bild)}
 else{const s=k.ton?'medien/'+k.ton:'sprich:'+k.wort;F.sagen=['s/wo_ist',s];F.loesung=[s];opt=x=>[bild('medien/'+x.bild),h('small',{},x.wort)]}
 const zahl=F.zahl!==undefined,alle=mische([zahl?F.zahl:k,...falsche(t,k,n,F)]);F.wort=wort;
 F.optionen=alle.map(x=>({richtig:zahl?x===F.zahl:x.id===k.id,inhalt:zahl?String(x):opt(x),name:zahl?String(x):x.wort||x.text}));return F}
function vorstellung(t,k){const M=t.modus,gross=x=>h('div.riesig.pop',{},x),b=x=>bild(x,'.motiv.pop'),w=x=>h('div.wortlabel',{},x);
 if(M==='zaehlen')return[[menge(k.motiv,k.n),gross(String(k.n))],['z/'+k.n]];if(M==='zahlen')return[[gross(String(k.n))],['z/'+k.n]];
 if(M==='plus')return[[h('div.rechnung',{},menge('apfel',k.a),h('b',{},'+'),menge('apfel',k.b)),gross(String(k.a+k.b))],['z/'+(k.a+k.b)]];
 if(M==='buchstaben')return[[gross(k.text),b(k.woerter[0].k)],[`l/${k.id}_${k.woerter[0].k}`]];
 if(M==='farben')return[[k.form?form(k.form,'#1f6fe0',200):h('span.klecks',{stil:`width:200px;height:200px;border-radius:50%;background:${k.farbe};box-shadow:inset 0 0 0 4px #0002`}),w(k.wort)],['f/'+k.id]];
 if(M==='englisch')return[[b(k.bild)],['en/e/'+k.id,400,'en/e/'+k.id]];if(M==='eigen')return[[b('medien/'+k.bild),w(k.wort)],[k.ton?'medien/'+k.ton:'sprich:'+k.wort]];
 return[[b(k.bild),w(k.wort)],['w/'+k.bild]]}
async function runde(t){if(fertig())return schlafen();wo='runde';klang('tipp');const{karten,stark}=auswahl(D.stand,t),reihe=karten.map(k=>({k}));let gemacht=0;const lauf=Symbol();runde.lauf=lauf;
 const balken=h('i'),flaeche=h('div.mitte');zeige('runde',h('div.kopf',{},rund('zu','Zurück',()=>{runde.lauf=null;stopp();merke();haus()}),h('div.balken',{},balken)),flaeche);
 while(reihe.length&&runde.lauf===lauf){const e=reihe.shift(),id=t.id+':'+e.k.id,neu=!D.stand.karten[id];
  if(neu&&!stark&&!e.nochmal){const[was,ton]=vorstellung(t,e.k);await new Promise(r=>{const weiter=h('button.gross',{tipp:r},'Weiter');flaeche.replaceChildren(...was,h('button.hoer',{svg:'ton','aria-label':'Nochmals anhören',tipp:()=>sage(...ton)}),weiter);sage('s/neu',100,...ton)});if(runde.lauf!==lauf)return}
  const ok=await frage(t,e.k,flaeche,lauf,!e.nochmal,neu&&stark);if(runde.lauf!==lauf)return;
  if(!ok&&!e.nochmal)reihe.splice(Math.min(2,reihe.length),0,{k:e.k,nochmal:true});else gemacht++;
  balken.style.width=100*gemacht/(gemacht+reihe.length)+'%';if(fertig()&&gemacht>=1)break}
 if(runde.lauf!==lauf)return;const h2=tag(),o=(D.stand.runden[h2]??={});if(gemacht>=3){o[geraet]=(o[geraet]||0)+1;merke();spassFrage(t)}else haus()}
// Eine einzige Frage nach jeder Runde. Wie schwierig es war, zeigen schon die Fehler.
function spassFrage(t){wo='preis';let zu=false;zeige('wiese',h('div.mitte',{},h('h1',{},'Hat es Spass gemacht?'),h('div.wahl3',{},[[1,'z_spass1','Ja'],[2,'z_spass2','Geht so'],[3,'z_spass3','Nein']].map(([w,b,n])=>h('button.karte',{'data-spass':w,tipp:async e=>{if(zu)return;zu=true;e.currentTarget.classList.add('gut');klang('tipp');const j=Date.now();D.stand.spass[j+geraet]={thema:t.id,w,t:j};merke();await warte(350);stickerWahl()}},bild(b),n))),h('button.hoer',{svg:'ton','aria-label':'Anhören',tipp:()=>sage('s/spass')})));sage('s/spass')}
function frage(t,k,flaeche,lauf,zaehlen,sprung){return new Promise(fertigF=>{const F=aufgabe(t,k);let zu=false;const sagen=()=>sage(...F.sagen);
 const knoepfe=F.optionen.map(o=>h('button.karte'+F.wort,{'aria-label':o.name,'data-ok':window.LERNTEST?String(o.richtig):null},o.inhalt));
 knoepfe.forEach((b,i)=>b.addEventListener('click',async()=>{const o=F.optionen[i];if(runde.lauf!==lauf||(zu&&!(zu==='zeig'&&o.richtig)))return;const erst=!zu;zu=true;
  if(erst&&zaehlen){antwort(D.stand,t.id+':'+k.id,o.richtig,geraet,new Date(),sprung);merke()}
  if(o.richtig){b.classList.remove('zeig');b.classList.add('gut');klang('gut');await warte(250);await sage(...F.loesung,erst&&Math.random()<.6?'s/richtig'+(1+Math.floor(Math.random()*4)):null);await warte(250);fertigF(erst)}
  else{klang('falsch');b.classList.add('aus');const r=knoepfe[F.optionen.findIndex(x=>x.richtig)];r.classList.add('zeig');zu='zeig';sage('s/fast',...F.loesung)}}));
 flaeche.replaceChildren(h('button.hoer',{svg:'ton','aria-label':'Nochmals anhören',tipp:sagen}),F.oben||'',h('div.antworten.n'+knoepfe.length,{},knoepfe));sagen()})}

/* Sticker, Batzen, Schatzkiste */
const seiten=()=>[...(D.server.inhalt.seiten||[]).filter(s=>s.bilder.length).map(s=>({id:s.id,titel:s.titel,foto:true,sticker:s.bilder.map(b=>({id:'m:'+b.id,src:'medien/'+b.id}))})),...INHALT.seiten.map(s=>({id:s.id,titel:s.titel,sticker:s.bilder.map(b=>({id:b,src:b}))}))];
function dreiSticker(){const alle=seiten(),ohne=f=>mische(alle.filter(s=>!!s.foto===f).flatMap(s=>s.sticker).filter(x=>!D.stand.sticker[x.id])),e=ohne(true).slice(0,2),r=[...e,...ohne(false)].slice(0,3);if(r.length<3)r.push(...mische(alle.flatMap(s=>s.sticker).filter(x=>D.stand.sticker[x.id]===1)).slice(0,3-r.length).map(x=>({...x,gold:true})));return mische(r)}
const gib=x=>D.stand.sticker[x.id]=(D.stand.sticker[x.id]||0)+1;
function drei(kopf,ton,liste,nimm){wo='preis';let zu=false;zeige('wiese',h('div.mitte',{},...kopf,h('div.wahl3',{},liste.map(x=>h('button.karte.pop',{'aria-label':x.name||'Sticker',stil:x.gold?'background:var(--gelb)':null,tipp:async e=>{if(zu)return;zu=true;e.currentTarget.classList.add('gut');klang('gold');nimm(x);merke();await warte(900);x.danach?x.danach():haus()}},bild(x.src),x.name||''))),h('button.hoer',{svg:'ton','aria-label':'Anhören',tipp:()=>sage(...ton)})));sage(...ton)}
function stickerWahl(){const l=dreiSticker();if(!l.length)return haus();klang('gold');drei([h('h1',{},'Geschafft!')],['s/runde_fertig',fertig()?'s/letzte':null],l,gib)}
// Die Woche zählt mit drei Übungstagen und wenn wirklich etwas gelernt wurde. Auch die letzte Woche kann noch abgeholt werden.
function offeneWoche(){const w=woche();return[plusTage(w,-7),w].find(x=>wocheGeschafft(D.stand,x)&&(!D.stand.kisten[x]||(!D.stand.batzen[x]&&batzenJahr(D.stand,x.slice(0,4))<MAX_BATZEN_JAHR)))}
function preisDann(danach){const w=offeneWoche();if(!w)return danach();if(!D.stand.batzen[w]&&batzenJahr(D.stand,w.slice(0,4))<MAX_BATZEN_JAHR)return batzen(w,()=>preisDann(danach));kiste(w,()=>preisDann(danach))}
const batzenName=()=>D.stand.einst.batzen||'Göttibatzen';
function batzen(w,danach){wo='preis';klang('gold');let zu=false;const ton=['s/batzen',200,'s/batzen_wahl'],nimm=(wahl,s)=>async()=>{if(zu)return;zu=true;D.stand.batzen[w]={t:Date.now(),wahl};merke();klang('gut');await sage(s);danach()};
 zeige('wiese',h('div.mitte',{},h('h1',{},`Ein ${batzenName()}!`),bild('z_batzen','.motiv.pop'),h('div.wahl3',{},h('button.karte',{'data-wahl':'spenden',tipp:nimm('spenden','s/spenden')},bild('z_herz_geben'),'Spenden',h('span.muenzen',{'aria-label':'zehn Münzen'},Array.from({length:10},()=>bild('z_batzen')))),h('button.karte',{'data-wahl':'behalten',tipp:nimm('behalten','s/behalten')},bild('z_sparglas'),'Sparen',h('span.muenzen',{'aria-label':'zwei Münzen'},bild('z_batzen'),bild('z_batzen','.schlaeft'))),h('button.karte',{'data-wahl':'ausgeben',tipp:nimm('ausgeben','s/ausgeben')},bild('z_kiste'),'Wunsch',h('span.muenzen',{'aria-label':'eine Münze'},bild('z_batzen')))),h('button.hoer',{svg:'ton','aria-label':'Anhören',tipp:()=>sage(...ton)})));sage(...ton)}
const GBILD={b1:'z_album',b2:'s_kite',b3:'s_teddy_bear',b4:'s_hibiscus'};
function kiste(w,danach){const mon=new Date().getMonth()+1,m=tag().slice(0,7),schon=Object.values(D.stand.gutscheine).some(g=>g.tag?.startsWith(m)),b=schon?null:mische((D.server.inhalt.belohnungen||[]).filter(x=>!x.monate||x.monate.includes(mon)))[0];
 const st=dreiSticker(),packs=[];const alle=seiten().flatMap(s=>s.sticker),gold=mische(alle.filter(x=>D.stand.sticker[x.id]===1))[0],ohne=mische(alle.filter(x=>!D.stand.sticker[x.id]));
 if(b)packs.push({src:GBILD[b.id]||'z_pokal',name:b.text,tu:()=>{D.stand.gutscheine[w]={t:Date.now(),tag:tag(),text:b.text}},ton:['s/gutschein']});
 if(ohne.length>=3)packs.push({src:'z_kiste',name:'3 Sticker',tu:()=>ohne.slice(0,3).forEach(gib)});if(gold)packs.push({src:gold.src,gold:true,name:'Goldener Sticker',tu:()=>gib(gold)});
 for(const x of st)if(packs.length<3)packs.push({src:x.src,name:'Sticker',tu:()=>gib(x)});
 drei([h('h1',{},'Schatzkiste')],['s/kiste'],mische(packs).map(p=>({...p,danach})),async p=>{p.tu();D.stand.kisten[w]={t:Date.now(),wahl:p.name};if(p.ton)sage(...p.ton)})}
function album(){wo='album';const s=D.stand.sticker;zeige('wiese',h('div.kopf',{},rund('zu','Zurück',()=>haus()),h('div.hallo',{},'Mein Album')),seiten().map(p=>h('section.seite',{},h('h2',{},`${p.titel} · ${p.sticker.filter(x=>s[x.id]).length} von ${p.sticker.length}`),h('div.plaetze',{},p.sticker.map(x=>h('div.platz'+(p.foto?'.foto':'')+(!s[x.id]?'.leer':s[x.id]>1?'.gold':''),{},p.foto&&!s[x.id]?'':bild(x.src)))))));sage('s/album')}
function glaeser(neu){wo='glas';const g=geld(D.stand,Date.now(),D.server.bezahlt||[]),ziel=SERVER?ZIEL_WOCHEN:ZIEL_WOCHEN/2*alleKinder().length,gem=Math.min(ziel,wochenGemeinsam()),schl=Object.values(D.stand.batzen).filter(b=>b.wahl==='behalten'&&Date.now()-b.t<SCHLAF_TAGE*864e5).length,t=uebungstage(D.stand);
 const z=(n,x=0)=>h('div.muenzen',{},Array.from({length:Math.min(30,n)},()=>bild('z_batzen')),Array.from({length:Math.min(8,x)},()=>bild('z_batzen','.schlaeft'))),gs=Object.values(D.stand.gutscheine).filter(x=>!x.eingeloest);
 zeige('wiese',h('div.kopf',{},rund('zu','Zurück',()=>haus()),h('div.hallo',{},'Meine Münzen')),h('div.mitte',{stil:'justify-content:flex-start;margin-top:18px'},
  h('div.ziel',{},'Diese Woche',h('div.muenzen',{stil:'justify-content:flex-start;margin-top:6px','aria-label':`${t} von ${TAGE_WOCHE} Übungstagen`},Array.from({length:TAGE_WOCHE},(_,i)=>bild('s_glowing_star',i<t?'':'.schlaeft')))),
  h('div.glaeser',{},h('div.glas',{},h('h2',{},'Spenden'),z(g.spende),h('b',{},`${g.spende} → ${g.spendeMalZehn}`)),h('div.glas',{},h('h2',{},'Sparen'),z(g.sparen,schl),h('b',{},String(g.sparen))),h('div.glas',{},h('h2',{},'Wunsch'),z(g.wunsch),h('b',{},String(g.wunsch)))),
  gs.map(x=>h('div.ziel',{},'Gutschein: '+x.text)),
  h('div.ziel',{},h('div.kopf',{},bild('z_ski'),ziel===ZIEL_WOCHEN?'Gemeinsam zum Skitag':'Unterwegs zum Skitag'),h('div.balken',{},h('i',{stil:`width:${100*gem/ziel}%`})))));app.querySelectorAll('.ziel img').forEach(i=>i.style.cssText='width:48px;height:48px');sage(neu===true?'s/doppelt':'s/glaeser')}

/* Elternbereich */
function elternTor(){stopp();const zur=()=>fertig()?schlafen():haus();wo='pin';
 if(brauchtPin()){const a=6+Math.floor(Math.random()*4),b=6+Math.floor(Math.random()*4),f=h('input.feld',{inputMode:'numeric','aria-label':'Ergebnis',maxLength:3}),m=h('p.fehler');zeige('wiese',h('div.kopf',{},h('span.lücke'),rund('zu','Zurück',zur)),h('form.mitte',{},h('h1',{},`Wie viel ist ${a} mal ${b}?`),h('p',{},'Der Götti hat den PIN zurückgesetzt. Danach wählt ihr einen neuen.'),f,m,h('button.gross',{type:'submit'},'Weiter')));app.lastChild.addEventListener('submit',e=>{e.preventDefault();if(+f.value===a*b)pinSetzen(()=>eltern());else zur()});return}
 pinFeld('Für die Eltern','Bitte PIN eingeben.',async p=>{const v=lies('pinversuch',{n:0,bis:0});if(Date.now()<v.bis)return'Bitte 5 Minuten warten.';if(await pinHash(D.stand.einst.salz,p)===D.stand.einst.pin){leg('pinversuch',{n:0,bis:0});eltern();return}v.n++;if(v.n>=5){v.n=0;v.bis=Date.now()+3e5}leg('pinversuch',v);return v.bis>Date.now()?'Zu viele Versuche. Bitte 5 Minuten warten.':'Der PIN stimmt nicht.'},zur)}
function eltern(bleib){const y=scrollY;wo='eltern';const s=D.stand,l=()=>Math.round(limit()/60),aendern=d=>{s.einst={...s.einst,limit:Math.min(30,Math.max(5,l()+d)),t:Date.now()};merke();eltern()},g=geld(s,Date.now(),D.server.bezahlt||[]);
 zeige('eltern',h('div.kopf',{},h('h1',{},'Für die Eltern'),h('span.lücke'),rund('zu','Zurück',()=>fertig()?schlafen():haus())),
  h('section.block',{},h('h2',{},'Bildschirmzeit pro Tag'),h('div.zeile',{},h('button',{'aria-label':'Weniger',tipp:()=>aendern(-5)},'−'),h('b',{id:'limit'},l()+' Minuten'),h('button',{'aria-label':'Mehr',tipp:()=>aendern(5)},'+')),h('p',{},`Heute geübt: ${Math.floor(verbraucht(s)/60)} Minuten. Eine angefangene Aufgabe darf fertig gemacht werden.`)),
  h('section.block',{},h('h2',{},'Fortschritt'),fortschritt(s,themen()).filter(p=>p.begonnen).map(p=>h('div.zeile',{},p.name,h('b',{},`${p.begonnen} geübt, ${p.sicher} sicher`),spassText(s,p.id)&&h('span.spass',{},'Spass: '+spassText(s,p.id)))),h('p',{},`Diese Woche an ${uebungstage(s)} Tagen geübt. «Sicher» heisst: über mehrere Tage hinweg richtig gewusst. Spass: so oft hat das Kind nach einer Runde «Ja», «Geht so» oder «Nein» getippt.`)),
  h('section.block',{},h('h2',{},batzenName()),h('div.zeile',{},'Gespart, verdoppelt sich nach vier Wochen',h('b',{},'CHF '+g.sparen)),h('div.zeile',{},'Für einen Wunsch',h('b',{},'CHF '+g.wunsch)),h('div.zeile',{},'Zum Spenden, verzehnfacht',h('b',{},'CHF '+g.spendeMalZehn)),batzenFeld(s)),
  Object.entries(s.gutscheine).some(([,x])=>!x.eingeloest)&&h('section.block',{},h('h2',{},'Gutscheine'),Object.entries(s.gutscheine).filter(([,x])=>!x.eingeloest).map(([k,x])=>h('div.zeile',{},x.text,h('button.ruhig',{tipp:()=>{s.gutscheine[k]={...x,eingeloest:true,t:Date.now()};merke();eltern()}},'Eingelöst')))),
  !SERVER&&auszahlen(s),!SERVER&&verwaltung(D.server.inhalt,async n=>{await inhaltLokal(n);eltern(true)},mediumLokal),
  h('section.block',{},h('h2',{},'Verwalten'),h('div.zeile',{},'Name und Bild',h('button.ruhig',{tipp:profilSeite},'Ändern')),h('div.zeile',{},'Eltern-PIN',h('button.ruhig',{tipp:()=>pinSetzen(()=>eltern())},'Ändern')),
   navigator.share&&h('div.zeile',{},'Fortschritt an den Götti',h('button.ruhig',{tipp:()=>navigator.share({text:bericht(s)}).catch(()=>{})},'Schicken')),
   SERVER?!D.angemeldet&&h('div.zeile',{},'Nicht mit dem Server verbunden',h('button.ruhig',{tipp:codeSeite},'Code eingeben')):[h('div.zeile',{},'Weiteres Kind auf diesem Gerät',h('button.ruhig',{tipp:()=>{neuesKind();profilSeite()}},'Hinzufügen')),alleKinder().length>1&&h('div.zeile',{},s.profil.name+' von diesem Gerät entfernen',sicher('Entfernen',()=>{kindWeg();werSpielt()})),
    h('div.zeile',{},'Sicherung',h('button.ruhig',{tipp:tu(sichern)},'Speichern')),h('label.zeile',{},'Sicherung einspielen',h('input',{type:'file',accept:'.json,application/json',id:'einspielen',stil:'width:auto;max-width:180px',onchange:tu(async e=>{const f=e.currentTarget.files[0];if(f){await einspielen(f);eltern();melde('Die Sicherung ist eingespielt.')}})})),h('p.klein',{},'Alles liegt nur auf diesem Gerät. Speichert ab und zu eine Sicherung, damit bei einem Handywechsel nichts verloren geht. Wer die App löscht, löscht auch den Spielstand.')]));if(!bleib)return;scrollTo(0,y)}
function batzenFeld(s){const f=h('input',{'aria-label':'Name des Batzens',maxLength:28,value:s.einst.batzen||'Göttibatzen'});return h('div.reihe',{},f,h('button.ruhig',{tipp:()=>{s.einst={...s.einst,batzen:f.value.trim(),t:Date.now()};merke();eltern()}},'Name speichern'))}
function auszahlen(s){const f=h('input',{type:'number',min:1,max:200,inputMode:'numeric','aria-label':'Betrag in Franken',placeholder:'CHF'}),z=zweck=>tu(async()=>{const b=Math.round(+f.value),g=geld(s);if(!(b>=1))throw fehler('Bitte zuerst einen Betrag eingeben.');if(b>(zweck==='wunsch'?g.glas:g.spende))throw fehler('So viel ist nicht im Glas.');s.bezahlt[Date.now()+geraet]={zweck,betrag:b,t:Date.now()};merke();eltern()});return h('section.block',{},h('h2',{},'Münzen ausgeben'),h('div.reihe',{},f,h('button.ruhig',{tipp:z('wunsch')},'Wunsch bezahlt'),h('button.ruhig',{tipp:z('spende')},'Spende gemacht')),h('p.klein',{},'Bei der Spende den Betrag des Kindes eingeben, ohne die Verzehnfachung. Ein Wunsch wird zuerst mit den Wunschmünzen bezahlt, danach mit dem Ersparten.'))}
async function sichern(){const d=await sicherung();if(navigator.canShare?.({files:[d]}))return navigator.share({files:[d]}).catch(()=>{});const u=URL.createObjectURL(d);h('a',{href:u,download:d.name}).click();setTimeout(()=>URL.revokeObjectURL(u),5000)}
// Ohne Namen, damit die Nachricht auch weitergegeben werden darf.
const spassText=(s,id)=>spass(s,id).map((n,i)=>n&&`${n}× ${['Ja','Geht so','Nein'][i]}`).filter(Boolean).join(', ');
const bericht=s=>{const g=geld(s,Date.now(),D.server.bezahlt||[]);return`Lernland, Stand ${new Date().toLocaleDateString('de-CH')}\nDiese Woche an ${uebungstage(s)} Tagen geübt.\n`+fortschritt(s,themen()).filter(p=>p.begonnen).map(p=>`${p.name}: ${p.begonnen} von ${p.total} geübt, ${p.sicher} sicher${spassText(s,p.id)&&'. Spass: '+spassText(s,p.id)}`).join('\n')+`\nGespart: ${g.sparen}, für einen Wunsch: ${g.wunsch}, zum Spenden: ${g.spende}`};

addEventListener('abgeglichen',()=>{for(const m of medien(D.server.inhalt))vorladen('medien/'+m);if(wo==='haus'&&fertig())schlafen()});
async function vorladen(u){if(!('caches'in window))return;const c=await caches.open(LAGER);if(!await c.match(u))fetch(u).then(r=>r.ok&&c.put(u,r)).catch(()=>{})}
if('serviceWorker'in navigator){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});document.addEventListener('visibilitychange',()=>document.visibilityState==='visible'&&navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{}))}
navigator.storage?.persist?.();
start();abgleich();
