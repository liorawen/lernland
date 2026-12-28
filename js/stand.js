// Spielstand: reine Funktionen, von App und Server gemeinsam genutzt.
export const ABSTAND=[0,1,3,7,14,30,60];
export const MAX_BATZEN_JAHR=50, SCHLAF_TAGE=28, TAGE_WOCHE=3, HOCH_WOCHE=5, ZIEL_WOCHEN=40;
const boese=k=>k==='__proto__'||k==='constructor'||k==='prototype';
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
export const leer=()=>({v:1,profil:{t:0},einst:{limit:15,t:0},karten:{},tage:{},runden:{},hoch:{},sticker:{},batzen:{},kisten:{},gutscheine:{},bezahlt:{},spass:{}});
export function tag(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
export function plusTage(s,n){const [y,m,d]=s.split('-').map(Number);return tag(new Date(y,m-1,d+n,12))}
export function woche(s=tag()){const [y,m,d]=s.split('-').map(Number);const w=(new Date(y,m-1,d,12).getDay()+6)%7;return plusTage(s,-w)}
export const summe=o=>Object.values(obj(o)).reduce((a,b)=>a+(+b||0),0);
function karte(a,b,wahl){const r={};for(const q of [obj(a),obj(b)])for(const k of Object.keys(q)){if(boese(k))continue;r[k]=k in r?wahl(r[k],q[k]):q[k]}return r}
const maxGeraet=(a,b)=>karte(a,b,(x,y)=>Math.max(+x||0,+y||0));
const neuer=f=>(a,b)=>((+obj(b)[f]||0)>(+obj(a)[f]||0)?b:a);
// Zwei Geräte (z. B. Mami und Papi) dürfen gleichzeitig üben: nichts geht verloren.
export function mischen(a,b){a={...leer(),...obj(a)};b={...leer(),...obj(b)};return{v:1,
 profil:neuer('t')(a.profil,b.profil),einst:neuer('t')(a.einst,b.einst),karten:karte(a.karten,b.karten,neuer('l')),
 tage:karte(a.tage,b.tage,maxGeraet),runden:karte(a.runden,b.runden,maxGeraet),hoch:karte(a.hoch,b.hoch,maxGeraet),
 sticker:karte(a.sticker,b.sticker,(x,y)=>Math.max(+x||0,+y||0)),
 batzen:karte(a.batzen,b.batzen,neuer('t')),kisten:karte(a.kisten,b.kisten,neuer('t')),gutscheine:karte(a.gutscheine,b.gutscheine,neuer('t')),bezahlt:karte(a.bezahlt,b.bezahlt,neuer('t')),spass:karte(a.spass,b.spass,neuer('t'))}}
export function antwort(s,id,richtig,geraet,jetzt=new Date(),sprung=false){const k=s.karten[id]||{b:0,r:0,f:0},h=tag(jetzt),neu=!s.karten[id],faellig=neu||(k.d||h)<=h;
 let b=k.b;if(richtig){if(faellig)b=Math.min(b+(neu&&sprung?2:1),6)}else b=Math.min(b,Math.max(1,b-2));
 if(b>k.b){const w=woche(h);(s.hoch[w]??={})[geraet]=(s.hoch[w][geraet]||0)+1}
 s.karten[id]={b,d:richtig&&!faellig?k.d:plusTage(h,richtig?ABSTAND[b]:0),l:+jetzt,r:(k.r||0)+(richtig?1:0),f:(k.f||0)+(richtig?0:1)};return s.karten[id]}
// Hat es Spass gemacht? Anzahl Antworten je Thema: [ja, geht so, nein]. Steuert nichts, ist nur zum Ansehen.
export const spass=(s,thema)=>Object.values(obj(s.spass)).filter(g=>g.thema===thema).reduce((a,g)=>{if(a[g.w-1]>=0)a[g.w-1]++;return a},[0,0,0]);
export function auswahl(s,thema,anzahl=7,heute=tag(),zufall=Math.random){const id=k=>thema.id+':'+k.id,st=k=>s.karten[id(k)];
 const bekannt=thema.karten.filter(st),faellig=bekannt.filter(k=>st(k).d<=heute).sort((a,b)=>st(a).b-st(b).b||st(a).l-st(b).l);
 const neu=thema.karten.filter(k=>!st(k));
 const zuletzt=bekannt.slice().sort((a,b)=>st(b).l-st(a).l).slice(0,6),stark=bekannt.length>=4&&zuletzt.filter(k=>st(k).f===0).length>=5;
 const maxNeu=stark?5:bekannt.length<3?3:2;
 const wahl=faellig.slice(0,anzahl-Math.min(neu.length,faellig.length>=anzahl?1:maxNeu));
 for(const k of neu.slice(0,maxNeu))if(wahl.length<anzahl)wahl.push(k);
 const rest=bekannt.filter(k=>!wahl.includes(k)).sort((a,b)=>st(a).b-st(b).b||st(a).l-st(b).l);
 while(wahl.length<anzahl&&rest.length)wahl.push(rest.shift());
 const basis=wahl.slice();while(wahl.length<Math.min(anzahl,5)&&basis.length)wahl.push(basis[wahl.length%basis.length]);
 const alt=wahl.filter(st),fr=wahl.filter(k=>!st(k));for(let i=alt.length-1;i>0;i--){const j=Math.floor(zufall()*(i+1));[alt[i],alt[j]]=[alt[j],alt[i]]}
 const erg=[];while(alt.length||fr.length){if(alt.length)erg.push(alt.shift());if(fr.length)erg.push(fr.shift())}return{karten:erg,stark}}
export const uebungstage=(s,w=woche())=>Array.from({length:7},(_,i)=>plusTage(w,i)).filter(t=>summe(s.runden[t])>0).length;
export const wocheGeschafft=(s,w=woche())=>uebungstage(s,w)>=TAGE_WOCHE&&summe(s.hoch[w])>=HOCH_WOCHE;
export const batzenJahr=(s,jahr)=>Object.keys(s.batzen).filter(w=>w.startsWith(jahr)).length;
export function geld(s,jetzt=Date.now(),vomServer=[]){const bezahlt=[...vomServer,...Object.values(obj(s.bezahlt))];let behalten=0,verdoppelt=0,gespendet=0,ausgeben=0;for(const b of Object.values(s.batzen)){if(b?.wahl==='spenden')gespendet++;else if(b?.wahl==='ausgeben')ausgeben++;else if(b?.wahl==='behalten'){behalten++;if(jetzt-b.t>=SCHLAF_TAGE*864e5)verdoppelt++}}
 const z=x=>bezahlt.filter(b=>b.zweck===x).reduce((a,b)=>a+b.betrag,0);
 // Wünsche werden zuerst aus dem Wunschglas bezahlt, der Rest aus dem Sparglas.
 const w=z('wunsch'),wunsch=Math.max(0,ausgeben-w),glas=behalten+verdoppelt+ausgeben-w;
 return{behalten,verdoppelt,gespendet,ausgeben,glas,wunsch,sparen:glas-wunsch,spende:gespendet-z('spende'),spendeMalZehn:(gespendet-z('spende'))*10}}
export const verbraucht=(s,t=tag())=>summe(s.tage[t]);
export function fortschritt(s,themen){return themen.map(t=>{const k=t.karten.map(x=>s.karten[t.id+':'+x.id]).filter(Boolean);return{id:t.id,name:t.name,total:t.karten.length,begonnen:k.length,sicher:k.filter(x=>x.b>=3).length}})}
