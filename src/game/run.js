// 局內流程：抽籤、擲筊、合成、陣容數值、開局與結算
import {snd} from '../audio/sfx.js';
import {G, MAXTL, META, S, TL, XPN, gs, save, setS} from '../core/state.js';
import {stars} from '../core/util.js';
import {SSV, rgOf, SCALE, CSM, LV, LVN, POOL_N, ROLE, TIERS} from '../data/cards.js';
import {chOf, enName, EN, bossOf, themeOf} from '../data/enemies.js';
import {SM} from '../data/gods.js';
import {LVS, LV_, lvOpen, lvXp, nextLv, perkTxt} from '../data/levels.js';
import {RH, TEMPLE} from './battle.js';
import {cst, owned} from './meta.js';
import {burst} from '../ui/fx.js';
import {render} from '../ui/render.js';

// 品質倍率：合成過的兵將用 tm（兩支品質倍率的平均），沒合成過的用品質本身的倍率
const tmOf=u=>u.tm||TIERS[u.tier].m,mult=u=>tmOf(u)*LV[u.lv||1];
const LTH=k=>themeOf(k);
// 每波小怪數量（第 1 波 18 隻，第 10 波 72 隻）；數量多，所以單隻小怪的血量、攻擊、金幣、漏怪傷害用 MOB 打折
const MOB={hp:.3,atk:.4,coin:1/3,leak:1/3};
// 難度曲線：第 3 波起每批混入精英怪；第 6 波起小怪血量逐波加重；第 5 波 BOSS 血量 35%；最終 BOSS 血量 45%，剩一半時狂暴
// 漏怪傷害上限（佔神明血量）：後面章節難度倍率高，一隻精英飛怪漏掉就可能扣光神明，所以設上限
const LEAKCAP={mob:.08,el:.2,boss:.5};
const ELITE={hp:4,atk:2,coin:6,leak:3},BOSS5={hp:.35,atk:.8},BOSS10={hp:.45},ENRAGE={at:.5,spd:1.6,atk:1.3,adds:2};
const mobCurve=w=>1+Math.max(0,w-5)*.0625,eliteN=w=>w<3?0:w<6?3:6;
const foeHp=(E,w,el)=>EHP(w)*(E.boss?E.hp*(w<10?BOSS5.hp:BOSS10.hp):E.hp*MOB.hp*mobCurve(w)*(el?ELITE.hp:1)),foeAtk=(E,w,el)=>EAT(w)*(E.boss?E.atk*(w<10?BOSS5.atk:1):E.atk*MOB.atk*(el?ELITE.atk:1));
function waveList(w){const n=12+6*w,L=[],W=LTH(S.lvl).w,ks=Object.keys(W),tot=ks.reduce((s,k)=>s+W[k],0);for(let i=0;i<n;i++){let x=Math.random()*tot,k=ks[0];for(const q of ks){x-=W[q];if(x<=0){k=q;break}}L.push(k)}{const ne=eliteN(w);for(let i=0;i<ne;i++){const j=Math.floor(n*(i+.5)/ne);L[j]=L[j]+'*'}}/* 字尾 * 代表精英怪 */if(w===5)L.splice(Math.floor(n*.6),0,bossOf(S.lvl));if(w===10)L.push(bossOf(S.lvl));return L}
function enemy(w){const boss=w===5||w===10;return{boss,name:w===5||w===10?enName(bossOf(S.lvl),chOf(S.lvl)):'妖群',list:waveList(w)}}
const EHP=w=>(7+w*w*.9+w*3)*SM_()*SCALE,EAT=w=>(1.5+w*.8)*SM_()*SCALE;
const SM_=()=>(LV_[S.lvl]||LVS[0]).m;
function drawOne(ex){let D=(S.deck&&S.deck.length?S.deck:owned()).map(n=>POOL_N[n]).filter(Boolean);if(ex&&D.some(q=>q.n!==ex))D=D.filter(q=>q.n!==ex);/* ex：笑筊換籤時排除原本那支 */const W={上上:.7,上:.85,中:1,下:.9,下下:.8};let x=Math.random()*D.reduce((s,q)=>s+W[q.r],0),p=D[D.length-1];for(const q of D){x-=W[q.r];if(x<=0){p=q;break}}
const st=cst(p.n),m=CSM[st];return{...p,a:p.a*m,h:p.h*m,g:p.g?p.g*m:p.g,star:st}}
function offer(){S.offer=[drawOne(),drawOne(),drawOne()];snd('draw')}
function perWave(){return S.god==='土地公'?(gs()>=3?4:3):2}
const rcost=()=>S.god==='土地公'&&gs()>=2?5:10;
function addLog(t){S.log.unshift(t);if(S.log.length>50)S.log.pop()}
function power(roll){const g=G(),gm=SM[gs()];let atk=g?g.a*gm:4*SCALE,hp=g?g.h*gm:15*SCALE,am=1,hm=1;const gk=1.2+.1*(gs()-1);const parts=[{k:'god',v:atk,hv:hp}];const cnt={};S.army.forEach(u=>cnt[u.t]=(cnt[u.t]||0)+1);
S.army.forEach((u,i)=>{const m=mult(u);let k=1;if(S.god==='關公'&&u.t==='戰')k*=gk+.1;if(S.god==='月老'&&cnt[u.t]>=2)k*=gk;if(S.god==='三太子'&&(u.t==='射'||u.t==='法'))k*=gk;
const a=u.sp==='rand'?(roll?Math.random()*18*SCALE:9*SCALE):u.a;atk+=a*m*k;parts.push({k:u.id,v:a*m*k,hv:u.h*m*k,ba:a*m,bh:u.h*m,kk:k});hp+=u.h*m*k;if(u.sp==='atk10')am+=.1;if(u.sp==='hp15')hm+=.15});
return{atk:Math.max(1,Math.round(atk*am)),hp:Math.max(1,Math.round(hp*hm)),parts,am,hm}}
function income(){return S.army.reduce((s,u)=>s+(u.g?Math.round(u.g*mult(u)):0),0)}
// 借運：陣容裡有借運、而且香油錢夠付時，這一擲聖筊機率提高（從陰筊、笑筊各扣一些）
function luckOf(){const u=S.army.filter(x=>x.ss==='luck').sort((a,b)=>(b.lv||1)-(a.lv||1))[0];if(!u)return null;const l=(u.lv||1)-1;return{p:SSV.luck.p[l],c:SSV.luck.c[l],on:S.gold>=SSV.luck.c[l]}}
function odds(){let s=.5,l=.25,y=.25;if(S.bless){s=.7;l=.15;y=.15}{const L=luckOf();if(L&&L.on){const dy=Math.min(y,L.p*.6),dl=Math.min(l,L.p-dy);s+=dy+dl;y-=dy;l-=dl}}if(S.god==='媽祖'&&gs()>=3){s+=.05;y-=.05}const sh=Math.min(y,.08*S.army.filter(u=>u.sp==='laugh').length);return{s,l:l+sh,y:y-sh}}
function toss(){const o=odds(),x=Math.random();return x<o.s?'聖':x<o.s+o.l?'笑':'陰'}
function newRun(k){k=LV_[k]&&lvOpen(k)?k:nextLv();setS({stage:LV_[k].c,lvl:k,phase:'god',god:null,wave:1,gold:20+(TL()>=2?10:0),grudge:0,ward:TL()>=4?1:0,bless:false,pity:false,army:[],picks:0,offer:[],cur:null,streak:0,log:[],foe:null,rd:{},rdT:0,gpos:'b',uid:0,gone:{}});render()}
const cap=()=>8+(S.wave>=4?1:0)+(S.wave>=7?1:0);
const sellV=u=>({上上:8,上:6,下下:6}[u.r]||4)*(u.copies||1);
function merge(keep,o){if((keep.lv||1)!==(o.lv||1)||(keep.lv||1)>=3)return;keep.copies=(keep.copies||1)+(o.copies||1);const best=Math.max(mult(keep),mult(o));keep.lv=(keep.lv||1)+1;keep.tm=Math.max((tmOf(keep)+tmOf(o))/2,best/LV[keep.lv],TIERS.norm.m);/* 保底：合成後不會比合成前較強的那支弱，品質最低算普通 */keep.tier=Object.keys(TIERS).reduce((b,k)=>Math.abs(TIERS[k].m-keep.tm)<Math.abs(TIERS[b].m-keep.tm)?k:b,'norm');
const i=S.army.indexOf(o);if(i>=0)S.army.splice(i,1);addLog('「'+keep.n+'」合成 → '+LVN[keep.lv]+'・'+TIERS[keep.tier].l)}
// 兵將已滿時的新籤：陣容有空位就自動上場
function placeNew(){const o=S.overflow;if(!o||S.army.length>=cap())return false;S.army.push(o);addLog('「'+o.n+'」上場');S.mergeNote='「'+o.n+'」上場了！';S.overflow=null;S.tstate='done';return true}
function sell(u){const i=S.army.indexOf(u);if(i<0)return 0;S.gone[u.id]=u.n+'（已移除）';S.army.splice(i,1);const v=sellV(u);S.gold+=v;addLog('移除「'+u.n+'」，香油錢 +'+v);return v}
function finish(){const c=S.cur;S.tstate='done';S.mergeNote='';c.id=++S.uid;c.lv=1;c.copies=1;c.pos=ROLE[c.t].pos;
if(S.army.length<cap()){S.army.push(c);addLog('「'+c.n+'」→ '+TIERS[c.tier].l)}else{S.tstate='full';S.overflow=c}if(c.sp==='grudge')S.grudge++;
if(S.grudge>=3){S.grudge=0;S.pity=true;addLog('怨氣滿了！下一支籤保底神籤')}}
const lvt=u=>(u.lv||1)>1?LVN[u.lv]+'・':'';
const byId=k=>S.army.find(u=>String(u.id)===String(k));
const lab=k=>{if(k==='god')return S.god+stars(gs())+'（廟）';const u=byId(k);return u?u.n+'・'+lvt(u)+TIERS[u.tier].l:(S.gone[k]||'已離隊');};
const canMerge=(a,b)=>!!(a&&b&&a!==b&&a.n===b.n&&(a.lv||1)===(b.lv||1)&&(a.lv||1)<3),hasMate=a=>S.army.some(b=>canMerge(a,b));
const lab2=k=>k==='god'?S.god:(byId(k)||{n:'?'}).n;
// brk：戰鬥中點兵將時顯示「本身數值＋各項加成」（主神被動、燈籠攻擊、平安符生命）
function mkUnits(p){return p.parts.map(x=>{const g=x.k==='god',rh=g?TEMPLE*(1+.1*(TL()-1)):RH[byId(x.k).t],mh=Math.max(1,Math.round(x.hv*rh*p.hm));let brk=null;
 if(!g){const kk=x.kk||1,ga=x.ba*(kk-1),gh=x.bh*rh*(kk-1);brk={a:[x.ba,[[S.god,ga],['燈籠',x.v*(p.am-1)]].filter(q=>q[1]>.05)],h:[x.bh*rh,[[S.god,gh],['平安符',x.hv*rh*(p.hm-1)]].filter(q=>q[1]>.5)]}}
 return{k:x.k,atk:Math.max(0,x.v*p.am),hp:mh,mh,pos:g?'t':byId(x.k).pos,brk}})}
