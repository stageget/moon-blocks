// 按鈕動作（data-act 對應的處理）
import {godDemo, unitDemo} from './godfx.js';
import {BGM, audioIcon, musicOff, musicOn, setBGM} from '../audio/music.js';
import {MUTE, setMUTE, snd} from '../audio/sfx.js';
import {CDOC, LITE, META, S, TL, gst, norm, save, setCDOC, setLITE, setMETA} from '../core/state.js';
import {$, rnd} from '../core/util.js';
import {MAXST, RAR, RATE, ccost, CCOST, CNEED, DSZ, LVN, POOL, TIERS} from '../data/cards.js';
import {GCOST, GODS, NEED} from '../data/gods.js';
import {fight} from '../game/battle.js';
import {bindCanvas} from '../game/draw.js';
import {GODP, PITY, autoDeck, canUp, gAv, gOwn, glk, validDeck} from '../game/meta.js';
import {addLog, byId, doThrow, endRun, finish, goHome, merge, newRun, offer, perWave, rcost, sell, sellV, startPick} from '../game/run.js';
import {burst} from './fx.js';
import {render} from './render.js';

const ACT={
god:i=>{if(!gAv(GODS[i]))return;S.god=GODS[i].n;addLog('開局神明：'+S.god);S.deck=validDeck();S.phase='deck';render()},
dk:(i,k)=>{const d=S.deck,j=d.indexOf(k);if(j>=0)d.splice(j,1);else if(d.length<DSZ)d.push(k);render()},
deckAuto:()=>{S.deck=autoDeck();render()},
go:()=>{if(!S.deck||S.deck.length!==DSZ)return;META.deck=S.deck.slice();save();addLog('籤筒：'+S.deck.join('、'));startPick();render()},
tab:(i,k)=>{S.tab=k;S.drawRes=null;S.packRes=null;render()},
draw:i=>{const n=i===5?5:1,cost=n===5?45:10;if(META.inc<cost)return;META.inc-=cost;const res=[];for(let k=0;k<n;k++){META.pity++;if(META.pity>=PITY||Math.random()<GODP){META.pity=0;const g=rnd(GODS.filter(x=>!glk(x)));if(!gOwn(g)){META.gods[g.n]=1;res.push({god:g.n,nw:1})}else if(gst(g.n)>=3){META.inc+=20;res.push({god:g.n,rf:1})}else{META.sh[g.n]=(META.sh[g.n]||0)+5;res.push({god:g.n})}continue}let x=Math.random(),rr='中';for(const r of RAR){x-=RATE[r];if(x<=0){rr=r;break}}const av=c=>TL()>=(c.req||0),q=rnd(POOL.filter(c=>c.r===rr&&av(c)).length?POOL.filter(c=>c.r===rr&&av(c)):POOL.filter(c=>c.r==='中'&&av(c))),c=META.cards[q.n];
if(!c){META.cards[q.n]={lv:1,sh:0};res.push({n:q.n,nw:1})}else if(c.lv>=MAXST){META.inc+=3;res.push({n:q.n,rf:1})}else{c.sh++;res.push({n:q.n})}}
S.drawRes=res;save();addLog('求籤：'+res.map(x=>(x.god||x.n)+(x.nw?'（新）':'')).join('、'));render();const gd=res.some(x=>x.god);snd(gd||res.some(x=>x.nw)?'great':'good');if(gd)snd('gong');burst('.dres',gd?44:res.some(x=>x.nw)?26:12,gd?['✨','🌟','🏮','🎆']:['✨','⭐','🎋'],gd?220:150)},
card:(i,k)=>{S.mcard=k;S.modal='card';render()},
unitfx:(i,k)=>{S.mufx={n:k,lv:+i||1,back:S.modal==='offer'?'offer':'card'};S.modal='unitfx';render();unitDemo(k,+i||1)},
unitback:()=>{S.modal=S.mufx&&S.mufx.back||null;render()},
godfx:(i,k)=>{S.mgod=k;S.modal='godfx';render();godDemo(k)},
offinfo:i=>{S.moff=+i;S.modal='offer';render()},
cup:(i,k)=>{const c=META.cards[k];if(!canUp(k))return;META.gold-=ccost(k,c.lv);c.sh-=CNEED[c.lv];c.lv++;save();addLog('「'+k+'」升到 '+c.lv+' 星');render();snd('great')},
pick:i=>{S.modal=null;S.cur={...S.offer[i],tier:'norm'};S.mergeNote='';S.streak=0;S.lastRes=null;S.phase='throw';
if(S.pity){S.pity=false;S.cur.tier='god';S.sub='怨氣化為神助，直接成為神籤！';finish()}else{S.tstate='ready';S.sub='把筊杯擲出去吧'}render();if(S.cur.tier==='god'){snd('great');burst('.table',40,['✨','🌟','🎆'],240)}},
reroll:()=>{const c=rcost();if(S.gold<c)return;S.gold-=c;offer();render()},
ward:()=>{if(S.gold<20)return;S.gold-=20;S.ward++;addLog('買了一張免陰筊');render()},
bless:()=>{if(S.bless||S.gold<15)return;S.gold-=15;S.bless=true;render()},
throw:doThrow,
keep:()=>{S.sub='見好就收，拿下'+TIERS[S.cur.tier].l;finish();render();snd('coin')},
next:()=>{if(S.tstate==='full')return;S.picks++;if(S.picks>=perWave()){S.phase='battle';S.bstate='ready'}else{offer();S.phase='pick'}render()},
fight:fight,
after:()=>{if(S.bstate==='won'){if(S.wave>=10)endRun(true);else{S.wave++;startPick();render()}}else endRun(false)},
again:()=>newRun(S.lvl),
lvl:(i,k)=>{S.sel=k;render()},
lvinfo:(i,k)=>{S.mlv=k;S.modal='lvl';render()},
lvpg:i=>{const tr=$('track');if(tr)tr.scrollBy({left:i*tr.clientWidth*.75,behavior:'smooth'})},
mergeNew:(i,k)=>{const u=byId(k),o=S.overflow;if(!u||!o||(u.lv||1)!==1)return;merge(u,o);S.mergeNote='新籤和「'+u.n+'」合成，升到'+LVN[u.lv]+'！';S.overflow=null;S.tstate='done';render()},
discard:()=>{const o=S.overflow;if(!o)return;const v=sellV(o);S.gold+=v;addLog('放棄「'+o.n+'」，香油錢 +'+v);S.overflow=null;S.tstate='done';render()},
swap:(i,k)=>{const u=byId(k),o=S.overflow;if(!u||!o)return;sell(u);S.army.push(o);addLog('「'+o.n+'」上場');S.overflow=null;S.tstate='done';render()},
mergeArmy:(i,k)=>{if(S.bstate!=='ready')return;const [a,b]=String(k).split(',').map(byId);if(a&&b&&(a.lv||1)===(b.lv||1)){merge(a,b);S.flash=a.id;render()}},
sellArmy:(i,k)=>{if(S.bstate!=='ready')return;const u=byId(k);if(u){sell(u);render()}},
pos:(i,k)=>{if(!((S.phase==='battle'&&S.bstate==='ready')||(S.phase==='throw'&&S.tstate==='full'))||k==='god')return;{const u=byId(k);if(u)u.pos=u.pos==='f'?'b':'f'}render()},
home:()=>goHome(),
shrine:()=>{S.phase='shrine';S.modal=null;S.packRes=null;S.drawRes=null;S.confirmReset=false;render()},
records:()=>{S.phase='records';S.confirmReset=false;S.confirmWipe=false;render()},
wipe:()=>{if(!S.confirmWipe){S.confirmWipe=true;render();return}setCDOC(null);try{Object.keys(localStorage).filter(k=>k.startsWith('jiao-')).forEach(k=>localStorage.removeItem(k))}catch(e){}try{Object.keys(sessionStorage).filter(k=>k.startsWith('jiao-')).forEach(k=>sessionStorage.removeItem(k))}catch(e){}location.reload()},
modal:(i,k)=>{S.modal=k||null;S.confirmQuit=false;render()},
spd:()=>{S.spd=S.spd===2?1:2;render()},
pause:()=>{S.modal='pause';S.confirmQuit=false;render()},
back:()=>{if(S.phase==='deck'){S.phase='god';render()}else goHome()},
lite:()=>{setLITE(!LITE);try{localStorage.setItem('jiao-lite',LITE?'1':'0')}catch(e){}$('app').classList.toggle('lite',LITE);if(S.phase==='battle'&&S.B)bindCanvas();render()},
quit:()=>{if(!S.confirmQuit){S.confirmQuit=true;render();return}S.modal=null;S.confirmQuit=false;if(S.phase==='god'||S.phase==='deck')goHome();else endRun(false)},
drawer:()=>$('drawer').classList.toggle('open'),
mute:()=>{setMUTE(!MUTE);try{localStorage.setItem('jiao-mute',MUTE?'1':'')}catch(e){}audioIcon();if(S.modal)render()},
bgm:()=>{setBGM(!BGM);try{localStorage.setItem('jiao-bgm',BGM?'1':'0')}catch(e){}BGM?musicOn():musicOff();audioIcon();if(S.modal)render()},
start:(i,k)=>{S.modal=null;newRun(k)},
pack:()=>{if(META.inc<20)return;META.inc-=20;S.confirmReset=false;S.packRes=[0,1,2].map(()=>{const g=rnd(GODS.filter(x=>!glk(x)));if(gst(g.n)>=3){META.inc+=6;return{g,t:'已滿階ß → 香火 +6'}}META.sh[g.n]=(META.sh[g.n]||0)+3;return{g,t:'碎片 +3'}});save();addLog('開神明包：'+S.packRes.map(x=>x.g.n).join('、'));render();snd('great');burst('.cards',20,['✨','⭐'],160)},
buy:i=>{const g=GODS[i];if(glk(g)||META.inc<5||gst(g.n)>=3)return;META.inc-=5;META.sh[g.n]=(META.sh[g.n]||0)+1;save();render()},
up:i=>{const g=GODS[i],s=gst(g.n),need=NEED[s];if(!need||(META.sh[g.n]||0)<need||META.gold<GCOST[s])return;META.gold-=GCOST[s];META.sh[g.n]-=need;META.st[g.n]=s+1;save();addLog(g.n+'升到 '+(s+1)+' 階');render();snd('great')},
reset:()=>{if(!S.confirmReset){S.confirmReset=true;render();return}setMETA({v:2,inc:40,gold:200,sh:{},st:{},hist:[],best:0,bestDmg:0,tl:1,xp:0});norm();save();S.confirmReset=false;S.packRes=null;addLog('廟埕進度已重置');render()}};

export {ACT};
