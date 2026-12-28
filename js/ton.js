// Ton: vorproduzierte Dateien, funktioniert ohne Internet. Eigene Themen ohne Aufnahme nutzen die Gerätestimme.
let ctx,quelle,lauf=0;const puffer=new Map();
export function wecken(){ctx??=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state!=='running')ctx.resume().catch(()=>{})}
addEventListener('pointerdown',wecken,true);addEventListener('pointerup',wecken,true);
async function laden(u){if(!puffer.has(u)){if(puffer.size>120)puffer.clear();const p=fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b));puffer.set(u,p);p.catch(()=>puffer.delete(u))}return puffer.get(u)}
const url=n=>n.startsWith('medien/')?n:n.startsWith('en/')?`audio/${n}.mp3`:`audio/de/${n}.mp3`;
export function stopp(){lauf++;try{quelle?.stop()}catch{}if('speechSynthesis'in window)speechSynthesis.cancel()}
export const warte=ms=>new Promise(r=>setTimeout(r,ms));
export async function sage(...teile){stopp();const l=lauf;wecken();if(ctx.state!=='running')await Promise.race([ctx.resume().catch(()=>{}),warte(300)]);
 for(const t of teile){if(l!==lauf)return false;if(!t)continue;if(typeof t==='number'){await warte(t);continue}
  if(t.startsWith('sprich:')){if(!('speechSynthesis'in window))continue;await Promise.race([new Promise(r=>{const u=new SpeechSynthesisUtterance(t.slice(7));u.lang='de-DE';u.rate=.8;u.onend=u.onerror=r;speechSynthesis.speak(u)}),warte(4000)]);continue}
  try{const b=await laden(url(t));if(l!==lauf)return false;if(ctx.state!=='running')continue;await Promise.race([new Promise(r=>{quelle=ctx.createBufferSource();quelle.buffer=b;quelle.connect(ctx.destination);quelle.onended=r;quelle.start()}),warte(b.duration*1000+400)])}catch{}}
 return l===lauf}
export function klang(art){if(ctx?.state!=='running')return;const n={gut:[660,880],gold:[523,659,784,1047],tipp:[420],falsch:[260,220]}[art]||[];n.forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.09;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.3)})}
