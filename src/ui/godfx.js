// 求籤頁的神威展示：在彈窗裡放一個小戰場，循環播放神明的神威特效（不影響存檔和戰鬥）
import {S} from '../core/state.js';
import {$} from '../core/util.js';
import {POOL_N, ROLE, rgOf} from '../data/cards.js';
import {EN} from '../data/enemies.js';
import {BX, FX, TX, skFxOf} from '../game/battle.js';
import {draw} from '../game/draw.js';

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

export {godDemo};
