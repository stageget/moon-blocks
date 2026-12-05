// 即時戰鬥：生怪、移動、攻擊、技能、勝負
import {snd} from '../audio/sfx.js';
import {LITE, S, gs} from '../core/state.js';
import {$, nf, rnd} from '../core/util.js';
import {SSV, SCALE, ROLE, mgOf, rgOf} from '../data/cards.js';
import {EN, SNK, enName, foesOf, rideOf, snackOf, carOf, CAR} from '../data/enemies.js';
import {ATK_T, draw} from './draw.js';
import {LEAKCAP, ELITE, ENRAGE, foeAtk, foeHp, EAT, EHP, MOB, SM_, addLog, byId, income, mkUnits, power} from './run.js';
import {burst, quake} from '../ui/fx.js';
import {dmgBody} from '../ui/parts.js';
import {unitBody} from '../ui/modals.js';
import {render} from '../ui/render.js';

// 法師範圍攻擊：主要目標吃全額，被波及的妖怪吃 SPLASH（雷公的天雷不受影響）
const SPLASH=.6;
// 每波分 WB 批出怪，批次之間停 WGAP 秒（場上清空就縮短成 1.5 秒）
const WB=3,WGAP=6;
const TEMPLE=3,RH={戰:2.5,坦:3,射:2,法:2,輔:2},SKN={媽祖:'慈航普渡',關公:'青龍偃月斬',土地公:'土地撒錢',月老:'牽紅線',三太子:'風火輪'};
const FX=360,BX=230,TX=80,IMGC={};
// 白衣鬼隱身：離前排 200 以外時打不到
// 被門神擋下的妖怪站在門外（門畫在門神前方），其他兵將擋下的站在兵將面前
const STAND=u=>u.x+(u.a&&u.a.ss==='gate'?95:30);
const hid=e=>e.E.inv&&e.x>FX+200;
const lead=f=>{let b=null;for(const e of S.B.es)if(!e.dead&&!hid(e)&&f(e)&&(!b||e.x<b.x))b=e;return b};
function addFx(o){if(o.k==='n'&&S.B.fx.length>140)return;S.B.fx.push(Object.assign({t:0,life:.7},o))}
function spawnE(k,x){const el=k.endsWith('*');if(el)k=k.slice(0,-1);const E=EN[k],B=S.B,e={k,E,el,x:x||1060,lat:.12+Math.random()*.76,hp:foeHp(E,S.wave,el),atk:foeAtk(E,S.wave,el),spd:E.spd*(.9+Math.random()*.2),fly:!!E.fly,boss:!!E.boss,tg:null,cd:.6,hitT:0,dieT:0,dead:false,sk:0};e.mh=e.hp;{const rd=rideOf(k,S.stage);if(rd){e.ride=1;e.rdm=rd;e.spd*=rd}}{const cm=carOf(k,S.stage);if(cm){e.car=1;e.spd*=cm}}if(e.boss){e.lat=.5;B.banner={txt:enName(k,S.stage)+' 出現！',t:0};B.line=enName(k,S.stage)+' 出現了！';snd('gong')}B.es.push(e)}
// 門神的門：擋下 BOSS 的衝撞／撲擊（每波重新算），擋下時門破、碎片飛散；回傳擋下的門神
function gateBlock(e){const B=S.B,gu=B.us.find(u=>u.hp>0&&u.a.ss==='gate'&&(u.door==null?(u.door=SSV.gate.doors[(u.a.lv||1)-1]):u.door)>0);if(!gu)return null;gu.door--;e.sealed=1;
 for(let i=0;i<10;i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,v=90+Math.random()*120;addFx({k:'shard',x:gu.x+60,lat:gu.lat,vx:Math.cos(a)*v,vy:Math.sin(a)*v,sp:Math.random()*10,life:.9})}
 addFx({k:'n',x:gu.x,lat:gu.lat,txt:gu.door>0?'門擋下衝撞！':'門被撞破了！',col:'#ffd36a',big:1});quake();return gu}
