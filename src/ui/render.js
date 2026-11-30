// 依目前狀態重畫畫面
import {setMood} from '../audio/music.js';
import {G, LPH, MAXTL, META, S, TL, XPN, gs, setLPH} from '../core/state.js';
import {$, fmt, stars} from '../core/util.js';
import {TIERS, ico} from '../data/cards.js';
import {SM} from '../data/gods.js';
import {bindCanvas} from '../game/draw.js';
import {income, lvt, mult, power} from '../game/run.js';
import {court} from './court.js';
import {M} from './modals.js';
import {eff, short} from './parts.js';
import {V} from './views.js';

function render(){
const RUN=['god','deck','pick','throw','battle'].includes(S.phase),PRE=S.phase==='god'||S.phase==='deck',st=[];if(S.god&&RUN)st.push('<span class="chip">🏯 '+S.god+'</span>');
if(!RUN)st.push('<button class="chip cb" data-act="modal" data-k="tl">🏮<span class="cl"> 廟埕</span> <b>Lv'+TL()+'</b><span class="tlbar mini"><i style="width:'+(TL()<MAXTL?META.xp/XPN(TL())*100:100)+'%"></i></span></button><button class="chip cb" data-act="modal" data-k="inc">🪔<span class="cl"> 香火</span> <b>'+META.inc+'</b></button><button class="chip cb" data-act="modal" data-k="gold">🪙<span class="cl"> 金幣</span> <b>'+META.gold+'</b></button>');
if(RUN&&!PRE)st.push('<span class="chip">📍 '+S.lvl+'</span>');
if(RUN&&!PRE)st.push('<span class="chip">⚔️ 第 <b>'+S.wave+'</b> / 10 波'+(S.foe&&S.foe.boss?'・BOSS':'')+'</span>');
if(RUN&&!PRE)st.push('<span class="chip">🧧 <b>'+S.gold+'</b></span><span class="chip">怨氣<span class="meter">'+[1,2,3].map(k=>'<i class="'+(k<=S.grudge?'on':'')+'"></i>').join('')+'</span></span>');
if(S.ward&&RUN)st.push('<span class="chip">🛡️ <b>'+S.ward+'</b></span>');
$('stats').innerHTML=st.join('');
const p=power(false),rand=S.army.some(u=>u.sp==='rand');
$('power').innerHTML='<span>攻擊 <b>'+(rand?'~':'')+p.atk+'</b></span><span>血量 <b>'+p.hp+'</b></span><span>收入 <b>+'+income()+'</b></span>';
$('army').innerHTML=(G()?'<span class="unit t-gold">'+S.god+stars(gs())+' 攻'+fmt(G().a*SM[gs()])+' 血'+fmt(G().h*SM[gs()])+'</span>':'<span class="unit t-norm">廟口守衛（基本）</span>')+S.army.map(u=>'<span class="unit t-'+u.tier+'" title="'+eff(u,mult(u))+'">'+ico(u.n)+' '+u.n+'・'+lvt(u)+TIERS[u.tier].l+' '+short(u)+'</span>').join('');
$('log').innerHTML=S.log.length?S.log.map(t=>'<li>'+t+'</li>').join(''):'<li>還沒有紀錄</li>';
const sg=$('stage'),tr0=$('track'),ts=tr0?tr0.scrollLeft:null;$('app').dataset.ph=S.phase;sg.innerHTML=V[S.phase]();{const cs=$('courtSlot');if(cs)cs.replaceWith(court());const tr=$('track');if(tr){if(ts!=null&&S.phase===LPH)tr.scrollLeft=ts;else{const n=tr.querySelector('.node.sel')||tr.querySelector('.node.cur');if(n)requestAnimationFrame(()=>{tr.scrollLeft=n.parentElement.offsetLeft-tr.clientWidth/2+n.parentElement.offsetWidth/2})}}}if(S.phase!==LPH){setLPH(S.phase);sg.scrollTop=0;sg.classList.add('enter');setTimeout(()=>sg.classList.remove('enter'),420)}const md=$('modal');md.classList.toggle('on',!!S.modal);md.innerHTML=S.modal?'<div class="mbox" role="dialog" aria-modal="true"><button class="ib x" data-act="modal" aria-label="關閉">✕</button>'+M[S.modal]()+'</div>':'';setMood();if(S.phase==='battle'&&S.B)bindCanvas();S.anim=false;S.flash=null}

export {render};
