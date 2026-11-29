// 廟埕場景：廟、裝飾、神明進出
import {godSvg} from '../art/gods.js';
import {templeSvg} from '../art/scene.js';
import {snd} from '../audio/sfx.js';
import {GODS} from '../data/gods.js';
import {gAv} from '../game/meta.js';

let COURT=null;const SAY={媽祖:'出入平安',關公:'義薄雲天',土地公:'招財進寶',月老:'有緣千里來相會',三太子:'衝啊！風火輪！'};
function court(){if(COURT)return COURT;const d=document.createElement('div');d.className='court';d.innerHTML='<svg class="mts" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 L0 58 Q40 26 80 52 Q120 14 170 46 Q210 10 262 44 Q302 20 342 48 Q372 34 400 46 L400 100Z" fill="#c0605a" opacity=".38"/><path d="M0 100 L0 74 Q50 48 100 70 Q150 42 200 68 Q258 46 310 70 Q360 52 400 68 L400 100Z" fill="#8a3a3a" opacity=".5"/></svg><i class="cloud c1"></i><i class="cloud c2"></i><i class="cloud c3"></i>'+
'<svg class="lstr" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q100 34 200 18 Q300 34 400 4" stroke="#3a0806" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/></svg>'+[[12,17],[31,25],[50,19],[69,25],[88,17]].map(([x,y],i)=>'<span class="ln" style="left:'+x+'%;top:'+y+'px;--i:'+i+'">🏮</span>').join('')+
'<div class="ctemple">'+templeSvg()+'</div><div class="burner"><i class="smoke s1"></i><i class="smoke s2"></i><i class="smoke s3"></i><svg viewBox="0 0 60 46" aria-hidden="true"><path d="M24 15 V3 M30 15 V1 M36 15 V4" stroke="#c0392b" stroke-width="1.6"/><circle cx="24" cy="3" r="1.4" fill="#ffb04a"/><circle cx="30" cy="1.5" r="1.4" fill="#ffb04a"/><circle cx="36" cy="4" r="1.4" fill="#ffb04a"/><rect x="5" y="14" width="50" height="6" rx="2" fill="#c99a4b"/><path d="M8 20 H52 L47 38 H13Z" fill="#a8722a" stroke="#5a3a10" stroke-width="1.5"/><path d="M14 38 L12 45 M46 38 L48 45 M30 38 V45" stroke="#5a3a10" stroke-width="3" stroke-linecap="round"/><text x="30" y="33" text-anchor="middle" font-size="10" font-weight="900" fill="#ffd36a" font-family="Noto Serif TC,serif">天公</text></svg></div><div class="walkers">'+GODS.map(g=>'<div class="wk" data-g="'+g.n+'" title="'+g.n+'"><div class="wkb">'+godSvg(g.n,1)+'</div></div>').join('')+'</div>';COURT=d;
const W=[...d.querySelectorAll('.wk')].map(el=>({el,g:GODS.find(x=>x.n===el.dataset.g),st:'in',t:performance.now()+300+Math.random()*3500,x:50}));
const go=(w,x)=>{const dur=Math.max(.6,Math.abs(x-w.x)*.08);w.el.style.setProperty('--dur',dur+'s');w.el.classList.toggle('flip',x<w.x);w.el.classList.add('walk');w.el.style.left=x+'%';w.x=x;return dur*1000};
d.addEventListener('click',e=>{const el=e.target.closest('.wk.out');if(!el)return;const o=el.querySelector('.say');if(o)o.remove();const s=document.createElement('span');s.className='say';s.textContent=SAY[el.dataset.g]||'';el.appendChild(s);setTimeout(()=>s.remove(),1800);snd('click')});
setInterval(()=>{if(!document.body.contains(d)||document.hidden)return;const now=performance.now();let outN=W.filter(w=>w.st!=='in').length;for(const w of W){if(now<w.t)continue;
if(w.st==='in'){if(outN>=3||!gAv(w.g)){w.t=now+1500+Math.random()*2000;continue}w.el.classList.add('out');w.st='emerge';w.t=now+650;outN++}
else if(w.st==='emerge'||(w.st==='idle'&&Math.random()<.45)){const x=Math.random()<.5?8+Math.random()*28:64+Math.random()*28;w.st='walking';w.t=now+go(w,x)}
else if(w.st==='walking'){w.el.classList.remove('walk');w.st='idle';w.t=now+1500+Math.random()*3500}
else if(w.st==='idle'){w.st='back';w.t=now+go(w,50)}
else if(w.st==='back'){w.el.classList.remove('walk','out','flip');w.st='in';w.t=now+1200+Math.random()*4000}}},200);return d}

export {court};