function dmgE(e,d,k){const B=S.B;if(e.dead||d<=0)return;if(e.E.dodge&&Math.random()<e.E.dodge){addFx({k:'n',x:e.x,lat:e.lat,txt:'閃避',col:'#c8fff4',fly:e.fly});return}if(e.E.burn&&k!=='god'){const au=byId(k);if(au&&au.t==='法')d*=1.5}if(e.cur>0)d*=1+e.curV;if(e.ride===1&&e.hp-d>0){e.ride=0;e.spd/=e.rdm;addFx({k:'n',x:e.x,lat:e.lat,txt:'摔車！',col:'#ffcf4a',big:1});addFx({k:'bike',x:e.x+20,lat:e.lat,life:2.5,col:e.k==='狐'?'#d8261c':'#4fb3d9'})}if(e.k==='年'){const su=B.us.find(u=>String(u.k)===String(k));if(su&&su.a.n==='鞭炮')d*=3}e.hp-=d;e.hitT=.15;const su2=k==='god'?null:byId(k),nk=k==='god'?k:su2?su2.n:String(S.gone[k]||'').replace('（已移除）','')||'已離隊';S.rd[nk]=(S.rd[nk]||0)+d;S.rdT+=d;if(d>=1)addFx({k:'n',x:e.x,lat:e.lat,txt:nf(d),col:'#ffe08a',fly:e.fly,big:e.boss});if(B.t-B.lastS>.16){snd('hit');B.lastS=B.t}
if(!e.ate&&!e.boss&&e.hp>0&&e.hp<e.mh*SNK.at&&snackOf(e.k,S.stage)){e.ate=1;e.eatT=SNK.t;addFx({k:'n',x:e.x,lat:e.lat,txt:e.k==='殭'?'吃便當…':'吃茶葉蛋…',col:'#ffe9a8'})}
if(e.car===1&&e.hp>0&&e.hp<e.mh*CAR.at){/* 跑車妖王爆胎 */e.car=0;e.spd/=CAR.m;addFx({k:'n',x:e.x,lat:e.lat,txt:'爆胎！',col:'#ffcf4a',big:1});for(let i=0;i<8;i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,v=90+Math.random()*120;addFx({k:'shard',x:e.x,lat:e.lat,vx:Math.cos(a)*v,vy:Math.sin(a)*v,sp:Math.random()*10,life:.8})}B.line=enName(e.k,S.stage)+'爆胎了，衝不動了！';snd('hit')}
if(e.boss&&S.wave===10&&!e.enr&&e.hp>0&&e.hp<e.mh*ENRAGE.at){e.enr=1;e.spd*=ENRAGE.spd;e.atk*=ENRAGE.atk;B.banner={txt:enName(e.k,S.stage)+' 狂暴了！',t:0};B.line=enName(e.k,S.stage)+'狂暴了，叫來精英護衛！';quake();snd('gong');for(let i=0;i<ENRAGE.adds;i++)spawnE(foesOf(S.lvl)[i%4]+'*',Math.min(1060,e.x+40+i*30));B.total+=ENRAGE.adds}
if(e.hp<=0&&e.E.boom){addFx({k:'r',x:e.x,lat:e.lat,rad:120,col:'#ff9a3a',life:.45});addFx({k:'zone',x:e.x,lat:e.lat,rad:90,ty:'fire',life:.8});B.us.forEach(u=>{if(u.hp>0&&Math.hypot(u.x-e.x,(u.lat-e.lat)*240)<=140)hurt(u,e.atk*1.5)})}
if(e.hp<=0){e.dead=true;e.dieT=.5;if(e.cur>0){/* 黑貓厄運傳染：詛咒跳到附近還沒被詛咒的妖怪 */const C=SSV.curse;B.es.filter(o=>!o.dead&&o!==e&&!(o.cur>0)&&dist(o,e.x,e.lat)<=C.jr).sort((a,b)=>dist(a,e.x,e.lat)-dist(b,e.x,e.lat)).slice(0,C.jn).forEach(o=>{o.cur=C.t;o.curV=e.curV;addFx({k:'cj',x:e.x,lat:e.lat,x2:o.x,lat2:o.lat,life:.45,fly:e.fly,fly2:o.fly})})}{/* 破釜沉舟殺敵回血 */const bu=B.us.find(u=>String(u.k)===String(k)&&u.hp>0&&u.a.ss==='berserk');if(bu){const h=bu.mh*SSV.berserk.heal;bu.hp=Math.min(bu.mh,bu.hp+h);addFx({k:'n',x:bu.x,lat:bu.lat,txt:'+'+nf(h),col:'#7dff9c'})}}S.coinE=(S.coinE||0)+(e.boss?20:MOB.coin*(e.el?ELITE.coin:1));if(!e.boss){const fu=B.us.find(u=>u.hp>0&&u.a.ss==='fortune');if(fu&&Math.random()<SSV.fortune.p[(fu.a.lv||1)-1]){S.gold+=1;addFx({k:'n',x:e.x,lat:e.lat,txt:'🧧+1',col:'#ffd36a'});for(let i=0;i<3;i++){const a=-Math.PI/2+(Math.random()-.5)*1.6,v=80+Math.random()*80;addFx({k:'cn',x:e.x,lat:e.lat,vx:Math.cos(a)*v,vy:Math.sin(a)*v,sp:Math.random()*8,life:.7})}}}if(e.tg&&e.tg!==B.god&&e.tg.eng)e.tg.eng--;e.tg=null}}
function hurt(t,d,q){const B=S.B;if(t.hp<=0)return;
if(t.wellOn)d*=1-SSV.well.dr;if(t.a&&t.a.ss==='gate')d*=1-SSV.gate.dr[(t.a.lv||1)-1];if(t.a&&t.a.ss==='bell'){const l=(t.a.lv||1)-1;d*=1-SSV.bell.dr[l];if(!t.shU&&t.hp-d<t.mh*.5){t.shU=1;t.sh=t.mh*SSV.bell.sh[l];addFx({k:'bell',x:t.x,lat:t.lat,life:.8});B.line=t.a.n+'張開金鐘罩！'}if(t.sh>0){const ab=Math.min(t.sh,d);t.sh-=ab;d-=ab;if(d<=0)return}}
t.hp=Math.max(0,t.hp-d);if(!q){t.hitT=.2;addFx({k:'n',x:t.x,lat:t.lat,txt:'-'+nf(d),col:'#ff8a7a'})}
if(t===B.god){if(B.t-B.lastQ>.6){quake();B.lastQ=B.t}if(t.hp<=0){S.bstate='lost';B.line='廟被攻破了……'}}else if(t.hp<=0){B.es.forEach(e=>{if(e.tg===t)e.tg=null});t.eng=0;B.line=t.a.n+' 倒下了'}}
// 神威特效：每位神明一種（sk 全畫面光芒、pl 補血光點、sl 偃月刀弧、cn 金幣、wh 風火輪、th 紅線），省電模式粒子減半
const GCOL={媽祖:'#6fffd2',關公:'#9dff6a',土地公:'#ffd36a',三太子:'#ff7a3a',月老:'#ff5a8a'};
// 神威的視覺特效（戰鬥和求籤頁的神威展示共用）；要在造成傷害之前呼叫，斬痕、紅線才會對準被打的妖怪
function skFxOf(B,god){const col=GCOL[god]||'#ffd36a',few=LITE?.5:1,add=o=>B.fx.push(Object.assign({t:0,life:.7},o)),rnd=Math.random,ld=f=>{let b=null;for(const e of B.es)if(!e.dead&&f(e)&&(!b||e.x<b.x))b=e;return b};
B.skG=1;B.banner={txt:SKN[god]+'！',t:0,col};add({k:'sk',x:TX,lat:.5,col,life:1.2});
if(god==='媽祖'){B.us.forEach(u=>{if(u.hp>0)for(let i=0;i<6*few;i++)add({k:'pl',x:u.x,lat:u.lat,ox:(rnd()-.5)*40,dl:rnd()*.4,life:1.1})});[0,.25].forEach(dl=>add({k:'wv',x:TX,lat:.5,col,dl,life:1.1}))}
else if(god==='關公'){add({k:'sl',x:FX,lat:.5,rad:280,col,life:.6});B.es.forEach(e=>{if(!e.dead&&e.x<FX+280)add({k:'cut',x:e.x,lat:e.lat,life:.35,a:rnd()*3})})}
else if(god==='土地公'){for(let i=0;i<26*few;i++){const a=-Math.PI/2+(rnd()-.5)*2.2,v=160+rnd()*220;add({k:'cn',x:TX,lat:.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,sp:rnd()*8,life:1.1+rnd()*.3})}}
else if(god==='三太子'){[.2,.5,.8].forEach((l,i)=>add({k:'wh',x:TX,x1:1060,lat:l,dl:i*.08,life:.9}))}
else if(god==='月老'){B.us.forEach(u=>{if(u.hp<=0||u.atk<.5)return;const tg=ld(e=>e.x<=u.x+u.rng+(u.R.mel?30:0));if(tg)add({k:'th',x:u.x,lat:u.lat,x2:tg.x,lat2:tg.lat,life:.9})});for(let i=0;i<16*few;i++){const a=-Math.PI/2+(rnd()-.5)*1.6,v=60+rnd()*120;add({k:'cn',hv:1,x:TX,lat:.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1.2+rnd()*.4})}}}
function skill(){const B=S.B,g=B.god,gi=gs()-1;skFxOf(B,S.god);snd('great');
if(S.god==='媽祖'){const pc=[.3,.4,.5][gi];B.us.forEach(u=>{if(u.hp>0){u.hp=Math.min(u.mh,u.hp+u.mh*pc);addFx({k:'n',x:u.x,lat:u.lat,txt:'+'+nf(u.mh*pc),col:'#7dff9c'})}});B.line='媽祖「慈航普渡」治療所有兵將'}
else if(S.god==='關公'){const d=g.atk*[3,4,5][gi];B.es.forEach(e=>{if(!e.dead&&e.x<FX+280)dmgE(e,d,'god')});B.line='關公「青龍偃月斬」橫掃前線'}
else if(S.god==='土地公'){const n=[4,6,9][gi];S.gold+=n;addFx({k:'n',x:TX,lat:.5,txt:'🧧 +'+n,col:'#ffd36a',big:1});B.line='土地公撒錢，香油錢 +'+n}
else if(S.god==='三太子'){const d=g.atk*[2,2.5,3][gi];B.es.forEach(e=>{if(!e.dead)dmgE(e,d,'god')});B.line='三太子「風火輪」橫掃全場'}
else if(S.god==='月老'){const pc=[.3,.45,.6][gi];B.us.forEach(u=>{if(u.hp<=0||u.atk<.5)return;const t=lead(e=>e.x<=u.x+u.rng+(u.R.mel?30:0));if(t)dmgE(t,u.atk*pc,u.k)});B.line='月老「牽紅線」兵將同時追加攻擊'}}
const dist=(e,x,l)=>Math.hypot(e.x-x,(e.lat-l)*240);
function near(x,l,r,n,first){const out=first?[first]:[];B_es().filter(e=>!e.dead&&!hid(e)&&e!==first&&dist(e,x,l)<=r).sort((a,b)=>dist(a,x,l)-dist(b,x,l)).slice(0,n-out.length).forEach(e=>out.push(e));return out}
const B_es=()=>S.B.es;
function magic(u,tg,mg){const B=S.B;if(mg.m==='chain'){let cur=tg,d=u.atk;const hit=[tg],pts=[{x:u.x,lat:u.lat},{x:tg.x,lat:tg.lat}];dmgE(tg,d,u.k);
while(hit.length<mg.n){const nx=B.es.filter(e=>!e.dead&&!hit.includes(e)&&dist(e,cur.x,cur.lat)<=170).sort((a,b)=>dist(a,cur.x,cur.lat)-dist(b,cur.x,cur.lat))[0];if(!nx)break;d*=.85;dmgE(nx,d,u.k);hit.push(nx);pts.push({x:nx.x,lat:nx.lat});cur=nx}
B.fx.push({k:'z',pts,t:0,life:.28,x:tg.x,lat:tg.lat})}
else{const row=B.es.filter(e=>!e.dead&&e.x>=u.x&&e.x<=u.x+u.rng&&Math.abs(e.lat-tg.lat)<=.18).sort((a,b)=>a.x-b.x).slice(0,mg.n);if(!row.includes(tg)){row.pop();row.unshift(tg)}row.forEach(e=>dmgE(e,e===tg?u.atk:u.atk*SPLASH,u.k));
B.fx.push({k:'b',x:u.x,lat:u.lat,x2:Math.min(1060,u.x+u.rng),l2:tg.lat,t:0,life:.25})}}
const TR=.34;
// 后羿「射日」：以后羿為中心，金箭朝前方扇形射出（一階 3 支／二階 6 支／三階 9 支，每支 40% 傷害；扇形角度隨支數變寬，9 支時 -70°～70°），飛出戰場才消失，沿路穿透（每支箭每隻妖怪只打一次）
// SUNK：路線（lat）換算成距離的比例，約等於手機直式畫面的寬高比，讓扇形在畫面上看起來角度平均
const SUNK=520;
function sunArrows(x,lat,atk,lv,k){const n=SSV.sun.n[(lv||1)-1],h=70*(n-1)/8,d=atk*SSV.sun.m,out=[];for(let i=0;i<n;i++){const a=(-h+2*h*i/(n-1))*Math.PI/180;out.push({ln:1,sun:1,x,lat,vx:Math.cos(a)*1100,vl:Math.sin(a)*1100/SUNK,d,k,hit:new Set(),ty:'arrow',age:0})}return out}
// 金箭每格移動：掃過的線段附近（26）的妖怪都會被打到；回傳 true 代表飛出戰場
function lnStep(pr,dt,es,onHit){const x0=pr.x,l0=pr.lat;pr.x+=pr.vx*dt;pr.lat+=pr.vl*dt;pr.age+=dt;pr.tx=pr.x+pr.vx*.05;pr.tl=pr.lat+pr.vl*.05;
 const ax=pr.x-x0,al=(pr.lat-l0)*240,L2=ax*ax+al*al||1;for(const e of es){if(e.dead||pr.hit.has(e))continue;const t=Math.max(0,Math.min(1,((e.x-x0)*ax+(e.lat-l0)*240*al)/L2));if(Math.hypot(e.x-(x0+ax*t),(e.lat-l0)*240-al*t)<=26){pr.hit.add(e);onHit(e)}}
 return pr.x>1120||pr.x<-40||pr.lat<-.08||pr.lat>1.08}
