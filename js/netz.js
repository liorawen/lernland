// Spielstände auf dem Gerät; mit eigenem Server zusätzlich Abgleich.
import{mischen,leer}from'./stand.js';import{SERVER}from'./modus.js';
export{SERVER};
const V='lernland:';
export const lies=(k,d=null)=>{try{return JSON.parse(localStorage.getItem(V+k))??d}catch{return d}},leg=(k,v)=>localStorage.setItem(V+k,JSON.stringify(v));
export const zufall=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('');
export const geraet=(()=>{let g=lies('geraet');if(!g){g='g'+zufall();leg('geraet',g)}return g})();
export const STANDARD=[{id:'b1',text:'Eine Geschichte vorlesen'},{id:'b2',text:'Zusammen auf den Spielplatz'},{id:'b3',text:'Ein Spiel aussuchen'},{id:'b4',text:'Eine Glace',monate:[6,7,8]}];
const LOKAL={themen:[],seiten:[],belohnungen:STANDARD};
let kinder=lies('kinder',['1']),aktiv=lies('aktiv',kinder[0]);if(!kinder.includes(aktiv))aktiv=kinder[0];
const stand=k=>mischen(leer(),lies('stand:'+k,{}));
export const D={stand:stand(aktiv),server:SERVER?lies('server',{bezahlt:[],inhalt:LOKAL,gemeinsam:0,pinNeu:0}):{bezahlt:[],inhalt:{...LOKAL,...lies('lokal',{})},gemeinsam:0,pinNeu:0},angemeldet:SERVER&&lies('angemeldet',false)};
/* Mehrere Kinder auf einem Gerät */
export const alleKinder=()=>kinder.map(k=>({k,stand:k===aktiv?D.stand:stand(k)}));
export const aktivesKind=()=>aktiv;
export function wechsle(k){leg('stand:'+aktiv,D.stand);aktiv=k;leg('aktiv',k);D.stand=stand(k)}
export function neuesKind(){const e=D.stand.einst,k=zufall();kinder.push(k);leg('kinder',kinder);wechsle(k);D.stand.einst={...e};leg('stand:'+k,D.stand)}
export function kindWeg(){if(kinder.length<2)return;const w=aktiv;kinder=kinder.filter(k=>k!==w);leg('kinder',kinder);aktiv=kinder[0];leg('aktiv',aktiv);D.stand=stand(aktiv);localStorage.removeItem(V+'stand:'+w)}
export function pinFuerAlle(){const{pin,salz,pinT,t}=D.stand.einst;for(const k of kinder)if(k!==aktiv){const s=stand(k);s.einst={...s.einst,pin,salz,pinT,t};leg('stand:'+k,s)}}
export const wochenGemeinsam=()=>SERVER?D.server.gemeinsam||0:alleKinder().reduce((a,x)=>a+Object.keys(x.stand.kisten).length,0);
/* Eigene Bilder und Inhalte ohne Server */
export const LAGER='lernland-medien';
export async function mediumLokal(b){const i=zufall();await(await caches.open(LAGER)).put('medien/'+i,new Response(b,{headers:{'Content-Type':b.type}}));return i}
export const medien=i=>[...i.themen.flatMap(t=>t.karten.flatMap(k=>[k.bild,k.ton])),...i.seiten.flatMap(s=>s.bilder.map(b=>b.id))].filter(Boolean);
// Eigene Profilbilder der Kinder liegen im selben Lager wie die übrigen eigenen Bilder.
const alleMedien=()=>[...medien(D.server.inhalt),...alleKinder().map(x=>x.stand.profil.avatar||'').filter(a=>a.startsWith('medien/')).map(a=>a.slice(7))];
export async function inhaltLokal(n){const i=D.server.inhalt;for(const l of Object.values(n))for(const x of l){x.id??='e'+zufall();for(const k of x.karten||[])k.id??=zufall()}Object.assign(i,n);leg('lokal',i);const da=new Set(alleMedien()),c=await caches.open(LAGER);for(const r of await c.keys())if(!da.has(r.url.split('/').pop()))await c.delete(r)}
/* Sicherung: alles in einer Datei, bleibt bei den Eltern */
const alsText=b=>new Promise((ok,nein)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=nein;r.readAsDataURL(b)});
export async function sicherung(){leg('stand:'+aktiv,D.stand);const c=await caches.open(LAGER),m={};for(const i of alleMedien()){const r=await c.match('medien/'+i);if(r)m[i]=await alsText(await r.blob())}return new File([JSON.stringify({lernland:1,kinder:alleKinder().map(x=>x.stand),inhalt:SERVER?null:D.server.inhalt,medien:m})],'lernland-sicherung.json',{type:'application/json'})}
export async function einspielen(datei){let s;try{s=JSON.parse(await datei.text())}catch{}if(s?.lernland!==1||!Array.isArray(s.kinder)||!s.kinder.length)throw Object.assign(new Error('Das ist keine Sicherung aus dem Lernland.'),{status:1});
 leg('stand:'+aktiv,D.stand);
 for(const n of s.kinder){const da=alleKinder().find(x=>x.stand.profil.id&&x.stand.profil.id===n.profil?.id)||alleKinder().find(x=>!x.stand.profil.name);if(SERVER&&(!da||da.k!==aktiv))continue;let k=da?.k;if(!k){k=zufall();kinder.push(k);leg('kinder',kinder)}const neu=mischen(da?.stand||leer(),n);leg('stand:'+k,neu);if(k===aktiv)D.stand=neu}
 if(!SERVER&&s.inhalt){const c=await caches.open(LAGER);for(const[i,u]of Object.entries(s.medien||{}))if(/^[\w-]{12}$/.test(i)&&/^data:(image\/(png|jpeg|webp)|audio\/wav);base64,/.test(u)){const[k,b]=u.split(','),y=Uint8Array.from(atob(b),x=>x.charCodeAt(0));await c.put('medien/'+i,new Response(y,{headers:{'Content-Type':k.slice(5,-7)}}))}
  const vereint=f=>{const m=new Map((D.server.inhalt[f]||[]).map(x=>[x.id,x]));for(const x of s.inhalt[f]||[])m.set(x.id,x);return[...m.values()]};await inhaltLokal({themen:vereint('themen'),seiten:vereint('seiten'),belohnungen:vereint('belohnungen')})}merke()}
