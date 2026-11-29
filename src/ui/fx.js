// 畫面特效：灑花、震動
import {$, rnd} from '../core/util.js';

const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function burst(sel,n,chars,spread){const el=document.querySelector(sel);if(!el||calm())return;const r=el.getBoundingClientRect(),a=$('app').getBoundingClientRect();for(let i=0;i<n;i++){const s=document.createElement('i'),ang=Math.random()*Math.PI*2,d=(spread||120)*(.4+Math.random()*.8);s.className='pt';s.textContent=rnd(chars);s.style.cssText='left:'+(r.left-a.left+r.width/2)+'px;top:'+(r.top-a.top+r.height/2)+'px;--dx:'+Math.cos(ang)*d+'px;--dy:'+(Math.sin(ang)*d-50)+'px;--r:'+(Math.random()*720-360)+'deg';$('fx').appendChild(s);setTimeout(()=>s.remove(),1000)}}
function quake(){if(calm())return;const a=$('app');a.classList.remove('quake');void a.offsetWidth;a.classList.add('quake')}

export {burst, quake};
