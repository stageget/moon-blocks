// 進入點：綁定全域事件、開啟第一個畫面
import {audioIcon, musicOn} from './audio/music.js';
import {AC, snd} from './audio/sfx.js';
import {CDOC, LITE, META, S, cloud, norm, push, rs, setCDOC, setMETA, setS, setcloud} from './core/state.js';
import {$} from './core/util.js';
import {bindCanvas} from './game/draw.js';
import {ACT} from './ui/actions.js';
import {NOCLICK} from './ui/drag.js';
import {OPEN} from './ui/parts.js';
import {render} from './ui/render.js';

$('stage').addEventListener('toggle',e=>{const d=e.target.dataset&&e.target.dataset.d;if(d)OPEN[d]=e.target.open},true);
$('app').addEventListener('click',e=>{if(NOCLICK)return;if(e.target.id==='modal'){ACT.modal();return}const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const a=ACT[b.dataset.act];if(!a)return;if(b.dataset.act!=='throw')snd('click');if(b.dataset.act!=='bgm')musicOn();a(+b.dataset.i,b.dataset.k)});
audioIcon();$('app').classList.toggle('lite',LITE);
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
window.addEventListener('resize',()=>{if(S&&S.phase==='battle'&&S.B)bindCanvas()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.modal)ACT.modal()});
setS({phase:'title',army:[],log:[],god:null,foe:null,wave:1,gold:0,grudge:0,ward:0});render();
(async()=>{try{if(typeof window==='undefined'||!window.claude||!window.claude.use)return;const db=await window.claude.use('db'),user=await window.claude.use('user');if(!db||!user)return;const id=await user.id();if(!id)return;
setCDOC(db.doc('data/users/'+id+'/save'));setcloud('syncing');rs();const snap=await CDOC.get();const d=snap.exists?snap.data():null;
if(d&&d.sh&&(d.at||0)>(META.at||0)){setMETA(JSON.parse(JSON.stringify(d)));norm();try{localStorage.setItem('jiao-meta',JSON.stringify(META))}catch(e){}setcloud('ok')}else{push()}rs()}catch(e){setcloud('fail');rs()}})();

