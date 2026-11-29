// 背景音樂：過年曲與戰鬥曲（WebAudio 即時合成）
import {AC, MUTE, ensureAC, noise, tone} from './sfx.js';
import {S} from '../core/state.js';
import {$} from '../core/util.js';

/* 背景音樂：過年風（嗩吶、揚琴、鑼鼓），原創曲調 */
let BGM=true;try{BGM=localStorage.getItem('jiao-bgm')!=='0'}catch(e){}
const MU={on:false,next:0,step:0,mood:'calm',bus:null,timer:null,deg:7,flute:false},PENT=[0,2,4,7,9];
const pf=(d,oct)=>{const o=Math.floor(d/5),i=((d%5)+5)%5;return 146.83*Math.pow(2,oct+o+PENT[i]/12)};
function zheng(t,f,v,dec){dec=dec||1.8;const o=AC.createOscillator(),o2=AC.createOscillator(),g2=AC.createGain(),lp=AC.createBiquadFilter(),g=AC.createGain();o.type='triangle';o2.type='sine';o.frequency.setValueAtTime(f*1.012,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);o2.frequency.value=f*2;g2.gain.value=.3;
lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(9000,f*9),t);lp.frequency.exponentialRampToValueAtTime(f*2,t+1.2);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+dec);
o.connect(lp);o2.connect(g2).connect(lp);lp.connect(g).connect(MU.bus);o.start(t);o2.start(t);o.stop(t+dec+.1);o2.stop(t+dec+.1)}
function suona(t,f,d,v){const o=AC.createOscillator(),pk=AC.createBiquadFilter(),lp=AC.createBiquadFilter(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.94,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);
l.frequency.value=6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.014,t+Math.min(.3,d));l.connect(lg).connect(o.frequency);pk.type='peaking';pk.frequency.value=1400;pk.Q.value=1.2;pk.gain.value=8;lp.type='lowpass';lp.frequency.value=3800;
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.setValueAtTime(v*.85,t+Math.max(.04,d-.06));g.gain.linearRampToValueAtTime(0,t+d);o.connect(pk).connect(lp).connect(g).connect(MU.bus);o.start(t);l.start(t);o.stop(t+d+.05);l.stop(t+d+.05)}
const luo=(t,v)=>{[[150,2.2,1],[226,1.6,.5],[301,1.2,.35],[412,.9,.2]].forEach(([f,d,a])=>tone(f,t,d,'sine',v*a,f*.97,MU.bus));noise(t,.5,900,v*.5,MU.bus)},
xiaoluo=(t,v)=>tone(950,t,.35,'sine',v,800,MU.bus),
bo=(t,v)=>{noise(t,.28,6000,v,MU.bus);noise(t,.12,3500,v*.6,MU.bus)},
gu=(t,v)=>{tone(95,t,.3,'sine',v,45,MU.bus);noise(t,.05,160,v*.8,MU.bus)};
/* 旋律：[音級, 八分音符數]，音級 0=D 1=E 2=F# 3=A 4=B 5=高D… */
const song=bars=>{const a=[];bars.forEach(br=>br.forEach(([d,n])=>{a.push([d,n]);for(let k=1;k<n;k++)a.push(null)}));return a};
const SA=song([[[5,1],[5,1],[6,2],[7,2],[6,2]],[[5,2],[4,2],[3,4]],[[3,1],[4,1],[5,2],[7,2],[8,2]],[[7,2],[6,2],[5,4]],[[8,2],[8,1],[7,1],[6,2],[7,2]],[[5,2],[6,2],[3,4]],[[4,1],[5,1],[6,2],[4,1],[3,1],[2,2]],[[3,2],[4,1],[6,1],[5,4]]]),
SB=song([[[7,2],[8,2],[7,1],[6,1],[5,2]],[[6,2],[7,2],[6,4]],[[5,1],[6,1],[7,2],[6,1],[5,1],[3,2]],[[4,2],[5,2],[3,4]],[[7,2],[8,2],[9,2],[8,2]],[[7,1],[8,1],[7,1],[6,1],[5,4]],[[3,1],[3,1],[4,2],[5,2],[6,2]],[[5,8]]]),
ACH=[0,3,3,0,4,3,1,0],BCH=[0,1,0,3,0,0,3,0],TEMPO={calm:104,battle:140};
/* 戰鬥曲：羽調（B 小調五聲），琵琶輪指主旋律＋戰鼓＋低音頑固音型 */
const SW=song([[[9,2],[9,1],[10,1],[9,2],[8,2]],[[7,2],[8,2],[9,4]],[[9,1],[10,1],[11,2],[10,1],[9,1],[8,2]],[[7,4],[6,4]],[[11,2],[12,2],[11,1],[10,1],[9,2]],[[10,2],[9,1],[8,1],[7,4]],[[6,1],[7,1],[8,2],[7,1],[6,1],[5,2]],[[9,8]]]),
WCH=[4,4,6,7,6,5,3,4];
function pipa(t,f,d,v,e){const n=Math.max(1,Math.round(d/(e/2)));for(let k=0;k<n;k++)zheng(t+k*e/2,f,v*(k?.62:1),.22)}
function drone(t,f,d,v){const o=AC.createOscillator(),lp=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=f;lp.type='lowpass';lp.frequency.value=420;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.3);g.gain.linearRampToValueAtTime(0,t+d);o.connect(lp).connect(g).connect(MU.bus);o.start(t);o.stop(t+d+.05)}
function wstep(t,s,e){const sec=Math.floor(s/64)%2,ss=s%64,bar=ss>>3,b=ss%8,r=WCH[bar];
if(sec===0){const ev=SW[ss];if(ev)pipa(t,pf(ev[0],0),ev[1]*e,.05,e)}
else{const hi=bar>=4;if(b%2===0)zheng(t,pf((b%4?7:9)+(hi?(bar-3):0),0),.03,.2);if(hi)zheng(t+e/2,pf(9+(bar-3),0),.02,.18)}
if(b===0)drone(t,pf(r,-1),e*8,.03);
if([0,2,3,4,6].includes(b))zheng(t,pf(r+(b===3?5:0),-1),.09,.35);
const G={0:.26,2:.2,3:.14,4:.26,6:.2,7:.15}[b];if(G)gu(t,G);if(b===3||b===6)gu(t+e/2,.1);if(sec===1&&bar===7&&b>=4)gu(t+e/2,.14);
if(b===2||b===6)noise(t,.06,1500,.05,MU.bus);if(b===0&&bar%2===0)bo(t,.06);if(ss===0)luo(t,.13)}
function mstep(t,s){const M=MU.mood,e=60/TEMPO[M]/2;if(M==='battle')return wstep(t,s,e);const sec=Math.floor(s/64)%4,ss=s%64,bar=ss>>3,b=ss%8,A=sec%2===0,ev=(A?SA:SB)[ss],ch=(A?ACH:BCH)[bar];
if(ev){const f=pf(ev[0],1);if(sec===2){zheng(t,f,.06,.9);if(ev[1]>=2)zheng(t+e,f,.035,.6)}else suona(t,f,ev[1]*e*.95,.04)}
if(M==='calm'){if(b===0||b===4)zheng(t,pf(ch+(b?3:0),-1),.07,.7);if(b===2||b===6){zheng(t,pf(ch,0),.028,.35);zheng(t,pf(ch+2,0),.028,.35)}
if(b===0)gu(t,.16);if(b===4)xiaoluo(t,.03);if(ss===0){luo(t,.12);bo(t,.06)}}
}
function msched(){if(!MU.on||!AC)return;while(MU.next<AC.currentTime+.4){mstep(MU.next,MU.step);MU.next+=60/TEMPO[MU.mood]/2;MU.step++}}
function musicOn(){if(MU.on||!BGM)return;try{ensureAC();MU.bus=AC.createGain();MU.bus.gain.setValueAtTime(0,AC.currentTime);MU.bus.gain.linearRampToValueAtTime(.7,AC.currentTime+1.5);MU.bus.connect(AC.destination);MU.next=AC.currentTime+.15;MU.step=0;MU.on=true;MU.timer=setInterval(msched,100);msched()}catch(e){}}
function musicOff(){if(!MU.on)return;MU.on=false;clearInterval(MU.timer);const b=MU.bus;try{b.gain.cancelScheduledValues(AC.currentTime);b.gain.setValueAtTime(b.gain.value,AC.currentTime);b.gain.linearRampToValueAtTime(0,AC.currentTime+.4);setTimeout(()=>b.disconnect(),600)}catch(e){}}
function setMood(){const m=S.phase==='battle'&&S.bstate==='running'?'battle':'calm';if(m!==MU.mood){MU.mood=m;MU.step=Math.ceil(MU.step/8)*8;if(MU.on&&AC)MU.next=Math.max(MU.next,AC.currentTime+.05)}}
const audioIcon=()=>{$('mute').textContent=MUTE&&!BGM?'🔇':'🔊'};

export const setBGM=v=>(BGM=v);
export {BGM, musicOn, musicOff, setMood, audioIcon};
