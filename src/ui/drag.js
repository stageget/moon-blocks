// 整備時的拖曳：換位、合成、移除、射程顯示
import {snd} from '../audio/sfx.js';
import {S} from '../core/state.js';
import {$} from '../core/util.js';
import {RL, TC, aDesc, rgOf} from '../data/cards.js';
import {addLog, rgEff, byId, canMerge, merge, placeNew, sell, sellV} from '../game/run.js';
import {burst} from './fx.js';
import {draw} from '../game/draw.js';
import {render} from './render.js';

let DRAG=null,NOCLICK=false;
// 整備（戰鬥前）和兵將已滿（擲筊後）都能拖曳；已滿時的新籤用 S.overflow，不在陣容裡
const canDrag=()=>(S.phase==='battle'&&S.bstate==='ready')||(S.phase==='throw'&&S.tstate==='full');
const getU=k=>S.overflow&&String(S.overflow.id)===String(k)?S.overflow:byId(k);
const hideRange=()=>document.querySelectorAll('.rngband').forEach(x=>x.remove());
function showRange(el){hideRange();const a=byId(el.dataset.k),ar=el.closest('.arena');if(!a||!ar)return;const r=el.getBoundingClientRect(),R=ar.getBoundingClientRect(),rg=rgEff(a),port=getComputedStyle(ar).display==='flex',b=document.createElement('div');
b.className='rngband'+(port?' port':'');b.style.setProperty('--tc',TC[a.t]);b.innerHTML='<span>🎯 射程'+RL(rg)+'・'+aDesc(a)+'</span>';
if(port){const h=Math.max(r.height,rg/1060*R.height*1.4),bot=R.bottom-(r.top+r.height/2);b.style.cssText+=';left:'+(r.left-R.left+ar.scrollLeft)+'px;width:'+r.width+'px;top:'+Math.max(0,R.height-bot-h+ar.scrollTop)+'px;height:'+Math.min(h,R.height-bot+ar.scrollTop)+'px'}
else{const x0=r.left-R.left+r.width/2;b.style.cssText+=';left:'+x0+'px;top:'+(r.top-R.top+ar.scrollTop)+'px;height:'+r.height+'px;width:'+Math.min(R.width-x0,Math.max(r.width/2,rg/1060*R.width*1.4))+'px'}ar.appendChild(b)}
$('stage').addEventListener('mouseover',e=>{const el=e.target.closest('.u[data-k]');if(el&&canDrag()&&!DRAG)showRange(el)});
$('stage').addEventListener('mouseout',e=>{const el=e.target.closest('.u[data-k]');if(el&&!el.contains(e.relatedTarget))hideRange()});
const unhov=()=>document.querySelectorAll('.hov').forEach(x=>x.classList.remove('hov'));
$('stage').addEventListener('pointerdown',e=>{if(!canDrag()||e.button>0)return;const el=e.target.closest('.u[data-k]');if(el){DRAG={k:el.dataset.k,el,x:e.clientX,y:e.clientY,id:e.pointerId,on:false};showRange(el)}});
window.addEventListener('pointermove',e=>{const d=DRAG;if(!d||e.pointerId!==d.id)return;
if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<8)return;d.on=true;const a=getU(d.k),isNew=a===S.overflow;d.el.classList.add('drag');document.querySelectorAll('.u[data-k]').forEach(u=>{if(canMerge(a,byId(u.dataset.k)))u.classList.add('mt')});d.t=document.createElement('div');d.t.id='trash';d.t.className='trash';d.t.innerHTML=(isNew?'🗑️ 拖到這裡放棄新籤':'🗑️ 拖到這裡移除')+'<small>退還 🧧'+sellV(a)+'</small>';$('app').appendChild(d.t);d.g=document.createElement('div');d.g.className='ghost';d.g.innerHTML=d.el.querySelector('.bob').outerHTML;$('fx').appendChild(d.g)}
e.preventDefault();const r=$('app').getBoundingClientRect();d.g.style.left=(e.clientX-r.left)+'px';d.g.style.top=(e.clientY-r.top)+'px';
const h=document.elementFromPoint(e.clientX,e.clientY),sw=h&&h.closest('.u[data-k]'),tg=h&&(h.closest('#trash')||h.closest('.u.mt')||(sw&&sw!==d.el?sw:null)||h.closest('.col.c-f,.col.c-b'));unhov();if(tg)tg.classList.add('hov')},{passive:false});
window.addEventListener('pointerup',e=>{const d=DRAG;DRAG=null;if(d&&e.pointerType!=='mouse')setTimeout(hideRange,900);if(!d||!d.on)return;NOCLICK=true;setTimeout(()=>NOCLICK=false,0);const inBin=d.t.contains(document.elementFromPoint(e.clientX,e.clientY));d.g.remove();d.t.remove();
const h=document.elementFromPoint(e.clientX,e.clientY),a=getU(d.k),tu=h&&h.closest('.u.mt'),ts=h&&h.closest('.u[data-k]'),tc=h&&h.closest('.col.c-f,.col.c-b');
if(a&&a===S.overflow){if(inBin){S.gold+=sellV(a);addLog('放棄「'+a.n+'」，香油錢 +'+sellV(a));S.overflow=null;S.tstate='done';render();snd('coin')}
 else if(tu){const k=byId(tu.dataset.k);merge(k,a);S.mergeNote='新籤和「'+k.n+'」合成，升到二階！';S.overflow=null;S.tstate='done';render();snd('great')}else render();return}
if(inBin&&a){const v=sell(a);S.flash=null;placeNew();render();snd('coin')}
else if(tu&&a){const k=byId(tu.dataset.k);merge(k,a);S.flash=k.id;placeNew();render();snd('great');burst('.u.lvup',18,['✨','⭐'],110)}
else if(ts&&a&&ts!==d.el){const b=byId(ts.dataset.k),i=S.army.indexOf(a),j=S.army.indexOf(b);if(b&&i>=0&&j>=0){S.army[i]=b;S.army[j]=a;const pp=a.pos;a.pos=b.pos;b.pos=pp}render();snd('click')}
else if(tc&&a){a.pos=tc.classList.contains('c-f')?'f':'b';S.army.splice(S.army.indexOf(a),1);S.army.push(a);render();snd('click')}else render()});
window.addEventListener('pointercancel',()=>{if(DRAG&&DRAG.g){DRAG.g.remove();DRAG.t.remove()}if(DRAG&&DRAG.on)render();DRAG=null});

// 戰鬥中：按住兵將顯示攻擊範圍，點一下看數據
let HOLD=null;
const hitAt=e=>{const cv=$('cv'),B=S.B;if(!cv||!B||!B.hit)return null;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,bd=B.hitR||40;for(const h of B.hit){const d=Math.hypot(h.x-x,h.y-y);if(d<bd){bd=d;best=h}}return best};
$('stage').addEventListener('pointerdown',e=>{if(S.phase!=='battle'||S.bstate==='ready'||e.target.id!=='cv')return;const h=hitAt(e);if(!h)return;HOLD={k:h.k,id:e.pointerId,on:false,t:setTimeout(()=>{if(!HOLD)return;HOLD.on=true;S.B.rngK=HOLD.k;draw()},250)}});
const endHold=e=>{const h=HOLD;if(!h||(e&&e.pointerId!==h.id))return;HOLD=null;clearTimeout(h.t);if(S.B){S.B.rngK=null;draw()}if(e&&e.type==='pointerup'&&!h.on){S.mu=h.k;S.modal='unit';render()}};
window.addEventListener('pointerup',endHold);window.addEventListener('pointercancel',endHold);

export {NOCLICK};