function volley(u){S.B.pr.push(...sunArrows(u.x,u.lat,u.atk,u.a.lv,u.k));addFx({k:'sunb',x:u.x,lat:u.lat,life:.7})}
function taunter(x,l,not){let b=null;for(const u of S.B.us)if(u.tt&&u!==not&&u.hp>0&&Math.abs(u.x-x)<=140&&Math.abs(u.lat-l)<=TR&&(!b||Math.abs(u.lat-l)<Math.abs(b.lat-l)))b=u;return b}
function tick(dt){const B=S.B,g=B.god;B.t+=dt;B.skG=Math.max(0,B.skG-dt);
if(B.q.length){if(B.gap>0){B.gap-=dt;if(B.gap>1.5&&!B.es.some(e=>!e.dead))B.gap=1.5;const s=Math.ceil(B.gap);if(s>0&&s!==B.gapS){B.gapS=s;B.line='下一批妖怪 '+s+' 秒後來襲'}if(B.gap<=0){B.banner={txt:'第'+'一二三'[B.bi-1]+'批來襲！',t:0};B.spawnT=0}}
 else{B.spawnT-=dt;if(B.spawnT<=0){spawnE(B.q.shift());B.spawnT=Math.max(.17,.4-S.wave*.02);const done=B.total-B.q.length;if(B.q.length&&B.bi<WB&&done>=Math.round(B.total*B.bi/WB)){B.bi++;B.gap=WGAP;B.gapS=0}}}}
for(const e of B.es){if(e.cur>0)e.cur-=dt;if(e.dead){e.dieT-=dt;if(e.bribed)e.x+=260*dt;/* 收錢的小怪邊淡出邊往後退 */continue}e.hitT=Math.max(0,e.hitT-dt);if(e.slw>0)e.slw-=dt;if(e.grT>0){e.grT-=dt;if(e.grT<=0&&e.E.fly){/* 被風獅爺吹落的飛怪重新飛起來，離開原本纏住它的兵將（門神除外） */e.fly=true;if(e.tg&&e.tg!==B.god&&!(e.tg.a&&e.tg.a.ss==='gate')){if(e.tg.eng)e.tg.eng--;e.tg=null;e.txp=null;e.tlat=null}}}if(e.kbT>0){e.x=Math.min(1060,e.x+e.kbD*Math.min(dt,e.kbT)/.25);e.kbT-=dt}if(e.eatT>0){e.eatT-=dt;if(e.eatT<=0){const h=e.mh*SNK.heal;e.hp=Math.min(e.mh,e.hp+h);addFx({k:'n',x:e.x,lat:e.lat,txt:'+'+nf(h),col:'#7dff9c'})}continue}if(e.stun>0){e.stun-=dt;continue}
if(e.boss){e.sk+=dt;if(e.k==='魈'&&e.sk>=4){e.sk=0;B.us.filter(u=>u.hp>0&&u.x===FX).forEach(u=>hurt(u,e.atk*.4));addFx({k:'r',x:FX+20,lat:.5,rad:200,col:'#ff6a4a',life:.5});quake();B.line=enName('魈',S.stage)+'重擊前排！'}
if(e.k==='虎'&&!e.sealed&&e.sk>=5){const gu=gateBlock(e);if(gu){e.sk=0;if(e.tg&&e.tg!==g&&e.tg.eng)e.tg.eng--;e.tg=gu;gu.eng++;e.txp=STAND(gu);e.tlat=gu.lat;B.line=enName('虎',S.stage)+'被門神的門擋下了！'}}
if(e.k==='虎'&&!e.sealed&&e.sk>=5){e.sk=0;const back=B.us.filter(u=>u.hp>0&&u.x===BX),tg=back.length?rnd(back):null;if(tg&&e.tg!==tg){if(e.tg&&e.tg!==g&&e.tg.eng)e.tg.eng--;e.tg=tg;tg.eng++;e.txp=tg.x+30;e.tlat=tg.lat;hurt(tg,e.atk*1.5);B.line=enName('虎',S.stage)+'撲向後排的'+tg.a.n+'！';quake()}}
if(e.k==='魔'&&e.sk>=6){e.sk=0;const al=B.us.filter(u=>u.hp>0).sort(()=>Math.random()-.5).slice(0,2);al.forEach(u=>u.dz=3);if(al.length)B.line=enName('魔',S.stage)+'迷惑了'+al.map(u=>u.a.n).join('、')+'！'}
if(e.k==='年'&&e.sk>=6){e.sk=0;B.us.filter(u=>u.hp>0&&u.x===FX).forEach(u=>u.dz=1.5);addFx({k:'r',x:FX+60,lat:.5,rad:240,col:'#ffd36a',life:.6});quake();B.line=enName('年',S.stage)+'怒吼！前排嚇呆了'}
if(e.k==='王'&&e.sk>=6){e.sk=0;for(let i=0;i<3;i++)spawnE('妖',e.x+30+i*20);B.total+=3;B.line=enName('王',S.stage)+'召喚'+enName('妖',S.stage)+'！'}
if(e.k==='牛'&&!e.sealed&&e.sk>=5&&gateBlock(e)){e.sk=0;B.line='牛頭撞上門神的門，衝撞被擋下了！'}
if(e.k==='牛'&&!e.sealed&&e.sk>=5){e.sk=0;B.us.filter(u=>u.hp>0&&u.x===FX).forEach(u=>{hurt(u,e.atk*.5);u.dz=Math.max(u.dz||0,1.2)});addFx({k:'r',x:FX+30,lat:.5,rad:220,col:'#c8862a',life:.5});quake();B.line='牛頭衝撞前排，前排暈了！'}
if(e.k==='馬'&&!e.sealed&&e.sk>=5){const gu=gateBlock(e);if(gu){e.sk=0;if(e.tg&&e.tg!==g&&e.tg.eng)e.tg.eng--;e.tg=gu;gu.eng++;e.txp=STAND(gu);e.tlat=gu.lat;B.line=enName('馬',S.stage)+'被門神的門擋下了！'}}
if(e.k==='馬'&&!e.sealed&&e.sk>=5){e.sk=0;const back=B.us.filter(u=>u.hp>0&&u.x===BX),tg=back.length?rnd(back):null;if(tg&&e.tg!==tg){if(e.tg&&e.tg!==g&&e.tg.eng)e.tg.eng--;e.tg=tg;tg.eng++;e.txp=tg.x+30;e.tlat=tg.lat;hurt(tg,e.atk*1.5);B.line='馬面衝向後排的'+tg.a.n+'！';quake()}}
if(e.k==='常'&&e.sk>=6){e.sk=0;const al=B.us.filter(u=>u.hp>0).sort(()=>Math.random()-.5).slice(0,2);al.forEach(u=>{u.dz=2.5;addFx({k:'n',x:u.x,lat:u.lat,txt:'⛓️',col:'#ccc'})});if(al.length)B.line='黑白無常用鎖鏈綁住'+al.map(u=>u.a.n).join('、')+'！'}
if(e.k==='婆'&&e.sk>=6){e.sk=0;const al=B.us.filter(u=>u.hp>0&&u.atk>0).sort(()=>Math.random()-.5).slice(0,2);al.forEach(u=>{u.weak=4;addFx({k:'n',x:u.x,lat:u.lat,txt:'喝了孟婆湯',col:'#c8a8d8'})});if(al.length)B.line='孟婆讓'+al.map(u=>u.a.n).join('、')+'喝下孟婆湯，攻擊減半！'}
if(e.k==='冥'&&e.sk>=6){e.sk=0;const ks=foesOf(S.lvl);for(let i=0;i<3;i++)spawnE(ks[i%ks.length],e.x+30+i*20);B.total+=3;B.line='鬼王召喚小鬼！'}}
if(e.tg&&e.tg!==g&&e.tg.hp>0&&!e.tg.tt){const T=taunter(e.tg.x,e.tg.lat,e.tg);if(T){e.tg.eng--;e.tg=T;T.eng++;e.txp=T.x+30;e.tlat=T.lat+(Math.random()-.5)*.1}}
if(e.tg&&(e.tg===g||e.tg.hp>0)){if(e.tlat!=null)e.lat+=(e.tlat-e.lat)*Math.min(1,dt*4);if(e.txp!=null)e.x+=(e.txp-e.x)*Math.min(1,dt*6);e.cd-=dt;if(e.cd<=0){e.cd=e.boss?1.3:1;const T=e.tg;hurt(T,e.atk);if(e.E.psn&&T!==g&&T.hp>0){T.psn=3;T.pd=e.atk*.5}if(S.bstate!=='running')return}continue}
e.tg=null;const nx=e.x-(e.E.hop?(Math.floor(B.t*2.2+e.lat*7)%2?e.spd*1.9:0):e.spd)*dt*(e.slw>0?.5:1);
for(const L of [FX,BX]){const bx=L+30;if(e.x>=bx&&nx<bx){const gt=B.us.find(u=>u.hp>0&&u.x===L&&u.a.ss==='gate');if(e.fly&&!gt)continue;let c=e.fly?gt:taunter(L,e.lat,null);if(!c)for(const u of B.us)if(u.hp>0&&u.x===L&&u.eng<u.blk&&(!c||Math.abs(u.lat-e.lat)<Math.abs(c.lat-e.lat)))c=u;if(!c)c=gt;if(c){e.tg=c;c.eng++;e.x=bx;e.txp=STAND(c);e.tlat=c.lat+(Math.random()-.5)*.1;break}}}
if(!e.tg){e.x=nx;if(e.x<=TX+70){e.dead=true;e.dieT=.3;hurt(g,Math.min((3+S.wave*.8)*SCALE*SM_()*(e.boss?4:MOB.leak*(e.el?ELITE.leak:1)),g.mh*(e.boss?LEAKCAP.boss:e.el?LEAKCAP.el:LEAKCAP.mob)));if(e.E.steal){const s=Math.min(S.gold,e.E.steal);if(s>0){S.gold-=s;addFx({k:'n',x:TX,lat:.5,txt:'偷走 🧧'+s,col:'#ff8a7a',big:1})}}if(g.hp>0)B.line=enName(e.k,S.stage)+(e.E.steal?'衝進廟裡偷香油錢！':'衝進廟裡了！');if(S.bstate!=='running')return}}}
B.es=B.es.filter(e=>!e.dead||e.dieT>0);
for(const u of B.us){if(u.hp<=0)continue;if(u.a.ss==='well'){const on=S.gold<SSV.well.g[(u.a.lv||1)-1];if(on!==!!u.wellOn){u.wellOn=on;u.tt=on||!!u.a.tt;if(on){addFx({k:'n',x:u.x,lat:u.lat,txt:'枯井見底！',col:'#9ab4ff',big:1});B.line='枯井見底，把妖怪吸過去了！'}}}if(u.a.ss==='wind'){/* 風獅爺鎮風 */const l=(u.a.lv||1)-1,W=SSV.wind;u.wT=(u.wT||0)+dt;if(u.wT>=W.cd[l]&&B.es.some(e=>!e.dead&&e.x<=u.x+(e.fly?W.fr:W.r))){u.wT=0;let n=0;
 B.es.forEach(e=>{if(e.dead)return;if(e.fly&&e.x<=u.x+W.fr){e.fly=false;e.grT=W.gr;n++;addFx({k:'n',x:e.x,lat:e.lat,txt:'落地！',col:'#bfe8ff',big:1})}else if(!e.fly&&e.x<=u.x+W.r){n++;e.slw=Math.max(e.slw||0,W.slow);e.kbD=W.kb*(e.boss?.3:1);e.kbT=.25;if(!e.boss&&e.tg){if(e.tg!==B.god&&e.tg.eng)e.tg.eng--;e.tg=null;e.txp=null;e.tlat=null}}});
 addFx({k:'gust',x:u.x,lat:u.lat,x2:u.x+W.fr,life:.7});B.line=u.a.n+'吹起一陣強風！'}}
if(u.a.ss==='fortune'){/* 招財童子：有錢能使鬼推磨，花香油錢把小怪買走 */const l=(u.a.lv||1)-1,F=SSV.fortune;u.fT=(u.fT||0)+dt;if(u.fT>=F.cd){const cand=B.es.filter(e=>!e.dead&&!e.boss&&e.x<1040);if(cand.length&&S.gold>=F.c){u.fT=0;cand.sort((a,b)=>(b.el?1:0)-(a.el?1:0)||a.x-b.x);let got=0;for(const e of cand){if(got>=F.n[l]||S.gold<F.c)break;S.gold-=F.c;got++;e.dead=true;e.dieT=.8;e.bribed=1;if(e.tg&&e.tg!==B.god&&e.tg.eng)e.tg.eng--;e.tg=null;addFx({k:'n',x:e.x,lat:e.lat,txt:'收錢走人',col:'#ffd36a',big:1,fly:e.fly});addFx({k:'bribe',x:u.x,lat:u.lat,x2:e.x,lat2:e.lat,life:.6,fly2:e.fly});for(let i=0;i<5;i++){const a=-Math.PI/2+(Math.random()-.5)*1.8,v=70+Math.random()*90;addFx({k:'cn',x:e.x,lat:e.lat,vx:Math.cos(a)*v,vy:Math.sin(a)*v,sp:Math.random()*8,life:.8})}}if(got){addFx({k:'n',x:u.x,lat:u.lat,txt:'🧧-'+F.c*got,col:'#ff8a7a'});B.line='有錢能使鬼推磨，'+got+' 隻妖怪收錢走人！'}}}}
if(u.a.ss==='berserk'){if(u.atk0==null)u.atk0=u.atk;/* 燃燒：妖怪進到攻擊範圍後開始每秒扣血 */if(!u.burnOn&&B.es.some(e=>!e.dead&&!e.fly&&e.x<=u.x+u.rng+30))u.burnOn=1;if(u.burnOn){hurt(u,u.mh*SSV.berserk.burn*dt,1);u.burnT=(u.burnT||0)+dt;if(u.burnT>=1.2){u.burnT=0;addFx({k:'n',x:u.x,lat:u.lat,txt:'🔥',col:'#ff7a2a'})}if(u.hp<=0)continue}u.atk=u.atk0*(1+(SSV.berserk.m[(u.a.lv||1)-1]-1)*(1-u.hp/u.mh))}if(u.weak>0){u.weak-=dt;if(u.atkW==null){u.atkW=u.atk;u.atk*=.5}}else if(u.atkW!=null){u.atk=u.atk0!=null&&u.a.ss==='berserk'?u.atk:u.atkW;u.atkW=null}u.atkT=Math.max(0,u.atkT-dt);u.hitT=Math.max(0,u.hitT-dt);if(u.psn>0){u.psn-=dt;hurt(u,u.pd*dt,1);if(u.hp<=0)continue}if(u.dz>0){u.dz-=dt;continue}u.cd-=dt;if(u.cd>0)continue;
if(u.heal){let tg=null;for(const v of B.us)if(v.hp>0&&v.hp<v.mh&&(!tg||v.hp/v.mh<tg.hp/tg.mh))tg=v;if(tg){const h=2*SCALE+u.mh*.6;tg.hp=Math.min(tg.mh,tg.hp+h);addFx({k:'n',x:tg.x,lat:tg.lat,txt:'+'+nf(h),col:'#7dff9c'})}u.cd=3;continue}
if(u.atk<.5){u.cd=1;continue}
if(u.R.mel){let tg=B.es.find(e=>!e.dead&&e.tg===u)||lead(e=>!e.fly&&e.x<=u.x+u.rng&&Math.abs(e.lat-u.lat)<.4);if(tg){u.atkT=ATK_T;u.cd=u.R.cd;if(u.a.ss==='pierce'){const l=(u.a.lv||1)-1,hs=[tg,...B.es.filter(e=>e!==tg&&!e.dead&&!e.fly&&e.x>=tg.x&&e.x<=tg.x+140&&Math.abs(e.lat-tg.lat)<.22).sort((a,b)=>a.x-b.x)].slice(0,SSV.pierce.n[l]);const far=hs[hs.length-1];hs.forEach(e=>{dmgE(e,u.atk,u.k);if(!e.dead){e.kbD=SSV.pierce.kb[l]*(e.boss?.3:1);e.kbT=.25;e.stun=Math.max(e.stun||0,.55);addFx({k:'kb',x:e.x,lat:e.lat,life:.4});addFx({k:'n',x:e.x,lat:e.lat,txt:'擊退',col:'#f3e6c8'});if(!e.boss&&e.tg){if(e.tg!==B.god&&e.tg.eng)e.tg.eng--;e.tg=null;e.txp=null;e.tlat=null}}});addFx({k:'thr',x:u.x,lat:u.lat,x2:far.x+30,lat2:far.lat,life:.32})}
else if(u.a.ss==='claw'){/* 虎爺虎爪橫掃：目標＋周圍地面妖怪 */const l=(u.a.lv||1)-1,C=SSV.claw;near(tg.x,tg.lat,C.r,C.n[l],tg).filter(e=>!e.fly).forEach(e=>dmgE(e,e===tg?u.atk:u.atk*C.sp[l],u.k));addFx({k:'claw',x:tg.x,lat:tg.lat,life:.42,z:Math.random()})}
else if(u.a.ss==='exorc'){/* 八家將押煞：精英、BOSS 加傷，機率定身 */const l=(u.a.lv||1)-1,X=SSV.exorc;dmgE(tg,u.atk*(tg.el||tg.boss?1+X.b[l]:1),u.k);addFx({k:'s',x:tg.x,lat:tg.lat,life:.2});if(!tg.dead&&Math.random()<X.p[l]){tg.stun=Math.max(tg.stun||0,X.st*(tg.boss?.5:1));addFx({k:'n',x:tg.x,lat:tg.lat,txt:'押煞！',col:'#ff5a4a',big:1});addFx({k:'r',x:tg.x,lat:tg.lat,rad:50,col:'#ff5a4a',life:.35})}}
else{dmgE(tg,u.atk,u.k);addFx({k:'s',x:tg.x,lat:tg.lat,life:.2})}}else u.cd=.15}
else{const ss=u.a.ss;if(ss==='pair'){const q=B.us.find(v=>v.hp>0&&v.a.n==='千里眼');u.rng=q?Math.max(u.rng0||(u.rng0=u.rng),q.rng):(u.rng0||u.rng);u.pairOn=!!q}const tg=(ss==='crit'&&B.es.find(e=>!e.dead&&e.boss&&e.x<=u.x+u.rng))||lead(e=>e.x<=u.x+u.rng);
if(tg&&ss==='thunder'){const l=(u.a.lv||1)-1,r=SSV.thunder.r[l],strike=(x,lat,rr,m=1)=>{near(x,lat,rr,99).forEach(e=>dmgE(e,u.atk*m,u.k));addFx({k:'bolt',x,lat,rad:rr,life:.45,z:Math.random()})};strike(tg.x,tg.lat,r);u.tc=(u.tc||0)+1;if(u.tc%3===0){const al=B.es.filter(e=>!e.dead);for(let i=0;i<SSV.thunder.bolts[l]&&al.length;i++){const e=al[Math.floor(Math.random()*al.length)];strike(e.x,e.lat,r*.7,SSV.thunder.bm)}B.line='雷公連劈天雷！'}u.atkT=ATK_T;u.cd=u.R.cd}
else if(tg&&ss==='talis'){const l=(u.a.lv||1)-1,T=SSV.talis,du=T.dur[l];u.atkT=ATK_T;u.cd=u.R.cd;
 if(Math.random()<T.fail[l]){hurt(u,u.mh*.1,1);u.hitT=.2;addFx({k:'n',x:u.x,lat:u.lat,txt:'咦？',col:'#d0d0d0',big:1});addFx({k:'r',x:u.x,lat:u.lat,rad:60,col:'#555555',life:.5})}
 else{const ks=Object.keys(T.w),tot=ks.reduce((s,k)=>s+T.w[k],0);let x=Math.random()*tot,k=ks[0];for(const q of ks){x-=T.w[q];if(x<=0){k=q;break}}
  if(k==='fire'){near(tg.x,tg.lat,90,99).forEach(e=>dmgE(e,e===tg?u.atk:u.atk*SPLASH,u.k));addFx({k:'r',x:tg.x,lat:tg.lat,rad:90,col:'#ff7a2a',life:.4});addFx({k:'zone',x:tg.x,lat:tg.lat,rad:90,ty:'fire',life:1.4});addFx({k:'n',x:tg.x,lat:tg.lat,txt:'🔥',col:'#ff7a2a'})}
  else if(k==='ice'){near(tg.x,tg.lat,110,99).forEach(e=>{e.slw=3*du;dmgE(e,u.atk*.4,u.k)});addFx({k:'r',x:tg.x,lat:tg.lat,rad:110,col:'#bfe8ff',life:.5});addFx({k:'zone',x:tg.x,lat:tg.lat,rad:110,ty:'ice',life:1.4});addFx({k:'n',x:tg.x,lat:tg.lat,txt:'❄️',col:'#bfe8ff'})}
  else if(k==='stun'){tg.stun=(tg.boss?.5:1.5)*du;dmgE(tg,u.atk*.6,u.k);addFx({k:'n',x:tg.x,lat:tg.lat,txt:'定！',col:'#ffe14f',big:1})}
  else{dmgE(tg,u.atk*3,u.k);addFx({k:'bolt',x:tg.x,lat:tg.lat,rad:40,life:.4,z:Math.random()})}}}
else if(tg&&ss==='crit'){const cr=Math.random()<SSV.crit.p[(u.a.lv||1)-1];B.pr.push({x:u.x,lat:u.lat,t:tg,tx:tg.x,tl:tg.lat,d:u.atk*(cr?SSV.crit.m:1),k:u.k,ty:u.R.proj,crit:cr});u.atkT=ATK_T;u.cd=u.R.cd}
else if(tg&&ss==='sun'){B.pr.push({x:u.x,lat:u.lat,t:tg,tx:tg.x,tl:tg.lat,d:u.atk,k:u.k,ty:u.R.proj,bow:1});u.tc=(u.tc||0)+1;if(u.tc%SSV.sun.every===0){volley(u);addFx({k:'n',x:u.x,lat:u.lat,txt:'射日！',col:'#ffd36a',big:1});B.line=u.a.n+'射日，'+SSV.sun.n[(u.a.lv||1)-1]+' 箭齊發！'}u.atkT=ATK_T;u.cd=u.R.cd}
else if(tg){const mg=u.mg?{...u.mg,n:u.mg.n||1+Math.floor(Math.random()*5)}:null;if(mg&&mg.m!=='blast')magic(u,tg,mg);else B.pr.push({x:u.x,lat:u.lat,t:tg,tx:tg.x,tl:tg.lat,d:u.atk,k:u.k,ty:mg?'orb':u.R.proj,mg,cur:ss==='curse'?SSV.curse.v[(u.a.lv||1)-1]:0,pair:ss==='pair'&&u.pairOn});u.atkT=ATK_T;u.cd=u.R.cd}else u.cd=.15}}
if(g.hp>0){g.hitT=Math.max(0,g.hitT-dt);g.cd-=dt;if(g.cd<=0){const tg=lead(e=>e.x<=TX+640);if(tg){B.pr.push({x:TX+30,lat:.5,t:tg,tx:tg.x,tl:tg.lat,d:g.atk,k:'god',ty:'gold',aoe:0});g.cd=1.2}else g.cd=.2}B.skT+=dt;if(B.skT>=8){B.skT=0;skill()}}
for(const pr of B.pr){if(pr.ln){if(lnStep(pr,dt,B.es,e=>{dmgE(e,pr.d,pr.k);addFx({k:'sunh',x:e.x,lat:e.lat,life:.35,fly:e.fly})}))pr.done=true;continue}if(!pr.t.dead){pr.tx=pr.t.x;pr.tl=pr.t.lat}const dx=pr.tx-pr.x,dl=(pr.tl-pr.lat)*240,ds=Math.hypot(dx,dl),st=(pr.ty==='orb'?650:950)*dt;
if(ds<=st){pr.done=true;if(pr.mg){const r=pr.mg.r||110;near(pr.tx,pr.tl,r,pr.mg.n,pr.t.dead?null:pr.t).forEach(e=>dmgE(e,e===pr.t?pr.d:pr.d*SPLASH,pr.k));addFx({k:'r',x:pr.tx,lat:pr.tl,rad:r,col:'#c79bff',life:.35})}else if(!pr.t.dead){if(pr.cur){pr.t.cur=SSV.curse.t;pr.t.curV=pr.cur}/* 順風耳＋千里眼：補刀低血量妖怪 */const low=pr.pair&&pr.t.hp<pr.t.mh*SSV.pair.hp;dmgE(pr.t,pr.d*(low?1+SSV.pair.b:1),pr.k);if(low&&!pr.t.dead)addFx({k:'n',x:pr.t.x,lat:pr.t.lat,txt:'補刀',col:'#9ad8ff',fly:pr.t.fly});if(pr.crit)addFx({k:'n',x:pr.t.x,lat:pr.t.lat,txt:'暴擊！',col:'#ff4a3a',big:1,fly:pr.t.fly})}}else{pr.x+=dx/ds*st;pr.lat+=dl/ds*st/240}}
B.pr=B.pr.filter(pr=>!pr.done);
for(const f of B.fx)f.t+=dt;B.fx=B.fx.filter(f=>f.t<f.life);if(B.banner){B.banner.t+=dt;if(B.banner.t>1.4)B.banner=null}
if(S.bstate==='running'&&!B.q.length&&!B.es.some(e=>!e.dead)){S.bstate='won';B.line='擊退所有妖怪！'}}
function hud(){const B=S.B,g=B.god,left=B.q.length+B.es.filter(e=>!e.dead).length,set=(id,f)=>{const el=$(id);if(el)f(el)};
set('bhl',el=>el.style.width=Math.max(0,g.hp/g.mh*100)+'%');set('bhlt',el=>el.textContent=Math.ceil(Math.max(0,g.hp))+' / '+g.mh);set('bhr',el=>el.style.width=(left/B.total*100)+'%');set('bhrt',el=>el.textContent='剩 '+left+' / '+B.total);set('tk',el=>el.textContent=B.line);if((S.modal==='dmg'||S.modal==='unit')&&B.t-(B.dmgT||0)>.25){B.dmgT=B.t;if(S.modal==='dmg')set('dmgbox',el=>el.innerHTML=dmgBody());else set('unitbox',el=>el.innerHTML=unitBody())}}
function fight(){const run=S;S.modal=null;S.bstate='running';S.spd=S.spd||1;const us=mkUnits(power(true)),god=us.find(u=>u.k==='god');
const sol=us.filter(u=>u.k!=='god').map(u=>{const a=byId(u.k),R=ROLE[a.t];return{...u,a,R,x:u.pos==='f'?FX:BX,lat:.5,cd:Math.random()*R.cd,blk:R.blk,tt:!!a.tt,eng:0,atkT:0,hitT:0,heal:a.sp==='heal',rng:rgOf(a),mg:mgOf(a)}});
['f','b'].forEach(ps=>{const g=sol.filter(u=>u.pos===ps);g.forEach((u,i)=>u.lat=(i+1)/(g.length+1))});
S.B={t:0,q:S.foe.list.slice(),total:S.foe.list.length,spawnT:.4,bi:1,gap:0,es:[],us:sol,god:{...god,hp:Math.max(1,god.mh-(S.gdmg||0)),x:TX,lat:.5,cd:.6,hitT:0},pr:[],fx:[],skT:0,skG:0,line:S.foe.list.length+' 隻妖怪來襲！',banner:null,lastS:0,lastQ:0};
render();snd('good');let last=0;
const loop=ts=>{if(S!==run||S.phase!=='battle')return;if(last&&ts-last<1000/(LITE?20:30)-4){requestAnimationFrame(loop);return}let el=Math.min(.12,last?(ts-last)/1000:0);last=ts;if(S.modal!=='pause')while(el>0&&S.bstate==='running'){const dt=Math.min(.034,el);el-=dt;for(let i=0;i<(S.spd||1)&&S.bstate==='running';i++)tick(dt)}draw();hud();if(S.bstate==='running')requestAnimationFrame(loop);else battleEnd()};requestAnimationFrame(loop)}
function battleEnd(){const f=S.foe;if(S.bstate==='won'){S.gdmg=Math.max(0,S.B.god.mh-S.B.god.hp);S.inc=10+S.wave*2+income();S.gold+=S.inc;S.wcoin=5+S.wave;S.coinE=(S.coinE||0)+S.wcoin;addLog('第 '+S.wave+' 波擊退'+f.name+'，香油錢 +'+S.inc);render();snd('gong');setTimeout(()=>burst('.cvwrap',22,['🧧','🪙','✨'],160),50)}else{addLog('第 '+S.wave+' 波，廟被'+f.name+'攻破');render();snd('lose');quake()}}

export {TEMPLE, RH, SKN, FX, BX, TX, IMGC, TR, fight, skFxOf, sunArrows, lnStep};