/* Abgleich mit dem eigenen Server */
export async function api(p,body){const r=await fetch('api/'+p,{method:body===undefined?'GET':'POST',headers:{'X-Lernapp':'1',...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.fehler||'Etwas ging schief'),{status:r.status});return j}
let uhr,laeuft=false,nochmal=false;
export function merke(){leg('stand:'+aktiv,D.stand);if(!D.angemeldet)return;clearTimeout(uhr);uhr=setTimeout(abgleich,2500)}
export async function abgleich(){if(!D.angemeldet)return;if(laeuft){nochmal=true;return}laeuft=true;try{const a=await api('stand',{stand:D.stand});D.stand=mischen(D.stand,a.stand);D.server={bezahlt:a.bezahlt,inhalt:a.inhalt,gemeinsam:a.gemeinsam,pinNeu:a.pinNeu};leg('stand:'+aktiv,D.stand);leg('server',D.server);dispatchEvent(new Event('abgeglichen'))}catch(e){if(e.status===401){D.angemeldet=false;leg('angemeldet',false)}}finally{laeuft=false;if(nochmal){nochmal=false;setTimeout(abgleich,500)}}}
export async function anmelden(code){const a=await api('anmelden',{code});if(a.rolle==='goetti')return'goetti';
 // Ein anderer Code heisst ein anderes Kind: nie zwei Spielstände vermischen.
 const alt=lies('code'),neu=await fingerabdruck(code.toLowerCase().replace(/[^a-z0-9]/g,'')),s=await api('stand'),gleich=!alt||alt===neu||(D.stand.profil.id&&s.stand.profil?.id===D.stand.profil.id);D.stand=mischen(gleich?D.stand:leer(),s.stand);leg('code',neu);D.angemeldet=true;leg('angemeldet',true);D.server=s;leg('server',s);leg('stand:'+aktiv,D.stand);return'kind'}
export async function fingerabdruck(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('lernland:'+t));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')}
addEventListener('online',abgleich);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')leg('stand:'+aktiv,D.stand);abgleich()});
