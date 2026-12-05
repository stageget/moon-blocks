// 彈窗裡的小戰場展示（不影響存檔和戰鬥）：godDemo 循環播放神威特效，unitDemo 讓一支兵將實際打妖怪給你看
import {S} from '../core/state.js';
import {$} from '../core/util.js';
import {CSM, POOL_N, ROLE, SSV, mgOf, rgOf} from '../data/cards.js';
import {EN} from '../data/enemies.js';
import {BX, FX, TX, skFxOf, sunArrows, lnStep} from '../game/battle.js';
import {ATK_T, draw} from '../game/draw.js';

const unit=(n,x,lat,k)=>{const a={...POOL_N[n],tier:'norm',lv:1},R=ROLE[a.t];return{k,a,R,x,lat,hp:100,mh:100,atk:1,atkT:0,hitT:0,rng:rgOf(a)}};
const foe=(k,x,lat)=>({k,E:EN[k],x,lat,hp:1,mh:1,dead:false,dieT:0,boss:!!EN[k].boss,fly:!!EN[k].fly,tg:null,hitT:0});

function godDemo(god){const B={t:0,gn:god,stage:0,god:{x:TX,lat:.5,hp:100,mh:100,hitT:0},pr:[],fx:[],banner:null,skG:0,cyc:0,
 us:[unit('小鬼兵',FX,.3,'d1'),unit('石敢當',FX,.7,'d2'),unit('弓兵',BX,.25,'d3'),unit('符咒',BX,.75,'d4')],
 es:[foe('妖',FX+70,.35),foe('狐',FX+150,.65),foe('水',FX+230,.5),foe('飛',FX+330,.2),foe('妖',FX+420,.8),foe('狐',FX+520,.45)]};
 let last=0;const cv=$('demo');if(!cv)return;
 const fit=()=>{const r=cv.getBoundingClientRect(),d=Math.min(1.5,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d))};fit();
 const loop=ts=>{if(!document.body.contains(cv)||S.modal!=='godfx')return;const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;B.t+=dt;B.cyc-=dt;
  if(B.cyc<=0){B.cyc=2.8;skFxOf(B,god)}
  for(const f of B.fx)f.t+=dt;B.fx=B.fx.filter(f=>f.t<f.life);if(B.banner){B.banner.t+=dt;if(B.banner.t>1.4)B.banner=null}if(B.skG>0)B.skG=Math.max(0,B.skG-dt);
  draw(cv,B);requestAnimationFrame(loop)};
 requestAnimationFrame(loop)}