function units(){if(S.fb&&S.fb.us)return S.fb.us;return mkUnits(power(false))}
function doThrow(){snd('clack');const L=luckOf();let r=toss(),ward=false;if(L&&L.on){S.gold-=L.c;S.luckPaid=L.c}else S.luckPaid=0;if(r==='陰'&&S.ward>0){S.ward--;ward=true;r=toss()}
S.bless=false;S.lastRes=r;S.anim=true;const c=S.cur;let sub;
if(S.streak===0){
if(r==='聖'){c.tier='norm';S.streak=1;S.tstate='streak';sub='一平一凸，神明同意。要收手，還是再擲拚金籤？'}
else if(r==='笑'){if(Math.random()<.5){c.tier='mut';sub='神明笑而不答……籤變異強化了！'}else{const o=drawOne(c.n);S.cur={...o,tier:'norm'};S.swapFx={from:c.n,to:o.n};sub='神明笑而不答……「'+c.n+'」變成了「'+o.n+'」'}finish()}
else{if(S.god==='媽祖'){c.tier='norm';sub='兩凸朝上，但媽祖庇佑，籤照拿'}else{c.tier='weak';S.grudge++;sub='兩凸朝上，籤效果減弱，怨氣 +1'}finish()}}
else{
if(r==='聖'){S.streak++;if(S.streak>=3){c.tier='god';sub='連三聖筊！升級成神籤';finish()}else{c.tier='gold';sub='連兩聖筊！已經是金籤，還要再賭嗎？'}}
else if(r==='笑'){sub='神明笑而不答，維持現狀，可以再擲'}
else if(S.god==='媽祖'&&gs()>=2){c.tier='norm';sub='陰筊，升級歸零，但媽祖庇佑沒有減弱';finish()}
else{c.tier='weak';S.grudge++;sub='貪心了……陰筊，升級全沒了，籤還被減弱（怨氣 +1）';finish()}}
S.sub=(ward?'免陰筊生效，重擲一次。':'')+sub;render();const tr=S.cur.tier;setTimeout(()=>{snd(r==='聖'?(tr==='god'?'great':'good'):r==='笑'?'laugh':'bad');if(r==='聖')burst('.table',tr==='god'?40:tr==='gold'?22:12,tr==='god'?['✨','🌟','🪙','🎆']:['✨','⭐'],tr==='god'?240:140)},680)}
function endRun(victory){S.victory=victory;S.cleared=victory?10:S.wave-1;S.incense=Math.round((S.cleared*50+(victory?250:0))*(TL()>=3?1.1:1));/* 香火不乘關卡難度，避免後面章節一場拿太多 */{const r=META.lv[S.lvl]||{b:0,w:0},nx=LVS[LVS.findIndex(L=>L.k===S.lvl)+1];r.b=Math.max(r.b,S.cleared);S.newUnlock=victory&&!r.w&&nx?nx.k:null;if(victory)r.w=1;META.lv[S.lvl]=r}S.xpGain=0;S.lvUps=[];if(victory&&TL()<MAXTL){S.xpGain=lvXp(LV_[S.lvl]);META.xp+=S.xpGain;while(TL()<MAXTL&&META.xp>=XPN(TL())){META.xp-=XPN(TL());META.tl=TL()+1;S.lvUps.push(TL());addLog('廟埕升到 Lv'+TL()+'：'+perkTxt(TL()))}}META.inc+=S.incense;S.coins=Math.round(((S.coinE||0)+(victory?50:0))*SM_());META.gold+=S.coins;META.best=Math.max(META.best,S.cleared);S.newDmg=S.rdT>META.bestDmg&&S.rdT>0;if(S.newDmg)META.bestDmg=Math.round(S.rdT);
META.hist.unshift({g:S.god,s:gs(),w:S.cleared,d:Math.round(S.rdT),win:victory,t:Date.now()});META.hist=META.hist.slice(0,10);save();S.phase='end';render();if(victory){snd('gong');setTimeout(()=>burst('.big',36,['🎉','🪙','✨','🧧'],220),200)}}
function startPick(){S.picks=0;S.foe=enemy(S.wave);S.fb=null;S.B=null;offer();S.phase='pick'}
function goHome(){setS({phase:'home',army:[],log:[],god:null,foe:null,wave:1,gold:0,grudge:0,ward:0,packRes:null,confirmReset:false});render()}

// 順風耳「順風千里」：陣容裡有千里眼時，射程和千里眼一樣（整備畫面顯示用；戰鬥中 battle.js 會依千里眼是否還活著即時切換）
const rgEff=a=>a.ss==='pair'&&S.army.some(x=>x.n==='千里眼')?Math.max(rgOf(a),rgOf(POOL_N['千里眼'])):rgOf(a);
export {LEAKCAP, ELITE, ENRAGE, foeHp, foeAtk, luckOf, rgEff, tmOf, placeNew, MOB, mult, LTH, EHP, EAT, SM_, offer, perWave, rcost, addLog, power, income, odds, newRun, cap, sellV, merge, sell, finish, lvt, byId, lab, canMerge, hasMate, mkUnits, units, doThrow, endRun, startPick, goHome};
