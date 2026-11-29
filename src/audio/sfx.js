// 音效（WebAudio 即時合成）
let AC=null,MUTE=false;try{MUTE=!!localStorage.getItem('jiao-mute')}catch(e){}
function tone(f,t,d,type,v,f2,dest){const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.2,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(dest||AC.destination);o.start(t);o.stop(t+d+.05)}
function noise(t,d,fq,v,dest){const b=AC.createBuffer(1,Math.ceil(AC.sampleRate*d),AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=fq;f.Q.value=3;g.gain.value=v||.5;s.connect(f).connect(g).connect(dest||AC.destination);s.start(t)}
const SFX={click:t=>tone(520,t,.06,'triangle',.12),
draw:t=>{for(let i=0;i<6;i++)noise(t+i*.05,.04,1800+Math.random()*900,.35)},
clack:t=>{noise(t+.55,.06,1100,.9);tone(380,t+.55,.08,'triangle',.25);noise(t+.68,.05,1400,.7);tone(460,t+.68,.07,'triangle',.2)},
good:t=>[523,659,784].forEach((f,i)=>tone(f,t+i*.08,.25,'triangle',.18)),
great:t=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,t+i*.07,.45,'triangle',.18)),
laugh:t=>tone(400,t,.35,'sine',.18,720),
bad:t=>tone(300,t,.5,'sawtooth',.1,110),
hit:t=>{noise(t,.12,600,.6);tone(160,t,.12,'square',.08,60)},
coin:t=>{tone(1320,t,.1,'square',.07);tone(1760,t+.08,.2,'square',.07)},
gong:t=>{tone(110,t,1.8,'sine',.4);tone(220,t,1.2,'sine',.15);tone(331,t,.9,'sine',.08)},
lose:t=>[392,330,262].forEach((f,i)=>tone(f,t+i*.18,.4,'triangle',.18))};
function ensureAC(){AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended'&&!document.hidden)AC.resume();return AC}
function snd(k){if(MUTE)return;try{ensureAC();SFX[k](AC.currentTime)}catch(e){}}

export const setMUTE=v=>(MUTE=v);
export {AC, MUTE, tone, noise, ensureAC, snd};