// 兵將試看：妖怪從上方走來，兵將用自己的攻擊方式（近戰、射箭、法術爆炸／連鎖、補血）攻擊
function unitDemo(n,lv){const p=POOL_N[n],a={...p,tier:'norm',lv:1},R=ROLE[p.t],m=CSM[lv||1]||1,atk=Math.max(1,p.a*m),mg=mgOf(p),heal=p.sp==='heal';
 const me={...unit(n,R.pos==='f'?FX:BX,.5,'me'),a,atk},ally=heal?unit('石敢當',FX,.5,'al'):null;if(ally)ally.hp=40;me.rng=rgOf(p);
 const B={t:0,gn:'土地公',stage:0,god:{x:TX,lat:.5,hp:100,mh:100,hitT:0},pr:[],fx:[],banner:null,skG:0,us:ally?[me,ally]:[me],es:[],sp:.3,cd:.5};
 const cv=$('demo');if(!cv)return;const r=cv.getBoundingClientRect(),d=Math.min(1.5,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));
 const add=o=>B.fx.push(Object.assign({t:0,life:.7},o)),num=(e,v,col)=>add({k:'n',x:e.x,lat:e.lat,txt:(col?'+':'')+Math.round(v),col:col||'#ffe08a',fly:e.fly});
 const ss=p.ss,hit=(e,v)=>{if(e.dead)return;if(e.cur>0)v*=1+e.curV;e.hp-=v;e.hitT=.15;num(e,v);if(e.hp<=0){e.dead=true;e.dieT=.5;if(e.cur>0)B.es.filter(q=>!q.dead&&q!==e&&!(q.cur>0)&&Math.hypot(q.x-e.x,(q.lat-e.lat)*240)<=SSV.curse.jr).slice(0,SSV.curse.jn).forEach(q=>{q.cur=SSV.curse.t;q.curV=e.curV;add({k:'cj',x:e.x,lat:e.lat,x2:q.x,lat2:q.lat,life:.45,fly:e.fly,fly2:q.fly})});if(ss==='fortune'&&Math.random()<.5){add({k:'n',x:e.x,lat:e.lat,txt:'🧧+1',col:'#ffd36a'});for(let i=0;i<3;i++){const an=-Math.PI/2+(Math.random()-.5)*1.6,v2=80+Math.random()*80;add({k:'cn',x:e.x,lat:e.lat,vx:Math.cos(an)*v2,vy:Math.sin(an)*v2,sp:Math.random()*8,life:.7})}}}};
 const strike=(x,lat,rr,m=1)=>{B.es.filter(e=>!e.dead&&Math.hypot(e.x-x,(e.lat-lat)*240)<=rr).forEach(e=>hit(e,atk*m));add({k:'bolt',x,lat,rad:rr,life:.45,z:Math.random()})};let tc=ss==='sun'?SSV.sun.every-3:0,bellT=1.5,windT=1.5,bribeT=2;
 const KS=['妖','狐','水','飛'];let ki=0,last=0;
 const loop=ts=>{if(!document.body.contains(cv)||S.modal!=='unitfx')return;const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;B.t+=dt;
  B.sp-=dt;if(B.sp<=0&&B.es.filter(e=>!e.dead).length<5){B.sp=1.1;const k=KS[ki++%KS.length];B.es.push({...foe(k,Math.min(1060,me.x+me.rng+260),.25+Math.random()*.5),hp:atk*3,mh:atk*3})}
  for(const e of B.es){e.hitT=Math.max(0,e.hitT-dt);if(e.cur>0)e.cur-=dt;if(e.slw>0)e.slw-=dt;if(e.dead){e.dieT-=dt;continue}if(e.kbT>0){e.x+=e.kbD*Math.min(dt,e.kbT)/.25;e.kbT-=dt}if(e.stun>0){e.stun-=dt;continue}const stop=me.x+(R.mel?40:90);if(e.x>stop)e.x-=(e.k==='狐'?150:e.k==='水'?60:100)*dt*(e.slw>0?.5:1)}
  B.es=B.es.filter(e=>!e.dead||e.dieT>0);me.atkT=Math.max(0,me.atkT-dt);if(ally){ally.hitT=Math.max(0,ally.hitT-dt);ally.hp=Math.max(10,ally.hp-6*dt)}
  if(ss==='wind'){windT-=dt;if(windT<=0&&B.es.some(e=>!e.dead)){windT=3;B.es.forEach(e=>{if(!e.dead&&e.x<=me.x+420){e.kbD=70;e.kbT=.25;e.slw=2}});add({k:'gust',x:me.x,lat:me.lat,x2:me.x+420,life:.7})}}
  if(ss==='fortune'){bribeT-=dt;if(bribeT<=0){const e=B.es.filter(e=>!e.dead).sort((a,b)=>a.x-b.x)[0];if(e){bribeT=3;e.dead=true;e.dieT=.5;add({k:'n',x:e.x,lat:e.lat,txt:'收錢走人',col:'#ffd36a',big:1,fly:e.fly});add({k:'bribe',x:me.x,lat:me.lat,x2:e.x,lat2:e.lat,life:.6,fly2:e.fly})}}}
  if(ss==='bell'){bellT-=dt;if(bellT<=0){bellT=4;me.sh=me.mh*.4;add({k:'bell',x:me.x,lat:me.lat,life:.8})}if(me.sh>0)me.sh=Math.max(0,me.sh-me.mh*.2*dt)}
  B.cd-=dt;if(B.cd<=0){if(heal){if(ally){const h=20+ally.mh*.6;ally.hp=Math.min(ally.mh,ally.hp+h);num(ally,h,'#7dff9c');me.atkT=ATK_T}B.cd=3}
   else{let tg=null;for(const e of B.es)if(!e.dead&&e.x<=me.x+me.rng+(R.mel?30:0)&&(!tg||e.x<tg.x))tg=e;
    if(tg){B.cd=R.cd;me.atkT=ATK_T;if(ss==='talis'){const near2=(x,lat,rr)=>B.es.filter(e=>!e.dead&&Math.hypot(e.x-x,(e.lat-lat)*240)<=rr),ks=['fire','fire','fire','ice','ice','stun','bolt','fail'],k=ks[Math.floor(Math.random()*ks.length)];
     if(k==='fail'){me.hitT=.2;add({k:'n',x:me.x,lat:me.lat,txt:'咦？',col:'#d0d0d0',big:1});add({k:'r',x:me.x,lat:me.lat,rad:60,col:'#555555',life:.5})}
     else if(k==='fire'){near2(tg.x,tg.lat,90).forEach(e=>hit(e,e===tg?atk:atk*.6));add({k:'r',x:tg.x,lat:tg.lat,rad:90,col:'#ff7a2a',life:.4});add({k:'zone',x:tg.x,lat:tg.lat,rad:90,ty:'fire',life:1.4})}
     else if(k==='ice'){near2(tg.x,tg.lat,110).forEach(e=>{e.slw=3;hit(e,atk*.4)});add({k:'r',x:tg.x,lat:tg.lat,rad:110,col:'#bfe8ff',life:.5});add({k:'zone',x:tg.x,lat:tg.lat,rad:110,ty:'ice',life:1.4})}
     else if(k==='stun'){tg.stun=1.5;hit(tg,atk*.6);add({k:'n',x:tg.x,lat:tg.lat,txt:'定！',col:'#ffe14f',big:1})}
     else{hit(tg,atk*3);add({k:'bolt',x:tg.x,lat:tg.lat,rad:40,life:.4,z:Math.random()})}}
    else if(ss==='thunder'){strike(tg.x,tg.lat,SSV.thunder.r[0]);if(++tc%3===0){const al=B.es.filter(e=>!e.dead);for(let i=0;i<SSV.thunder.bolts[0]&&al.length;i++){const e=al[Math.floor(Math.random()*al.length)];strike(e.x,e.lat,SSV.thunder.r[0]*.7,SSV.thunder.bm)}}}
     else if(ss==='pierce'){const hs=[tg,...B.es.filter(e=>e!==tg&&!e.dead&&e.x>=tg.x&&e.x<=tg.x+140&&Math.abs(e.lat-tg.lat)<.3).sort((a,b)=>a.x-b.x)].slice(0,SSV.pierce.n[0]),far=hs[hs.length-1];hs.forEach(e=>{hit(e,atk);if(!e.dead){e.kbD=SSV.pierce.kb[0];e.kbT=.25;e.stun=.55;add({k:'kb',x:e.x,lat:e.lat,life:.4});add({k:'n',x:e.x,lat:e.lat,txt:'擊退',col:'#f3e6c8'})}});add({k:'thr',x:me.x,lat:me.lat,x2:far.x+30,lat2:far.lat,life:.32})}
     else if(ss==='claw'){const C=SSV.claw;B.es.filter(e=>!e.dead&&!e.fly&&Math.hypot(e.x-tg.x,(e.lat-tg.lat)*240)<=C.r).slice(0,C.n[0]).forEach(e=>hit(e,e===tg?atk:atk*C.sp[0]));add({k:'claw',x:tg.x,lat:tg.lat,life:.42,z:Math.random()})}
     else if(ss==='sun'){B.pr.push({x:me.x,lat:me.lat,t:tg,tx:tg.x,tl:tg.lat,d:atk,ty:R.proj,bow:1});if(++tc%SSV.sun.every===0){B.pr.push(...sunArrows(me.x,me.lat,atk,1));add({k:'sunb',x:me.x,lat:me.lat,life:.7});add({k:'n',x:me.x,lat:me.lat,txt:'射日！',col:'#ffd36a',big:1})}}
     else if(ss==='crit'){const cr=Math.random()<SSV.crit.p[0];B.pr.push({x:me.x,lat:me.lat,t:tg,tx:tg.x,tl:tg.lat,d:atk*(cr?SSV.crit.m:1),ty:R.proj,crit:cr})}
     else if(mg&&mg.m==='chain'){const pts=[{x:me.x,lat:me.lat},{x:tg.x,lat:tg.lat}],hs=[tg];let v=atk;hit(tg,v);for(const e of B.es)if(hs.length<mg.n&&!e.dead&&!hs.includes(e)){v*=.85;hit(e,v);hs.push(e);pts.push({x:e.x,lat:e.lat})}add({k:'z',pts,life:.28,x:tg.x,lat:tg.lat})}
     else if(mg){B.pr.push({x:me.x,lat:me.lat,t:tg,tx:tg.x,tl:tg.lat,d:atk,ty:'orb',mg})}else if(R.proj){B.pr.push({x:me.x,lat:me.lat,t:tg,tx:tg.x,tl:tg.lat,d:atk,ty:R.proj,cur:ss==='curse'?SSV.curse.v[0]:0})}else hit(tg,atk)}else B.cd=.2}}
  for(const pr of B.pr){if(pr.ln){if(lnStep(pr,dt,B.es,e=>{hit(e,pr.d);add({k:'sunh',x:e.x,lat:e.lat,life:.35,fly:e.fly})}))pr.done=true;continue}if(!pr.t.dead){pr.tx=pr.t.x;pr.tl=pr.t.lat}const dx=pr.tx-pr.x,dl=(pr.tl-pr.lat)*240,ds=Math.hypot(dx,dl),st=(pr.ty==='orb'?650:950)*dt;
   if(ds<=st){pr.done=true;if(pr.mg){const row=B.es.filter(e=>!e.dead&&Math.abs(e.x-pr.tx)<=110&&Math.abs(e.lat-pr.tl)<=.25).slice(0,pr.mg.n||3);row.forEach(e=>hit(e,e===pr.t?pr.d:pr.d*.6));add({k:'r',x:pr.tx,lat:pr.tl,rad:110,col:'#c79bff',life:.35})}else{if(pr.cur){pr.t.cur=SSV.curse.t;pr.t.curV=pr.cur}hit(pr.t,pr.d);if(pr.crit)add({k:'n',x:pr.t.x,lat:pr.t.lat,txt:'暴擊！',col:'#ff4a3a',big:1,fly:pr.t.fly})}}else{pr.x+=dx/ds*st;pr.lat+=dl/ds*st/240}}
  B.pr=B.pr.filter(pr=>!pr.done);for(const f of B.fx)f.t+=dt;B.fx=B.fx.filter(f=>f.t<f.life);
  draw(cv,B);requestAnimationFrame(loop)};
 requestAnimationFrame(loop)}

export {godDemo, unitDemo};
